'use client'

import { useEffect, useState } from 'react'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import Link from 'next/link'
// import dynamic from 'next/dynamic'

// V2 Components - Disabled until analytics API is enabled
// const BurnoutAlert = dynamic(() => import('@/components/BurnoutAlert'), { ssr: false })
// const GamificationWidget = dynamic(() => import('@/components/GamificationWidget'), { ssr: false })


const STAGES = [
    { key: 'SAVED', label: 'Saved', color: 'bg-gray-100 border-gray-300', icon: '⭐', textColor: 'text-gray-700' },
    { key: 'APPLIED', label: 'Applied', color: 'bg-blue-100 border-blue-300', icon: '📝', textColor: 'text-blue-700' },
    { key: 'OA', label: 'Online Assessment', color: 'bg-purple-100 border-purple-300', icon: '💻', textColor: 'text-purple-700' },
    { key: 'SCREEN', label: 'Screening', color: 'bg-yellow-100 border-yellow-300', icon: '📞', textColor: 'text-yellow-700' },
    { key: 'TECH', label: 'Technical', color: 'bg-orange-100 border-orange-300', icon: '🔧', textColor: 'text-orange-700' },
    { key: 'HM', label: 'Hiring Manager', color: 'bg-pink-100 border-pink-300', icon: '👔', textColor: 'text-pink-700' },
    { key: 'OFFER', label: 'Offer', color: 'bg-green-100 border-green-300', icon: '🎉', textColor: 'text-green-700' },
    { key: 'ACCEPTED', label: 'Accepted', color: 'bg-green-200 border-green-400', icon: '✅', textColor: 'text-green-800' },
    { key: 'REJECT', label: 'Rejected', color: 'bg-red-100 border-red-300', icon: '❌', textColor: 'text-red-700' },
    { key: 'WITHDRAWN', label: 'Withdrawn', color: 'bg-gray-200 border-gray-400', icon: '🚫', textColor: 'text-gray-700' },
]

export default function DashboardPage() {
    const [applications, setApplications] = useState<any[]>([])
    const [tasks, setTasks] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [viewMode, setViewMode] = useState<'stats' | 'kanban'>('stats')

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            const [appsRes, tasksRes] = await Promise.all([
                api.get('/applications'),
                api.get('/tasks?status=PENDING')
            ])
            setApplications(appsRes.data)
            setTasks(tasksRes.data)
        } catch (error) {
            toast.error('Failed to fetch data')
        } finally {
            setLoading(false)
        }
    }

    const updateStage = async (id: string, newStage: string) => {
        try {
            await api.patch(`/applications/${id}/stage`, { stage: newStage })
            toast.success('Stage updated successfully!')
            fetchData()
        } catch (error) {
            toast.error('Failed to update stage')
        }
    }

    const getApplicationsByStage = (stage: string) => {
        return applications.filter(app => app.stage === stage)
    }

    const activeApplications = applications.filter(app =>
        !['REJECT', 'WITHDRAWN', 'ACCEPTED'].includes(app.stage)
    )

    const upcomingTasks = tasks.filter(task =>
        task.dueDate && new Date(task.dueDate) > new Date()
    ).slice(0, 5)

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        )
    }

    return (
        <div>
            {/* Header */}
            <div className="mb-8">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Job Application Dashboard</h1>
                        <p className="text-gray-600 mt-2">Track and manage your job search journey</p>
                    </div>
                    <Link
                        href="/dashboard/applications/new"
                        className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition shadow-md"
                    >
                        + Add Application
                    </Link>
                </div>
            </div>

            {/* V2: Burnout Alert - Disabled until analytics API is enabled */}
            {/* <BurnoutAlert /> */}

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
                    <div className="flex justify-between items-start mb-2">
                        <div className="text-3xl">📊</div>
                        <div className="text-4xl font-bold">{applications.length}</div>
                    </div>
                    <div className="text-blue-100 font-medium">Total Applications</div>
                </div>
                <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
                    <div className="flex justify-between items-start mb-2">
                        <div className="text-3xl">🎯</div>
                        <div className="text-4xl font-bold">{activeApplications.length}</div>
                    </div>
                    <div className="text-green-100 font-medium">Active Applications</div>
                </div>
                <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
                    <div className="flex justify-between items-start mb-2">
                        <div className="text-3xl">📞</div>
                        <div className="text-4xl font-bold">{getApplicationsByStage('SCREEN').length + getApplicationsByStage('TECH').length + getApplicationsByStage('HM').length}</div>
                    </div>
                    <div className="text-purple-100 font-medium">In Interview</div>
                </div>
                <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
                    <div className="flex justify-between items-start mb-2">
                        <div className="text-3xl">✓</div>
                        <div className="text-4xl font-bold">{tasks.length}</div>
                    </div>
                    <div className="text-orange-100 font-medium">Pending Tasks</div>
                </div>
            </div>

            {/* V2: Gamification Widget - Disabled until analytics API is enabled */}
            {/* <div className="mb-8">
                <GamificationWidget />
            </div> */}

            {/* View Toggle */}
            <div className="mb-6 flex gap-4 items-center">
                <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
                    <button
                        onClick={() => setViewMode('stats')}
                        className={`px-4 py-2 rounded-md font-medium transition ${viewMode === 'stats' ? 'bg-white text-blue-600 shadow' : 'text-gray-600'
                            }`}
                    >
                        📊 Overview
                    </button>
                    <button
                        onClick={() => setViewMode('kanban')}
                        className={`px-4 py-2 rounded-md font-medium transition ${viewMode === 'kanban' ? 'bg-white text-blue-600 shadow' : 'text-gray-600'
                            }`}
                    >
                        📋 Pipeline Board

                    </button>
                </div>
            </div>

            {viewMode === 'stats' ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Recent Applications */}
                    <div className="lg:col-span-2 bg-white rounded-xl shadow-md border border-gray-200 p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-gray-900">Recent Applications</h2>
                            <Link href="/dashboard/applications" className="text-blue-600 hover:text-blue-700 font-medium text-sm">
                                View All →
                            </Link>
                        </div>
                        <div className="space-y-4">
                            {applications.slice(0, 5).map(app => {
                                const stage = STAGES.find(s => s.key === app.stage)
                                return (
                                    <Link
                                        key={app.id}
                                        href={`/dashboard/applications/${app.id}`}
                                        className="block p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-md transition"
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <h3 className="font-semibold text-gray-900">{app.companyName}</h3>
                                                <p className="text-sm text-gray-600">{app.position}</p>
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${stage?.color} ${stage?.textColor}`}>
                                                {stage?.icon} {stage?.label}
                                            </span>
                                        </div>
                                        {app.location && (
                                            <p className="text-xs text-gray-500">📍 {app.location}</p>
                                        )}
                                        {app.appliedDate && (
                                            <p className="text-xs text-gray-500 mt-1">
                                                Applied {new Date(app.appliedDate).toLocaleDateString()}
                                            </p>
                                        )}
                                    </Link>
                                )
                            })}
                            {applications.length === 0 && (
                                <div className="text-center py-8 text-gray-500">
                                    <p className="mb-4">No applications yet</p>
                                    <Link
                                        href="/dashboard/applications/new"
                                        className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                    >
                                        Add Your First Application
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Upcoming Tasks */}
                    <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-gray-900">Upcoming Tasks</h2>
                            <Link href="/dashboard/tasks" className="text-blue-600 hover:text-blue-700 font-medium text-sm">
                                View All →
                            </Link>
                        </div>
                        <div className="space-y-3">
                            {upcomingTasks.map(task => (
                                <div key={task.id} className="p-3 rounded-lg bg-gray-50 border border-gray-200">
                                    <h4 className="font-medium text-gray-900 text-sm mb-1">{task.title}</h4>
                                    {task.dueDate && (
                                        <p className="text-xs text-gray-600">
                                            📅 Due: {new Date(task.dueDate).toLocaleDateString()}
                                        </p>
                                    )}
                                </div>
                            ))}
                            {upcomingTasks.length === 0 && (
                                <div className="text-center py-6 text-gray-500 text-sm">
                                    <p className="mb-3">No upcoming tasks</p>
                                    <Link
                                        href="/dashboard/tasks"
                                        className="text-blue-600 hover:text-blue-700 font-medium"
                                    >
                                        Create Task →
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Application Pipeline */}
                    <div className="lg:col-span-3 bg-white rounded-xl shadow-md border border-gray-200 p-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-6">Application Pipeline</h2>
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                            {STAGES.filter(s => !['REJECT', 'WITHDRAWN', 'ACCEPTED'].includes(s.key)).map(stage => (
                                <div key={stage.key} className={`p-4 rounded-lg border-2 ${stage.color} text-center`}>
                                    <div className="text-3xl mb-2">{stage.icon}</div>
                                    <div className="text-2xl font-bold text-gray-900 mb-1">
                                        {getApplicationsByStage(stage.key).length}
                                    </div>
                                    <div className={`text-sm font-medium ${stage.textColor}`}>{stage.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="overflow-x-auto pb-4">
                    <div className="inline-flex gap-4 min-w-full">
                        {STAGES.map(stage => (
                            <div key={stage.key} className="flex-shrink-0 w-80">
                                <div className={`rounded-lg border-2 ${stage.color} p-4 mb-3`}>
                                    <div className="flex items-center justify-between">
                                        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                            <span className="text-xl">{stage.icon}</span>
                                            {stage.label}
                                        </h3>
                                        <span className="bg-white px-2 py-1 rounded-full text-sm font-medium">
                                            {getApplicationsByStage(stage.key).length}
                                        </span>
                                    </div>
                                </div>
                                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                                    {getApplicationsByStage(stage.key).map(app => (
                                        <div
                                            key={app.id}
                                            className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition cursor-pointer"
                                            onClick={() => window.location.href = `/dashboard/applications/${app.id}`}
                                        >
                                            <h4 className="font-semibold text-gray-900 mb-1">{app.companyName}</h4>
                                            <p className="text-sm text-gray-600 mb-3">{app.position}</p>
                                            {app.location && (
                                                <p className="text-xs text-gray-500 mb-2">📍 {app.location}</p>
                                            )}
                                            {app.appliedDate && (
                                                <p className="text-xs text-gray-500 mb-3">
                                                    Applied: {new Date(app.appliedDate).toLocaleDateString()}
                                                </p>
                                            )}
                                            <select
                                                value={app.stage}
                                                onChange={(e) => {
                                                    e.stopPropagation()
                                                    updateStage(app.id, e.target.value)
                                                }}
                                                className="w-full text-xs px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                {STAGES.map(s => (
                                                    <option key={s.key} value={s.key}>{s.icon} {s.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
