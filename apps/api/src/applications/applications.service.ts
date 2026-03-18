import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { PrismaService } from '../prisma/prisma.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { Stage } from '../common/enums';

@Injectable()
export class ApplicationsService {
    constructor(
        private prisma: PrismaService,
        private httpService: HttpService,
        private configService: ConfigService,
    ) { }

    async create(userId: string, dto: CreateApplicationDto) {
        const application = await this.prisma.application.create({
            data: {
                userId,
                ...dto,
            },
            include: {
                tasks: true,
                contacts: true,
                documents: true,
                notes: true,
                keywords: true,
            },
        });

        if (dto.jobDescription) {
            try {
                await this.extractKeywords(application.id, dto.jobDescription);
            } catch (error) {
                console.error('Failed to extract keywords:', error);
            }
        }

        return application;
    }

    async findAll(userId: string, stage?: Stage) {
        const where: any = { userId };
        if (stage) {
            where.stage = stage;
        }

        return this.prisma.application.findMany({
            where,
            include: {
                tasks: {
                    where: { status: 'PENDING' },
                    take: 3,
                },
                contacts: true,
                documents: true,
                notes: {
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                },
                keywords: true,
                _count: {
                    select: {
                        tasks: true,
                        documents: true,
                        notes: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findOne(userId: string, id: string) {
        const application = await this.prisma.application.findUnique({
            where: { id },
            include: {
                tasks: {
                    orderBy: { createdAt: 'desc' },
                },
                contacts: true,
                documents: true,
                notes: {
                    orderBy: { createdAt: 'desc' },
                },
                keywords: true,
            },
        });

        if (!application) {
            throw new NotFoundException('Application not found');
        }

        if (application.userId !== userId) {
            throw new ForbiddenException('Access denied');
        }

        return application;
    }

    async update(userId: string, id: string, dto: UpdateApplicationDto) {
        await this.findOne(userId, id);

        const application = await this.prisma.application.update({
            where: { id },
            data: dto,
            include: {
                tasks: true,
                contacts: true,
                documents: true,
                notes: true,
                keywords: true,
            },
        });

        if (dto.jobDescription && dto.jobDescription !== application.jobDescription) {
            try {
                await this.prisma.keyword.deleteMany({
                    where: { applicationId: id },
                });
                await this.extractKeywords(id, dto.jobDescription);
            } catch (error) {
                console.error('Failed to extract keywords:', error);
            }
        }

        return application;
    }

    async remove(userId: string, id: string) {
        await this.findOne(userId, id);

        await this.prisma.application.delete({
            where: { id },
        });

        return { message: 'Application deleted successfully' };
    }

    async updateStage(userId: string, id: string, stage: Stage) {
        await this.findOne(userId, id);

        return this.prisma.application.update({
            where: { id },
            data: { stage },
            include: {
                tasks: true,
                contacts: true,
                documents: true,
                notes: true,
                keywords: true,
            },
        });
    }

    private async extractKeywords(applicationId: string, jobDescription: string) {
        const nlpServiceUrl = this.configService.get('NLP_SERVICE_URL');

        if (!nlpServiceUrl) {
            return;
        }

        try {
            const response: any = await firstValueFrom(
                this.httpService.post(`${nlpServiceUrl}/keywords`, {
                    text: jobDescription,
                }),
            );

            const keywords = response.data.keywords || [];

            if (keywords.length > 0) {
                await this.prisma.keyword.createMany({
                    data: keywords.map((keyword: string) => ({
                        applicationId,
                        keyword,
                    })),
                });
            }
        } catch (error) {
            console.error('NLP service error:', error.message);
        }
    }
}
