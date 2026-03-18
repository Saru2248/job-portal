import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as ics from 'ics';

@Injectable()
export class RemindersService {
    constructor(private prisma: PrismaService) { }

    async generateIcsFile(userId: string) {
        const tasks = await this.prisma.task.findMany({
            where: {
                userId,
                status: 'PENDING',
                dueDate: {
                    not: null,
                },
            },
            include: {
                application: true,
            },
        });

        const events = tasks.map((task) => {
            const dueDate = new Date(task.dueDate);

            return {
                start: [
                    dueDate.getFullYear(),
                    dueDate.getMonth() + 1,
                    dueDate.getDate(),
                    dueDate.getHours(),
                    dueDate.getMinutes(),
                ] as [number, number, number, number, number],
                duration: { hours: 1 },
                title: `${task.title} - ${task.application.companyName}`,
                description: task.description || '',
                location: task.application.location || '',
                status: 'CONFIRMED' as const,
                busyStatus: 'BUSY' as const,
            };
        });

        const { error, value } = ics.createEvents(events);

        if (error) {
            throw new Error('Failed to generate ICS file');
        }

        return value;
    }
}
