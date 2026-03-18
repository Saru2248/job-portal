import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Stage } from '../../common/enums';

export class UpdateStageDto {
    @ApiProperty({ enum: Stage, example: Stage.APPLIED })
    @IsEnum(Stage)
    stage: Stage;
}
