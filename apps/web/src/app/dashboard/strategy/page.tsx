'use client'

import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts'

export default function StrategyAnalyticsPage() {
    const [analytics, setAnalytics] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        calculateAnalytics()
    }, [])

    const calculateAnalytics = async () => {
        try {
            // Fetch all applications
            const response = await api.get('/applications')
            const applications = response.data

            // 1. Core Metrics
            const totalApplications = applications.length
            const activeApplications = applications.filter((app: any) =>
                ['APPLIED', 'OA', 'SCREEN', 'TECH', 'HM', 'OFFER'].includes(app.stage)
            ).length

            const responsesReceived = applications.filter((app: any) =>
                ['OA', 'SCREEN', 'TECH', 'HM', 'OFFER', 'REJECT'].includes(app.stage)
            ).length

            const responseRate = totalApplications > 0
                ? Math.round((responsesReceived / totalApplications) * 100)
                : 0

            // 2. Funnel Data
            const stages = ['SAVED', 'APPLIED', 'OA', 'SCREEN', 'TECH', 'HM', 'OFFER', 'REJECT']
            const funnelData = stages.map(stage => ({
                stage,
                count: applications.filter((app: any) => app.stage === stage).length
            }))

            // 3. Weekly Velocity (Last 12 Weeks)
            const weeklyVelocity = new Array(12).fill(0).map((_, i) => {
                const date = new Date()
                date.setDate(date.getDate() - (i * 7))
                const weekLabel = `${date.getMonth() + 1}/${date.getDate()}`

                const weekStart = new Date(date)
                weekStart.setDate(weekStart.getDate() - 6)

                const count = applications.filter((app: any) => {
                    const appDate = new Date(app.createdAt)
                    return appDate <= date && appDate >= weekStart
                }).length

                return { week: weekLabel, count }
            }).reverse()

            // 4. Best Day Analysis
            const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
            const appsByDay = new Array(7).fill(0)

            applications.forEach((app: any) => {
                const day = new Date(app.createdAt).getDay()
                appsByDay[day]++
            })

            const bestDayIndex = appsByDay.indexOf(Math.max(...appsByDay))
            const bestDay = days[bestDayIndex]

            // Set Analytics Data
            setAnalytics({
                totalApplications,
                activeApplications,
                totalResponses: responsesReceived,
                overallResponseRate: responseRate,
                funnelData,
                weeklyVelocity,
                bestDay,
                bestDayCount: appsByDay[bestDayIndex]
            })

        } catch (error) {
            console.error('Failed to calculate analytics', error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        )
    }

    if (!analytics) {
        return <div className="text-center py-12 text-gray-500">No data available</div>
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Application Strategy Analytics</h1>
                <p className="text-gray-600 mt-2">Insights calculated from your current application data</p>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white rounded-xl shadow p-6 border-l-4 border-blue-500">
                    <div className="text-gray-500 text-sm mb-2">Total Applications</div>
                    <div className="text-3xl font-bold text-gray-900">{analytics.totalApplications}</div>
                </div>
                <div className="bg-white rounded-xl shadow p-6 border-l-4 border-green-500">
                    <div className="text-gray-500 text-sm mb-2">Active Pipeline</div>
                    <div className="text-3xl font-bold text-gray-900">{analytics.activeApplications}</div>
                </div>
                <div className="bg-white rounded-xl shadow p-6 border-l-4 border-purple-500">
                    <div className="text-gray-500 text-sm mb-2">Total Responses</div>
                    <div className="text-3xl font-bold text-gray-900">{analytics.totalResponses}</div>
                </div>
                <div className="bg-white rounded-xl shadow p-6 border-l-4 border-orange-500">
                    <div className="text-gray-500 text-sm mb-2">Response Rate</div>
                    <div className="text-3xl font-bold text-gray-900">{analytics.overallResponseRate}%</div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Visual Funnel */}
                <div className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">🎯 Conversion Funnel</h2>
                    <div className="space-y-4">
                        {analytics.funnelData.map((stage: any, idx: number) => {
                            // Calculate width relative to max or total
                            const maxVal = Math.max(...analytics.funnelData.map((d: any) => d.count)) || 1
                            const width = (stage.count / maxVal) * 100

                            return (
                                <div key={idx} className="flex items-center gap-4">
                                    <div className="w-24 text-sm font-medium text-gray-600">{stage.stage}</div>
                                    <div className="flex-1">
                                        <div className="h-8 bg-gray-100 rounded-r-full relative overflow-hidden">
                                            <div
                                                className={`h-full flex items-center px-3 text-xs font-bold text-white transition-all duration-500 rounded-r-full
                                                    ${['OFFER', 'HM'].includes(stage.stage) ? 'bg-green-500' :
                                                        ['REJECT'].includes(stage.stage) ? 'bg-red-400' : 'bg-blue-500'}`}
                                                style={{ width: `${Math.max(width, 5)}%` }}
                                            >
                                                {stage.count > 0 ? stage.count : ''}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* Application Velocity */}
                <div className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">📈 Application Velocity</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={analytics.weeklyVelocity}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="week" />
                            <YAxis allowDecimals={false} />
                            <Tooltip
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                            />
                            <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} name="Applications" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Strategic Insights */}
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg p-8 text-white">
                <h2 className="text-2xl font-bold mb-6">🤖 Strategic Insights</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                        <h3 className="font-semibold text-indigo-100 mb-2">📅 Best Day to Apply</h3>
                        <p className="text-lg">
                            You are most active on <span className="font-bold text-yellow-300">{analytics.bestDay}</span>.
                            {analytics.bestDayCount > 0 ? ' Keep using this momentum!' : ' Try to be consistent!'}
                        </p>
                    </div>
                    <div>
                        <h3 className="font-semibold text-indigo-100 mb-2">🚀 Response Optimization</h3>
                        <p className="text-lg">
                            Your current response rate is <span className="font-bold text-yellow-300">{analytics.overallResponseRate}%</span>.
                            {analytics.overallResponseRate < 10
                                ? ' Consider tailoring your resume more for each role to boost this.'
                                : ' Great job! Your profile is resonating with recruiters.'}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}
