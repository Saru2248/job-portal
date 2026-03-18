'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import api from '@/lib/api'
import toast from 'react-hot-toast'

const STAGES = [
    'SAVED', 'APPLIED', 'OA', 'SCREEN', 'TECH', 'HM', 'OFFER', 'ACCEPTED', 'REJECT', 'WITHDRAWN'
]

export default function ApplicationsListPage() {
    const router = useRouter()
    const [applications, setApplications] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [filterStage, setFilterStage] = useState<string>('')

    useEffect(() => {
        fetchApplications()
    }, [filterStage])

    const fetchApplications = async () => {
        try {
            const url = filterStage ? `/applications?stage=${filterStage}` : '/applications'
            const response = await api.get(url)
            setApplications(response.data)
        } catch (error) {
            toast.error('Failed to fetch applications')
        } finally {
            setLoading(false)
        }
    }

    const deleteApplication = async (id: string) => {
        if (!confirm('Are you sure you want to delete this application?')) return

        try {
            await api.delete(`/applications/${id}`)
            toast.success('Application deleted')
            fetchApplications()
        } catch (error) {
            toast.error('Failed to delete application')
        }
    }

    const filteredApplications = applications.filter(app =>
        app.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.position.toLowerCase().includes(searchTerm.toLowerCase())
    )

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
                <h1 className="text-3xl font-bold text-gray-900">All Applications</h1>
                <button
                    onClick={() => router.push('/dashboard/applications/new')}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
                >
                    + New Application
                </button>
            </div>

            <div className="mb-6 flex gap-4">
                <input
                    type="text"
                    placeholder="Search by company or position..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <select
                    value={filterStage}
                    onChange={(e) => setFilterStage(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                    <option value="">All Stages</option>
                    {STAGES.map(stage => (
                        <option key={stage} value={stage}>{stage}</option>
                    ))}
                </select>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Company
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Position
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Location
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Stage
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Applied Date
                            </th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredApplications.map((app) => (
                            <tr key={app.id} className="hover:bg-gray-50 cursor-pointer">
                                <td className="px-6 py-4 whitespace-nowrap" onClick={() => router.push(`/dashboard/applications/${app.id}`)}>
                                    <div className="text-sm font-medium text-gray-900">{app.companyName}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap" onClick={() => router.push(`/dashboard/applications/${app.id}`)}>
                                    <div className="text-sm text-gray-900">{app.position}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap" onClick={() => router.push(`/dashboard/applications/${app.id}`)}>
                                    <div className="text-sm text-gray-500">{app.location || 'N/A'}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap" onClick={() => router.push(`/dashboard/applications/${app.id}`)}>
                                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                        {app.stage}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500" onClick={() => router.push(`/dashboard/applications/${app.id}`)}>
                                    {app.appliedDate ? new Date(app.appliedDate).toLocaleDateString() : 'N/A'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            router.push(`/dashboard/applications/${app.id}/edit`)
                                        }}
                                        className="text-primary-600 hover:text-primary-900 mr-4"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            deleteApplication(app.id)
                                        }}
                                        className="text-red-600 hover:text-red-900"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredApplications.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                        No applications found. Create your first one!
                    </div>
                )}
            </div>
        </div>
    )
}
