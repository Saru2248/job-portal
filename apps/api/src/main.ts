import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    app.use(helmet());

    // Serve uploaded files statically (for local storage fallback)
    // This allows access to files via http://localhost:4000/uploads/filename
    const express = require('express');
    const path = require('path');
    app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

    app.enableCors({
        origin: process.env.NODE_ENV === 'production'
            ? ['http://localhost:3000']
            : true,
        credentials: true,
    });

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        }),
    );

    const config = new DocumentBuilder()
        .setTitle('Job Tracker API')
        .setDescription('Job Application Tracker API Documentation')
        .setVersion('1.0')
        .addBearerAuth()
        .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);

    const port = process.env.PORT || 4000;
    await app.listen(port);
    console.log(`Application is running on: http://localhost:${port}`);
    console.log(`API Documentation: http://localhost:${port}/api/docs`);
}

bootstrap();
