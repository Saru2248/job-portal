import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TaskStatus } from '../../common/enums';

export class UpdateTaskStatusDto {
    @ApiProperty({ enum: TaskStatus, example: TaskStatus.COMPLETED })
    @IsEnum(TaskStatus)
    status: TaskStatus;
}
