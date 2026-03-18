import { IsString, IsOptional, IsDateString, IsUUID, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTaskDto {
    @ApiProperty({ example: 'uuid-of-application' })
    @IsUUID()
    applicationId: string;

    @ApiProperty({ example: 'Prepare for technical interview' })
    @IsString()
    @MaxLength(200)
    title: string;

    @ApiPropertyOptional({ example: 'Review data structures and algorithms' })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiPropertyOptional({ example: '2024-02-15T10:00:00Z' })
    @IsOptional()
    @IsDateString()
    dueDate?: string;
}
