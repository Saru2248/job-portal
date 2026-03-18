import { Module } from '@nestjs/common';
// import { BullModule } from '@nestjs/bullmq'; // Disabled - Redis not required
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';

@Module({
    imports: [
        // BullModule.registerQueue({
        //     name: 'reminders',
        // }),
    ],
    controllers: [TasksController],
    providers: [TasksService],
    exports: [TasksService],
})
export class TasksModule { }

