import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Stage } from '../common/enums';

@Injectable()
export class ReportsService {
    constructor(private prisma: PrismaService) { }

    async getFunnelReport(userId: string) {
        const stages = Object.values(Stage);
        const funnel = await Promise.all(
            stages.map(async (stage) => {
                const count = await this.prisma.application.count({
                    where: {
                        userId,
                        stage,
                    },
                });

                return {
                    stage,
                    count,
                };
            }),
        );

        return { funnel };
    }

    async getWeeklyVelocity(userId: string) {
        const now = new Date();
        const fourWeeksAgo = new Date(now.getTime() - 28 * 24 * 60 * 60 * 1000);

        const applications = await this.prisma.application.findMany({
            where: {
                userId,
                createdAt: {
                    gte: fourWeeksAgo,
                },
            },
            select: {
                createdAt: true,
                stage: true,
            },
            orderBy: {
                createdAt: 'asc',
            },
        });

        const weeklyData = [];
        for (let i = 0; i < 4; i++) {
            const weekStart = new Date(fourWeeksAgo.getTime() + i * 7 * 24 * 60 * 60 * 1000);
            const weekEnd = new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000);

            const weekApplications = applications.filter(
                (app) => app.createdAt >= weekStart && app.createdAt < weekEnd,
            );

            weeklyData.push({
                week: `Week ${i + 1}`,
                weekStart: weekStart.toISOString().split('T')[0],
                weekEnd: weekEnd.toISOString().split('T')[0],
                count: weekApplications.length,
            });
        }

        return { weeklyVelocity: weeklyData };
    }

    async getSummary(userId: string) {
        const totalApplications = await this.prisma.application.count({
            where: { userId },
        });

        const activeApplications = await this.prisma.application.count({
            where: {
                userId,
                stage: {
                    notIn: ['ACCEPTED', 'REJECT', 'WITHDRAWN'],
                },
            },
        });

        const pendingTasks = await this.prisma.task.count({
            where: {
                userId,
                status: 'PENDING',
            },
        });

        const upcomingInterviews = await this.prisma.application.count({
            where: {
                userId,
                stage: {
                    in: ['SCREEN', 'TECH', 'HM'],
                },
            },
        });

        return {
            totalApplications,
            activeApplications,
            pendingTasks,
            upcomingInterviews,
        };
    }
}
