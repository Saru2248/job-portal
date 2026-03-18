import { IsString, IsOptional, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateApplicationDto {
    @IsString()
    companyName: string;

    @IsString()
    position: string;

    @IsOptional()
    @IsString()
    location?: string;

    @IsOptional()
    @IsString()
    url?: string;

    @IsOptional()
    @IsString()
    salary?: string;

    @IsOptional()
    @IsString()
    stage?: string;

    @IsOptional()
    @Type(() => Date)
    appliedDate?: Date;

    @IsOptional()
    @IsString()
    jobDescription?: string;

    // NEW: Smart Application Score fields
    // NOTE: These fields are commented out until database migration is run
    // Uncomment after running: npx prisma migrate dev --name add_v2_features

    // @IsOptional()
    // @IsString()
    // resumeVersion?: string; // Track which resume version was used

    // @IsOptional()
    // @IsString()
    // applicationSource?: string; // LinkedIn, Referral, Company Website, etc.

    // @IsOptional()
    // @IsInt()
    // @Min(0)
    // @Max(100)
    // matchScore?: number; // AI-calculated match score

    // @IsOptional()
    // @IsString()
    // skillGaps?: string; // JSON string of missing skills

    // @IsOptional()
    // @IsString()
    // improvementSuggestions?: string; // JSON string of suggestions
}

