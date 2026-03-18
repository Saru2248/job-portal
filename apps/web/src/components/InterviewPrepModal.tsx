'use client'

import { useState } from 'react'
import api from '@/lib/api'
import toast from 'react-hot-toast'

interface InterviewPrepModalProps {
    jobDescription: string
    position: string
    companyName: string
    isOpen: boolean
    onClose: () => void
}

export default function InterviewPrepModal({
    jobDescription,
    position,
    companyName,
    isOpen,
    onClose
}: InterviewPrepModalProps) {
    const [prep, setPrep] = useState<any>(null)
    const [loading, setLoading] = useState(false)
    const [activeTab, setActiveTab] = useState<'technical' | 'behavioral' | 'coding'>('technical')

    const generatePrep = async () => {
        setLoading(true)
        try {
            const response = await api.post('/ai/interview-prep', {
                jobDescription,
                position
            })
            setPrep(response.data)
            toast.success('Interview prep generated!')
        } catch (error) {
            toast.error('Failed to generate prep')
        } finally {
            setLoading(false)
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-2xl font-bold mb-2">🎯 AI Interview Prep</h2>
                            <p className="text-purple-100">{position} at {companyName}</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-white hover:bg-white/20 rounded-lg p-2 transition"
                        >
                            ✕
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                    {!prep ? (
                        <div className="text-center py-12">
                            <div className="text-6xl mb-4">🤖</div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">
                                Generate AI-Powered Interview Prep
                            </h3>
                            <p className="text-gray-600 mb-6">
                                Get likely interview questions, coding topics, and preparation tips
                            </p>
                            <button
                                onClick={generatePrep}
                                disabled={loading}
                                className="px-8 py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
                            >
                                {loading ? '⏳ Generating...' : '✨ Generate Interview Prep'}
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* Tabs */}
                            <div className="flex gap-2 border-b border-gray-200">
                                <button
                                    onClick={() => setActiveTab('technical')}
                                    className={`px-4 py-2 font-medium transition ${activeTab === 'technical'
                                            ? 'border-b-2 border-purple-600 text-purple-600'
                                            : 'text-gray-600 hover:text-gray-900'
                                        }`}
                                >
                                    💻 Technical ({prep.technicalQuestions.length})
                                </button>
                                <button
                                    onClick={() => setActiveTab('behavioral')}
                                    className={`px-4 py-2 font-medium transition ${activeTab === 'behavioral'
                                            ? 'border-b-2 border-purple-600 text-purple-600'
                                            : 'text-gray-600 hover:text-gray-900'
                                        }`}
                                >
                                    👥 Behavioral ({prep.behavioralQuestions.length})
                                </button>
                                <button
                                    onClick={() => setActiveTab('coding')}
                                    className={`px-4 py-2 font-medium transition ${activeTab === 'coding'
                                            ? 'border-b-2 border-purple-600 text-purple-600'
                                            : 'text-gray-600 hover:text-gray-900'
                                        }`}
                                >
                                    🧩 Coding Topics ({prep.codingTopics.length})
                                </button>
                            </div>

                            {/* Technical Questions */}
                            {activeTab === 'technical' && (
                                <div className="space-y-4">
                                    <h3 className="text-lg font-bold text-gray-900">Technical Questions</h3>
                                    {prep.technicalQuestions.map((question: string, idx: number) => (
                                        <div key={idx} className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                                            <div className="flex items-start gap-3">
                                                <span className="text-purple-600 font-bold">{idx + 1}.</span>
                                                <p className="text-gray-900">{question}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Behavioral Questions */}
                            {activeTab === 'behavioral' && (
                                <div className="space-y-4">
                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                                        <h4 className="font-semibold text-blue-900 mb-2">💡 STAR Method Tip</h4>
                                        <p className="text-sm text-blue-800">
                                            Answer using: <strong>S</strong>ituation, <strong>T</strong>ask, <strong>A</strong>ction, <strong>R</strong>esult
                                        </p>
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900">Behavioral Questions</h3>
                                    {prep.behavioralQuestions.map((question: string, idx: number) => (
                                        <div key={idx} className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                                            <div className="flex items-start gap-3">
                                                <span className="text-blue-600 font-bold">{idx + 1}.</span>
                                                <p className="text-gray-900">{question}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Coding Topics */}
                            {activeTab === 'coding' && (
                                <div className="space-y-4">
                                    <h3 className="text-lg font-bold text-gray-900">Coding Topics to Review</h3>
                                    <div className="grid grid-cols-2 gap-3">
                                        {prep.codingTopics.map((topic: string, idx: number) => (
                                            <div key={idx} className="p-4 bg-green-50 rounded-lg border border-green-200 flex items-center gap-3">
                                                <span className="text-2xl">✓</span>
                                                <span className="font-medium text-gray-900">{topic}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                        <h4 className="font-semibold text-yellow-900 mb-2">📚 Practice Resources</h4>
                                        <ul className="text-sm text-yellow-800 space-y-1">
                                            <li>• LeetCode - Practice coding problems</li>
                                            <li>• HackerRank - Technical assessments</li>
                                            <li>• Pramp - Mock interviews</li>
                                        </ul>
                                    </div>
                                </div>
                            )}

                            {/* Company Insights */}
                            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                                <h4 className="font-semibold text-gray-900 mb-2">🏢 Company Insights</h4>
                                <p className="text-sm text-gray-700">{prep.companyInsights}</p>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3 pt-4 border-t border-gray-200">
                                <button
                                    onClick={generatePrep}
                                    className="px-6 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition font-medium"
                                >
                                    🔄 Regenerate
                                </button>
                                <button
                                    onClick={onClose}
                                    className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
