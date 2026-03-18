'use client'

import { useEffect, useState } from 'react'
import api from '@/lib/api'
import Link from 'next/link'

export default function BurnoutAlert() {
    const [status, setStatus] = useState<any>(null)
    const [dismissed, setDismissed] = useState(false)

    useEffect(() => {
        fetchBurnoutStatus()
    }, [])

    const fetchBurnoutStatus = async () => {
        try {
            const response = await api.get('/analytics/burnout-status')
            setStatus(response.data)
        } catch (error) {
            console.error('Failed to fetch burnout status')
        }
    }

    if (!status || !status.warning || dismissed) {
        return null
    }

    return (
        <div className="mb-6 bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-300 rounded-xl p-6 shadow-lg">
            <div className="flex items-start gap-4">
                <div className="text-4xl">⚠️</div>
                <div className="flex-1">
                    <h3 className="text-xl font-bold text-red-900 mb-2">Burnout Alert</h3>
                    <div className="text-red-800 mb-4 whitespace-pre-line">{status.message}</div>

                    <div className="grid grid-cols-3 gap-4 mb-4 p-4 bg-white rounded-lg">
                        <div>
                            <div className="text-sm text-gray-600">Applications</div>
                            <div className="text-2xl font-bold text-gray-900">{status.stats.totalApplications}</div>
                        </div>
                        <div>
                            <div className="text-sm text-gray-600">Responses</div>
                            <div className="text-2xl font-bold text-gray-900">{status.stats.responses}</div>
                        </div>
                        <div>
                            <div className="text-sm text-gray-600">Response Rate</div>
                            <div className="text-2xl font-bold text-red-600">{status.stats.responseRate}%</div>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <Link
                            href="/dashboard/strategy"
                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
                        >
                            View Strategy Analytics
                        </Link>
                        <button
                            onClick={() => setDismissed(true)}
                            className="px-4 py-2 bg-white text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition font-medium"
                        >
                            Dismiss
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
