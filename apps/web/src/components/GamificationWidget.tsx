'use client'

import { useEffect, useState } from 'react'
import api from '@/lib/api'
import Link from 'next/link'

export default function GamificationWidget() {
    const [stats, setStats] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchStats()
    }, [])

    const fetchStats = async () => {
        try {
            const response = await api.get('/analytics/gamification')
            setStats(response.data)
        } catch (error) {
            console.error('Failed to fetch gamification stats')
        } finally {
            setLoading(false)
        }
    }

    if (loading || !stats) {
        return null
    }

    return (
        <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-xl shadow-lg p-6 text-white">
            {/* Streak Counter */}
            <div className="flex items-center justify-between mb-4">
                <div>
                    <div className="text-orange-100 text-sm mb-1">Current Streak</div>
                    <div className="text-4xl font-bold flex items-center gap-2">
                        🔥 {stats.currentStreak}
                        <span className="text-lg font-normal">days</span>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-orange-100 text-sm mb-1">Best Streak</div>
                    <div className="text-2xl font-bold">⚡ {stats.longestStreak}</div>
                </div>
            </div>

            {/* Weekly Progress */}
            <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-orange-100">Weekly Goal</span>
                    <span className="text-sm font-semibold">
                        {stats.thisWeekApplications}/{stats.weeklyTarget}
                    </span>
                </div>
                <div className="w-full bg-orange-300 rounded-full h-3">
                    <div
                        className="bg-white h-3 rounded-full transition-all"
                        style={{ width: `${Math.min(stats.weeklyProgress, 100)}%` }}
                    />
                </div>
            </div>

            {/* Total Applications */}
            <div className="flex items-center justify-between p-3 bg-white/20 rounded-lg backdrop-blur-sm">
                <span className="text-sm">Total Applications</span>
                <span className="text-xl font-bold">💼 {stats.totalApplications}</span>
            </div>

            {/* Milestones */}
            {stats.milestones && stats.milestones.length > 0 && (
                <div className="mt-4 pt-4 border-t border-orange-300">
                    <div className="text-sm text-orange-100 mb-2">Recent Achievements</div>
                    <div className="flex flex-wrap gap-2">
                        {stats.milestones.slice(0, 3).map((milestone: any, idx: number) => (
                            <div key={idx} className="px-3 py-1 bg-white/20 rounded-full text-sm backdrop-blur-sm">
                                {milestone.icon} {milestone.name}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Motivation Message */}
            <div className="mt-4 text-center text-sm text-orange-100">
                {stats.currentStreak >= 7 ? (
                    "🎉 Amazing streak! Keep it going!"
                ) : stats.currentStreak >= 3 ? (
                    "💪 Great momentum! Don't break the chain!"
                ) : (
                    "🚀 Start your streak today!"
                )}
            </div>
        </div>
    )
}
