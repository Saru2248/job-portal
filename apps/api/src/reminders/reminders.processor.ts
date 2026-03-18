import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';

@Processor('reminders')
export class RemindersProcessor extends WorkerHost {
    constructor(private prisma: PrismaService) {
        super();
    }

    async process(job: Job<any, any, string>): Promise<any> {
        const { taskId } = job.data;

        const task = await this.prisma.task.findUnique({
            where: { id: taskId },
            include: {
                application: true,
                user: true,
            },
        });

        if (!task || task.status !== 'PENDING' || task.reminderSent) {
            return;
        }

        console.log(`Sending reminder for task: ${task.title}`);
        console.log(`User: ${task.user.email}`);
        console.log(`Application: ${task.application.companyName} - ${task.application.position}`);
        console.log(`Due date: ${task.dueDate}`);

        await this.prisma.task.update({
            where: { id: taskId },
            data: { reminderSent: true },
        });

        return { sent: true, taskId };
    }
}
