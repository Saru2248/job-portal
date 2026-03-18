import { IsString, IsOptional, IsEmail, IsUUID, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateContactDto {
    @ApiProperty({ example: 'uuid-of-application' })
    @IsUUID()
    applicationId: string;

    @ApiProperty({ example: 'Jane Smith' })
    @IsString()
    @MaxLength(200)
    name: string;

    @ApiPropertyOptional({ example: 'Technical Recruiter' })
    @IsOptional()
    @IsString()
    @MaxLength(200)
    role?: string;

    @ApiPropertyOptional({ example: 'jane.smith@company.com' })
    @IsOptional()
    @IsEmail()
    email?: string;

    @ApiPropertyOptional({ example: '+1-650-555-0100' })
    @IsOptional()
    @IsString()
    @MaxLength(50)
    phone?: string;

    @ApiPropertyOptional({ example: 'Met at career fair' })
    @IsOptional()
    @IsString()
    notes?: string;
}
