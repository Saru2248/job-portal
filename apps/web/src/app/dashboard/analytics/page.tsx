'use client'

import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const COLORS = ['#3b82f6', '#8b5cf6', '#eab308', '#f97316', '#ec4899', '#10b981', '#06b6d4', '#14b8a6', '#ef4444', '#6b7280']

export default function AnalyticsPage() {
    const [funnel, setFunnel] = useState<any[]>([])
    const [velocity, setVelocity] = useState<any[]>([])
    const [summary, setSummary] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchAnalytics()
    }, [])

    const fetchAnalytics = async () => {
        try {
            const [funnelRes, velocityRes, summaryRes] = await Promise.all([
                api.get('/reports/funnel'),
                api.get('/reports/velocity'),
                api.get('/reports/summary'),
            ])

            setFunnel(funnelRes.data.funnel)
            setVelocity(velocityRes.data.weeklyVelocity)
            setSummary(summaryRes.data)
        } catch (error) {
            console.error('Failed to fetch analytics:', error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        )
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics Dashboard</h1>
                <p className="text-gray-600">Track your job search progress and metrics</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
                    <div className="text-sm font-medium text-gray-600 mb-1">Total Applications</div>
                    <div className="text-3xl font-bold text-gray-900">{summary?.totalApplications || 0}</div>
                </div>
                <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
                    <div className="text-sm font-medium text-gray-600 mb-1">Active Applications</div>
                    <div className="text-3xl font-bold text-gray-900">{summary?.activeApplications || 0}</div>
                </div>
                <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
                    <div className="text-sm font-medium text-gray-600 mb-1">Pending Tasks</div>
                    <div className="text-3xl font-bold text-gray-900">{summary?.pendingTasks || 0}</div>
                </div>
                <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
                    <div className="text-sm font-medium text-gray-600 mb-1">Upcoming Interviews</div>
                    <div className="text-3xl font-bold text-gray-900">{summary?.upcomingInterviews || 0}</div>
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Application Funnel */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Application Funnel</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={funnel}
                                dataKey="count"
                                nameKey="stage"
                                cx="50%"
                                cy="50%"
                                outerRadius={100}
                                label={(entry) => `${entry.stage}: ${entry.count}`}
                            >
                                {funnel.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Weekly Velocity */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Weekly Application Velocity</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={velocity}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="week" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="count" fill="#3b82f6" name="Applications" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Stage Breakdown Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-900">Stage Breakdown</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Stage
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Count
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Percentage
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {funnel.map((item, index) => {
                                const total = funnel.reduce((sum, f) => sum + f.count, 0)
                                const percentage = total > 0 ? ((item.count / total) * 100).toFixed(1) : 0
                                return (
                                    <tr key={item.stage}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div
                                                    className="w-3 h-3 rounded-full mr-3"
                                                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                                                ></div>
                                                <div className="text-sm font-medium text-gray-900">{item.stage}</div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {item.count}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {percentage}%
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
