import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { RemindersProcessor } from './reminders.processor';
import { RemindersService } from './reminders.service';
import { RemindersController } from './reminders.controller';

@Module({
    imports: [
        BullModule.registerQueue({
            name: 'reminders',
        }),
    ],
    controllers: [RemindersController],
    providers: [RemindersProcessor, RemindersService],
})
export class RemindersModule { }
