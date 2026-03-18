import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
    let app: INestApplication;
    let authToken: string;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        app.useGlobalPipes(new ValidationPipe());
        await app.init();
    });

    afterAll(async () => {
        await app.close();
    });

    it('/auth/register (POST)', () => {
        return request(app.getHttpServer())
            .post('/auth/register')
            .send({
                name: 'Test User',
                email: `test${Date.now()}@example.com`,
                password: 'Password123!',
            })
            .expect(201)
            .then((response) => {
                expect(response.body).toHaveProperty('accessToken');
                authToken = response.body.accessToken;
            });
    });

    it('/applications (POST)', () => {
        return request(app.getHttpServer())
            .post('/applications')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                companyName: 'Test Company',
                position: 'Software Engineer',
                stage: 'SAVED',
            })
            .expect(201);
    });

    it('/applications (GET)', () => {
        return request(app.getHttpServer())
            .get('/applications')
            .set('Authorization', `Bearer ${authToken}`)
            .expect(200)
            .then((response) => {
                expect(Array.isArray(response.body)).toBe(true);
            });
    });
});
