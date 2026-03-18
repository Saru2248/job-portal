import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { parse } from 'csv-parse/sync';
import { Stage } from '../common/enums';

@Injectable()
export class ImportService {
    constructor(private prisma: PrismaService) { }

    async importFromCsv(userId: string, file: any) {
        if (!file || file.mimetype !== 'text/csv') {
            throw new BadRequestException('Invalid file format. Please upload a CSV file.');
        }

        const csvContent = file.buffer.toString('utf-8');

        let records;
        try {
            records = parse(csvContent, {
                columns: true,
                skip_empty_lines: true,
                trim: true,
            });
        } catch (error) {
            throw new BadRequestException('Invalid CSV format');
        }

        const imported = [];
        const errors = [];

        for (const [index, record] of records.entries()) {
            try {
                if (!record.companyName || !record.position) {
                    errors.push({
                        row: index + 2,
                        error: 'Missing required fields: companyName and position',
                    });
                    continue;
                }

                let stage: Stage = Stage.SAVED;
                if (record.stage && Object.values(Stage).includes(record.stage as Stage)) {
                    stage = record.stage as Stage;
                }

                const application = await this.prisma.application.create({
                    data: {
                        userId,
                        companyName: record.companyName,
                        position: record.position,
                        jobDescription: record.jobDescription || null,
                        location: record.location || null,
                        salary: record.salary || null,
                        stage,
                        appliedDate: record.appliedDate ? new Date(record.appliedDate) : null,
                        url: record.url || null,
                    },
                });

                imported.push(application.id);
            } catch (error) {
                errors.push({
                    row: index + 2,
                    error: error.message,
                });
            }
        }

        return {
            success: imported.length,
            failed: errors.length,
            imported,
            errors,
        };
    }
}
