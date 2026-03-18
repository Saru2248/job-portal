import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportsController {
    constructor(private readonly reportsService: ReportsService) { }

    @Get('funnel')
    @ApiOperation({ summary: 'Get application funnel report' })
    getFunnelReport(@Request() req) {
        return this.reportsService.getFunnelReport(req.user.userId);
    }

    @Get('velocity')
    @ApiOperation({ summary: 'Get weekly application velocity' })
    getWeeklyVelocity(@Request() req) {
        return this.reportsService.getWeeklyVelocity(req.user.userId);
    }

    @Get('summary')
    @ApiOperation({ summary: 'Get dashboard summary' })
    getSummary(@Request() req) {
        return this.reportsService.getSummary(req.user.userId);
    }
}
