import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
    constructor(private prisma: PrismaService) { }

    /**
     * Get application strategy analytics
     */
    async getStrategyAnalytics(userId: string) {
        const applications = await this.prisma.application.findMany({
            where: { userId },
            select: {
                id: true,
                applicationSource: true,
                resumeVersion: true,
                responseReceived: true,
                appliedDate: true,
                appliedTime: true,
                stage: true,
                createdAt: true,
            }
        });

        // Response rate by source
        const bySource = this.calculateRateByField(applications, 'applicationSource');

        // Response rate by resume version
        const byResumeVersion = this.calculateRateByField(applications, 'resumeVersion');

        // Best timing analysis
        const bestTiming = this.analyzeBestTiming(applications);

        // Conversion funnel
        const conversionFunnel = this.calculateConversionFunnel(applications);

        // Weekly velocity
        const weeklyVelocity = this.calculateWeeklyVelocity(applications);

        return {
            bySource,
            byResumeVersion,
            bestTiming,
            conversionFunnel,
            weeklyVelocity,
            totalApplications: applications.length,
            totalResponses: applications.filter(a => a.responseReceived).length,
            overallResponseRate: this.calculateResponseRate(applications)
        };
    }

    /**
     * Get burnout warning
     */
    async getBurnoutStatus(userId: string): Promise<{
        warning: boolean;
        message?: string;
        stats: {
            totalApplications: number;
            responses: number;
            responseRate: number;
        }
    }> {
        const applications = await this.prisma.application.findMany({
            where: { userId },
            select: {
                responseReceived: true,
            }
        });

        const total = applications.length;
        const responses = applications.filter(a => a.responseReceived).length;
        const responseRate = total > 0 ? (responses / total) * 100 : 0;

        const warning = total >= 40 && responseRate < 5;

        return {
            warning,
            message: warning ?
                `⚠️ Your response rate is ${responseRate.toFixed(1)}% (${responses}/${total}). Consider:\n` +
                '• Refining your resume\n' +
                '• Targeting different roles\n' +
                '• Getting resume reviewed\n' +
                '• Focusing on quality over quantity' :
                undefined,
            stats: {
                totalApplications: total,
                responses,
                responseRate: parseFloat(responseRate.toFixed(1))
            }
        };
    }

    /**
     * Get gamification stats
     */
    async getGamificationStats(userId: string) {
        let goal = await this.prisma.userGoal.findUnique({
            where: { userId }
        });

        if (!goal) {
            goal = await this.prisma.userGoal.create({
                data: { userId }
            });
        }

        // Calculate current week applications
        const weekStart = new Date();
        weekStart.setDate(weekStart.getDate() - weekStart.getDay());
        weekStart.setHours(0, 0, 0, 0);

        const thisWeekApps = await this.prisma.application.count({
            where: {
                userId,
                createdAt: { gte: weekStart }
            }
        });

        // Calculate milestones
        const milestones = this.calculateMilestones(goal.totalApplications, goal.longestStreak);

        return {
            ...goal,
            thisWeekApplications: thisWeekApps,
            weeklyProgress: (thisWeekApps / goal.weeklyTarget) * 100,
            milestones
        };
    }

    /**
     * Update gamification stats after new application
     */
    async updateGamificationStats(userId: string) {
        const goal = await this.prisma.userGoal.findUnique({
            where: { userId }
        });

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (!goal) {
            await this.prisma.userGoal.create({
                data: {
                    userId,
                    totalApplications: 1,
                    currentStreak: 1,
                    longestStreak: 1,
                    lastApplicationDate: new Date()
                }
            });
            return;
        }

        const lastAppDate = goal.lastApplicationDate ? new Date(goal.lastApplicationDate) : null;
        lastAppDate?.setHours(0, 0, 0, 0);

        let newStreak = goal.currentStreak;

        if (lastAppDate) {
            const daysDiff = Math.floor((today.getTime() - lastAppDate.getTime()) / (1000 * 60 * 60 * 24));

            if (daysDiff === 0) {
                // Same day, no change to streak
            } else if (daysDiff === 1) {
                // Consecutive day
                newStreak += 1;
            } else {
                // Streak broken
                newStreak = 1;
            }
        } else {
            newStreak = 1;
        }

        await this.prisma.userGoal.update({
            where: { userId },
            data: {
                totalApplications: goal.totalApplications + 1,
                currentStreak: newStreak,
                longestStreak: Math.max(goal.longestStreak, newStreak),
                lastApplicationDate: new Date()
            }
        });
    }

    // Helper methods

    private calculateRateByField(applications: any[], field: string) {
        const grouped = applications.reduce((acc, app) => {
            const key = app[field] || 'Not Specified';
            if (!acc[key]) {
                acc[key] = { applied: 0, responses: 0 };
            }
            acc[key].applied += 1;
            if (app.responseReceived) {
                acc[key].responses += 1;
            }
            return acc;
        }, {});

        return Object.entries(grouped).map(([key, stats]: [string, any]) => ({
            name: key,
            applied: stats.applied,
            responses: stats.responses,
            rate: parseFloat(((stats.responses / stats.applied) * 100).toFixed(1))
        })).sort((a, b) => b.rate - a.rate);
    }

    private analyzeBestTiming(applications: any[]) {
        const dayStats = {};
        const hourStats = {};

        applications.forEach(app => {
            if (app.appliedDate) {
                const date = new Date(app.appliedDate);
                const day = date.toLocaleDateString('en-US', { weekday: 'long' });
                const hour = date.getHours();

                if (!dayStats[day]) dayStats[day] = { applied: 0, responses: 0 };
                if (!hourStats[hour]) hourStats[hour] = { applied: 0, responses: 0 };

                dayStats[day].applied += 1;
                hourStats[hour].applied += 1;

                if (app.responseReceived) {
                    dayStats[day].responses += 1;
                    hourStats[hour].responses += 1;
                }
            }
        });

        const bestDay = Object.entries(dayStats)
            .map(([day, stats]: [string, any]) => ({
                day,
                rate: (stats.responses / stats.applied) * 100
            }))
            .sort((a, b) => b.rate - a.rate)[0];

        const bestHour = Object.entries(hourStats)
            .map(([hour, stats]: [string, any]) => ({
                hour: parseInt(hour),
                rate: (stats.responses / stats.applied) * 100
            }))
            .sort((a, b) => b.rate - a.rate)[0];

        return {
            bestDay: bestDay?.day || 'N/A',
            bestDayRate: bestDay?.rate.toFixed(1) || 0,
            bestHour: bestHour?.hour || 10,
            bestHourRate: bestHour?.rate.toFixed(1) || 0
        };
    }

    private calculateConversionFunnel(applications: any[]) {
        const stages = ['SAVED', 'APPLIED', 'OA', 'SCREEN', 'TECH', 'HM', 'OFFER', 'ACCEPTED'];
        return stages.map(stage => ({
            stage,
            count: applications.filter(a => a.stage === stage).length
        }));
    }

    private calculateWeeklyVelocity(applications: any[]) {
        const weeks = {};
        applications.forEach(app => {
            const date = new Date(app.createdAt);
            const weekStart = new Date(date);
            weekStart.setDate(date.getDate() - date.getDay());
            const weekKey = weekStart.toISOString().split('T')[0];

            if (!weeks[weekKey]) weeks[weekKey] = 0;
            weeks[weekKey] += 1;
        });

        return Object.entries(weeks)
            .map(([week, count]) => ({ week, count }))
            .sort((a, b) => a.week.localeCompare(b.week))
            .slice(-12); // Last 12 weeks
    }

    private calculateResponseRate(applications: any[]): number {
        if (applications.length === 0) return 0;
        const responses = applications.filter(a => a.responseReceived).length;
        return parseFloat(((responses / applications.length) * 100).toFixed(1));
    }

    private calculateMilestones(totalApps: number, longestStreak: number) {
        const milestones = [];

        if (totalApps >= 10) milestones.push({ name: 'First 10', icon: '🎯', achieved: true });
        if (totalApps >= 50) milestones.push({ name: 'Half Century', icon: '🏆', achieved: true });
        if (totalApps >= 100) milestones.push({ name: 'Century', icon: '💯', achieved: true });
        if (longestStreak >= 7) milestones.push({ name: '7-Day Streak', icon: '🔥', achieved: true });
        if (longestStreak >= 30) milestones.push({ name: '30-Day Streak', icon: '⚡', achieved: true });

        return milestones;
    }
}
