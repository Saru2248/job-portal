import { Controller, Get, UseGuards, Request, Header } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RemindersService } from './reminders.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('reminders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reminders')
export class RemindersController {
    constructor(private readonly remindersService: RemindersService) { }

    @Get('calendar.ics')
    @ApiOperation({ summary: 'Generate ICS calendar file for pending tasks' })
    @Header('Content-Type', 'text/calendar')
    @Header('Content-Disposition', 'attachment; filename="job-tracker-reminders.ics"')
    async getIcsFile(@Request() req) {
        return this.remindersService.generateIcsFile(req.user.userId);
    }
}
