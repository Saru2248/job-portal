import { IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateNoteDto {
  @ApiProperty({ example: 'uuid-of-application' })
  @IsUUID()
  applicationId: string;

  @ApiProperty({ example: 'Great company culture. Focus on scalability.' })
  @IsString()
  content: string;
}
