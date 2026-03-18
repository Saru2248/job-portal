import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
// import { InjectQueue } from '@nestjs/bullmq'; // Disabled - Redis not required
// import { Queue } from 'bullmq'; // Disabled - Redis not required
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskStatus } from '../common/enums';

@Injectable()
export class TasksService {
    constructor(
        private prisma: PrismaService,
        // @InjectQueue('reminders') private remindersQueue: Queue, // Disabled - Redis not required
    ) { }

    async create(userId: string, dto: CreateTaskDto) {
        const application = await this.prisma.application.findUnique({
            where: { id: dto.applicationId },
        });

        if (!application || application.userId !== userId) {
            throw new ForbiddenException('Access denied');
        }

        const task = await this.prisma.task.create({
            data: {
                userId,
                ...dto,
            },
        });

        // Reminder queue disabled - Redis not required
        // if (task.dueDate && task.status === 'PENDING') {
        //     const delay = new Date(task.dueDate).getTime() - Date.now() - 24 * 60 * 60 * 1000;

        //     if (delay > 0) {
        //         await this.remindersQueue.add(
        //             'send-reminder',
        //             { taskId: task.id },
        //             { delay },
        //         );
        //     }
        // }

        return task;
    }

    async findAll(userId: string, applicationId?: string, status?: TaskStatus) {
        const where: any = { userId };

        if (applicationId) {
            where.applicationId = applicationId;
        }

        if (status) {
            where.status = status;
        }

        return this.prisma.task.findMany({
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
            orderBy: [
                { status: 'asc' },
                { dueDate: 'asc' },
            ],
        });
    }

    async findOne(userId: string, id: string) {
        const task = await this.prisma.task.findUnique({
            where: { id },
            include: {
                application: true,
            },
        });

        if (!task) {
            throw new NotFoundException('Task not found');
        }

        if (task.userId !== userId) {
            throw new ForbiddenException('Access denied');
        }

        return task;
    }

    async update(userId: string, id: string, dto: UpdateTaskDto) {
        await this.findOne(userId, id);

        return this.prisma.task.update({
            where: { id },
            data: dto,
            include: {
                application: true,
            },
        });
    }

    async remove(userId: string, id: string) {
        await this.findOne(userId, id);

        await this.prisma.task.delete({
            where: { id },
        });

        return { message: 'Task deleted successfully' };
    }

    async updateStatus(userId: string, id: string, status: TaskStatus) {
        await this.findOne(userId, id);

        return this.prisma.task.update({
            where: { id },
            data: { status },
            include: {
                application: true,
            },
        });
    }
}
