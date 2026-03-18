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
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TaskStatus } from '../common/enums';

@ApiTags('tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
    constructor(private readonly tasksService: TasksService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new task' })
    create(@Request() req, @Body() createTaskDto: CreateTaskDto) {
        return this.tasksService.create(req.user.userId, createTaskDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all tasks for current user' })
    @ApiQuery({ name: 'applicationId', required: false })
    @ApiQuery({ name: 'status', required: false, enum: TaskStatus })
    findAll(
        @Request() req,
        @Query('applicationId') applicationId?: string,
        @Query('status') status?: TaskStatus,
    ) {
        return this.tasksService.findAll(req.user.userId, applicationId, status);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get a specific task' })
    findOne(@Request() req, @Param('id') id: string) {
        return this.tasksService.findOne(req.user.userId, id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update a task' })
    update(@Request() req, @Param('id') id: string, @Body() updateTaskDto: UpdateTaskDto) {
        return this.tasksService.update(req.user.userId, id, updateTaskDto);
    }

    @Patch(':id/status')
    @ApiOperation({ summary: 'Update task status' })
    updateStatus(
        @Request() req,
        @Param('id') id: string,
        @Body() updateTaskStatusDto: UpdateTaskStatusDto,
    ) {
        return this.tasksService.updateStatus(req.user.userId, id, updateTaskStatusDto.status);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete a task' })
    remove(@Request() req, @Param('id') id: string) {
        return this.tasksService.remove(req.user.userId, id);
    }
}
