import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MinioService } from '../minio/minio.service';
import { DocumentType } from '../common/enums';

@Injectable()
export class DocumentsService {
  constructor(
    private prisma: PrismaService,
    private minioService: MinioService,
  ) { }

  async upload(
    userId: string,
    applicationId: string,
    file: any,
    type: DocumentType,
  ) {
    const application = await this.prisma.application.findUnique({
      where: { id: applicationId },
    });

    if (!application || application.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    const allowedMimeTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg',
      'image/png',
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException('Invalid file type');
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      throw new BadRequestException('File size exceeds 10MB');
    }

    const fileUrl = await this.minioService.uploadFile(file);

    return this.prisma.document.create({
      data: {
        userId,
        applicationId,
        type,
        fileName: file.originalname,
        fileUrl,
        fileSize: file.size,
        mimeType: file.mimetype,
      },
    });
  }

  async findAll(userId: string, applicationId?: string) {
    const where: any = { userId };

    if (applicationId) {
      where.applicationId = applicationId;
    }

    return this.prisma.document.findMany({
      where,
      include: {
        application: {
          select: {
            id: true,
            companyName: true,
            position: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(userId: string, id: string) {
    const document = await this.prisma.document.findUnique({
      where: { id },
      include: {
        application: true,
      },
    });

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    if (document.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return document;
  }

  async remove(userId: string, id: string) {
    const document = await this.findOne(userId, id);

    await this.minioService.deleteFile(document.fileUrl);

    await this.prisma.document.delete({
      where: { id },
    });

    return { message: 'Document deleted successfully' };
  }

  async getSignedUrl(userId: string, id: string) {
    const document = await this.findOne(userId, id);
    const signedUrl = await this.minioService.getSignedUrl(document.fileUrl);

    return { url: signedUrl };
  }
}
