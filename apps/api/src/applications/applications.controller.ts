import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
    Request,
    Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ApplicationsService } from './applications.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { UpdateStageDto } from './dto/update-stage.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Stage } from '../common/enums';

@ApiTags('applications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('applications')
export class ApplicationsController {
    constructor(private readonly applicationsService: ApplicationsService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new job application' })
    create(@Request() req, @Body() createApplicationDto: CreateApplicationDto) {
        console.log('Creating application for user:', req.user.userId);
        console.log('Payload:', createApplicationDto);
        return this.applicationsService.create(req.user.userId, createApplicationDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all applications for current user' })
    @ApiQuery({ name: 'stage', required: false, enum: Stage })
    findAll(@Request() req, @Query('stage') stage?: Stage) {
        return this.applicationsService.findAll(req.user.userId, stage);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get a specific application' })
    findOne(@Request() req, @Param('id') id: string) {
        return this.applicationsService.findOne(req.user.userId, id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update an application' })
    update(
        @Request() req,
        @Param('id') id: string,
        @Body() updateApplicationDto: UpdateApplicationDto,
    ) {
        return this.applicationsService.update(req.user.userId, id, updateApplicationDto);
    }

    @Patch(':id/stage')
    @ApiOperation({ summary: 'Update application stage' })
    updateStage(
        @Request() req,
        @Param('id') id: string,
        @Body() updateStageDto: UpdateStageDto,
    ) {
        return this.applicationsService.updateStage(req.user.userId, id, updateStageDto.stage);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete an application' })
    remove(@Request() req, @Param('id') id: string) {
        return this.applicationsService.remove(req.user.userId, id);
    }
}
