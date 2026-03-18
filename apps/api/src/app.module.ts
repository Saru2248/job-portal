import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
// import { BullModule } from '@nestjs/bullmq'; // Disabled - requires Redis
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ApplicationsModule } from './applications/applications.module';
import { TasksModule } from './tasks/tasks.module';
import { ContactsModule } from './contacts/contacts.module';
import { DocumentsModule } from './documents/documents.module';
import { NotesModule } from './notes/notes.module';
import { ReportsModule } from './reports/reports.module';
import { ImportModule } from './import/import.module';
// import { RemindersModule } from './reminders/reminders.module'; // Disabled - requires Redis
// V2 modules - temporarily disabled until database migration
// import { AiModule } from './ai/ai.module';
// import { AnalyticsModule } from './analytics/analytics.module';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
        }),
        // BullModule.forRoot({
        //     connection: {
        //         host: process.env.REDIS_HOST || 'localhost',
        //         port: parseInt(process.env.REDIS_PORT || '6379'),
        //     },
        // }),
        PrismaModule,
        AuthModule,
        ApplicationsModule,
        TasksModule,
        ContactsModule,
        DocumentsModule,
        NotesModule,
        ReportsModule,
        ImportModule,
        // RemindersModule, // Disabled - requires Redis
        // V2 modules - temporarily disabled
        // AiModule,
        // AnalyticsModule,
    ],
})
export class AppModule { }


