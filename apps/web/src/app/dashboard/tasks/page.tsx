'use client'

import { useEffect, useState } from 'react'
import api from '@/lib/api'
import toast from 'react-hot-toast'

export default function TasksPage() {
    const [tasks, setTasks] = useState<any[]>([])
    const [applications, setApplications] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all')

    // New task form
    const [showForm, setShowForm] = useState(false)
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        dueDate: '',
        applicationId: ''
    })

    useEffect(() => {
        fetchTasks()
        fetchApplications()
    }, [])

    const fetchTasks = async () => {
        try {
            const response = await api.get('/tasks')
            setTasks(response.data)
        } catch (error) {
            toast.error('Failed to fetch tasks')
        } finally {
            setLoading(false)
        }
    }

    const fetchApplications = async () => {
        try {
            const response = await api.get('/applications')
            setApplications(response.data)
        } catch (error) {
            console.error('Failed to fetch applications')
        }
    }

    const createTask = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            await api.post('/tasks', {
                ...formData,
                applicationId: formData.applicationId || undefined,
                dueDate: formData.dueDate || undefined
            })
            toast.success('Task created')
            setFormData({ title: '', description: '', dueDate: '', applicationId: '' })
            setShowForm(false)
            fetchTasks()
        } catch (error) {
            toast.error('Failed to create task')
        }
    }

    const toggleTaskStatus = async (taskId: string, currentStatus: string) => {
        try {
            const newStatus = currentStatus === 'PENDING' ? 'COMPLETED' : 'PENDING'
            await api.patch(`/tasks/${taskId}/status`, { status: newStatus })
            toast.success('Task updated')
            fetchTasks()
        } catch (error) {
            toast.error('Failed to update task')
        }
    }

    const deleteTask = async (taskId: string) => {
        if (!confirm('Delete this task?')) return
        try {
            await api.delete(`/tasks/${taskId}`)
            toast.success('Task deleted')
            fetchTasks()
        } catch (error) {
            toast.error('Failed to delete task')
        }
    }

    const filteredTasks = tasks.filter(task => {
        if (filter === 'pending') return task.status === 'PENDING'
        if (filter === 'completed') return task.status === 'COMPLETED'
        return true
    })

    const pendingCount = tasks.filter(t => t.status === 'PENDING').length
    const completedCount = tasks.filter(t => t.status === 'COMPLETED').length

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        )
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Tasks</h1>
                    <p className="text-gray-600 mt-1">
                        {pendingCount} pending, {completedCount} completed
                    </p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
                >
                    + New Task
                </button>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-4 mb-6">
                {(['all', 'pending', 'completed'] as const).map(f => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-4 py-2 rounded-lg font-medium capitalize transition ${filter === f
                                ? 'bg-primary-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                    >
                        {f}
                    </button>
                ))}
            </div>

            {/* New Task Form */}
            {showForm && (
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                    <h2 className="text-xl font-semibold mb-4">Create New Task</h2>
                    <form onSubmit={createTask} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Title *
                            </label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                placeholder="Follow up with recruiter"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Description
                            </label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                rows={3}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                placeholder="Additional details..."
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Due Date
                                </label>
                                <input
                                    type="date"
                                    value={formData.dueDate}
                                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Related Application
                                </label>
                                <select
                                    value={formData.applicationId}
                                    onChange={(e) => setFormData({ ...formData, applicationId: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                >
                                    <option value="">None</option>
                                    {applications.map(app => (
                                        <option key={app.id} value={app.id}>
                                            {app.companyName} - {app.position}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button
                                type="submit"
                                className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                            >
                                Create Task
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Tasks List */}
            <div className="space-y-3">
                {filteredTasks.map(task => (
                    <div
                        key={task.id}
                        className="bg-white rounded-lg shadow p-4 hover:shadow-md transition"
                    >
                        <div className="flex items-start gap-4">
                            <input
                                type="checkbox"
                                checked={task.status === 'COMPLETED'}
                                onChange={() => toggleTaskStatus(task.id, task.status)}
                                className="mt-1 h-5 w-5 text-primary-600 rounded cursor-pointer"
                            />
                            <div className="flex-1">
                                <h3 className={`font-semibold text-lg ${task.status === 'COMPLETED' ? 'line-through text-gray-500' : 'text-gray-900'
                                    }`}>
                                    {task.title}
                                </h3>
                                {task.description && (
                                    <p className="text-gray-600 mt-1">{task.description}</p>
                                )}
                                <div className="flex gap-4 mt-2 text-sm text-gray-500">
                                    {task.dueDate && (
                                        <span>📅 Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                                    )}
                                    {task.application && (
                                        <span>🏢 {task.application.companyName}</span>
                                    )}
                                </div>
                            </div>
                            <button
                                onClick={() => deleteTask(task.id)}
                                className="text-red-600 hover:text-red-800 px-3 py-1"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                ))}

                {filteredTasks.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                        No {filter !== 'all' && filter} tasks found
                    </div>
                )}
            </div>
        </div>
    )
}
