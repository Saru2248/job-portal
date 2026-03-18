import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';
import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class MinioService implements OnModuleInit {
  private minioClient: Minio.Client;
  private bucketName: string;
  private useLocalStorage: boolean = false;
  private uploadDir: string;

  constructor(private configService: ConfigService) {
    this.bucketName = this.configService.get('MINIO_BUCKET') || 'job-tracker';
    this.uploadDir = path.join(process.cwd(), 'uploads');

    // Initialize MinIO client
    try {
      this.minioClient = new Minio.Client({
        endPoint: this.configService.get('MINIO_ENDPOINT') || 'localhost',
        port: parseInt(this.configService.get('MINIO_PORT') || '9000'),
        useSSL: this.configService.get('MINIO_USE_SSL') === 'true',
        accessKey: this.configService.get('MINIO_ACCESS_KEY') || 'minioadmin',
        secretKey: this.configService.get('MINIO_SECRET_KEY') || 'minioadmin',
      });
    } catch (error) {
      console.warn('Failed to initialize MinIO client, using local storage.');
      this.useLocalStorage = true;
    }
  }

  async onModuleInit() {
    // Determine storage mode
    if (this.configService.get('USE_LOCAL_STORAGE') === 'true') {
      this.useLocalStorage = true;
    } else {
      try {
        const exists = await this.minioClient.bucketExists(this.bucketName);
        if (!exists) {
          await this.minioClient.makeBucket(this.bucketName, 'us-east-1');
        }
        console.log('✅ Connected to MinIO');
      } catch (error) {
        console.warn('⚠️ MinIO connection failed. Switching to local file storage.');
        this.useLocalStorage = true;
      }
    }

    // Ensure local upload directory exists if using local storage
    if (this.useLocalStorage) {
      if (!fs.existsSync(this.uploadDir)) {
        fs.mkdirSync(this.uploadDir, { recursive: true });
        console.log(`✅ Created local upload directory: ${this.uploadDir}`);
      }
    }
  }

  async uploadFile(file: any): Promise<string> {
    const fileName = `${uuidv4()}-${file.originalname}`;

    if (this.useLocalStorage) {
      const filePath = path.join(this.uploadDir, fileName);
      fs.writeFileSync(filePath, file.buffer);
      return fileName;
    }

    try {
      await this.minioClient.putObject(
        this.bucketName,
        fileName,
        file.buffer,
        file.size,
        {
          'Content-Type': file.mimetype,
        },
      );
      return fileName;
    } catch (error) {
      console.error('MinIO upload failed, falling back to local storage:', error.message);
      // Fallback to local storage on error
      this.useLocalStorage = true;
      if (!fs.existsSync(this.uploadDir)) {
        fs.mkdirSync(this.uploadDir, { recursive: true });
      }
      const filePath = path.join(this.uploadDir, fileName);
      fs.writeFileSync(filePath, file.buffer);
      return fileName;
    }
  }

  async deleteFile(fileName: string): Promise<void> {
    if (this.useLocalStorage) {
      const filePath = path.join(this.uploadDir, fileName);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      return;
    }

    try {
      await this.minioClient.removeObject(this.bucketName, fileName);
    } catch (error) {
      console.warn('MinIO delete failed or file local:', error.message);
      // Try local delete just in case
      const filePath = path.join(this.uploadDir, fileName);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  }

  async getSignedUrl(fileName: string): Promise<string> {
    if (this.useLocalStorage) {
      // Return a URL that points to the static file server
      // Note: This requires ServeStaticModule to be configured to serve 'uploads'
      return `http://localhost:4000/uploads/${fileName}`;
    }

    try {
      return await this.minioClient.presignedGetObject(this.bucketName, fileName, 24 * 60 * 60);
    } catch (error) {
      // Fallback to local URL
      return `http://localhost:4000/uploads/${fileName}`;
    }
  }
}
