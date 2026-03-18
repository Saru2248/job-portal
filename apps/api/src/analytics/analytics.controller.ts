import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
    constructor(private readonly analyticsService: AnalyticsService) { }

    @Get('strategy')
    async getStrategyAnalytics(@Req() req) {
        return this.analyticsService.getStrategyAnalytics(req.user.userId);
    }

    @Get('burnout-status')
    async getBurnoutStatus(@Req() req) {
        return this.analyticsService.getBurnoutStatus(req.user.userId);
    }

    @Get('gamification')
    async getGamificationStats(@Req() req) {
        return this.analyticsService.getGamificationStats(req.user.userId);
    }
}
