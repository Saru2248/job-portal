'use client'

import { useState } from 'react'
import api from '@/lib/api'
import toast from 'react-hot-toast'

interface AnalysisResult {
    matchScore: number
    matchedSkills: string[]
    missingSkills: string[]
    suggestions: string[]
}

export default function SmartScoreAnalyzer({
    jobDescription,
    onAnalysisComplete
}: {
    jobDescription: string
    onAnalysisComplete?: (result: AnalysisResult) => void
}) {
    const [analyzing, setAnalyzing] = useState(false)
    const [result, setResult] = useState<AnalysisResult | null>(null)
    const [resumeText, setResumeText] = useState('')

    const analyzeApplication = async () => {
        if (!jobDescription) {
            toast.error('Job description is required')
            return
        }

        setAnalyzing(true)
        try {
            const response = await api.post('/ai/analyze-application', {
                jobDescription,
                resumeText: resumeText || undefined
            })
            setResult(response.data)
            if (onAnalysisComplete) {
                onAnalysisComplete(response.data)
            }
            toast.success('Analysis complete!')
        } catch (error) {
            toast.error('Failed to analyze application')
        } finally {
            setAnalyzing(false)
        }
    }

    const getScoreColor = (score: number) => {
        if (score >= 70) return 'text-green-600 bg-green-100'
        if (score >= 40) return 'text-yellow-600 bg-yellow-100'
        return 'text-red-600 bg-red-100'
    }

    const getScoreLabel = (score: number) => {
        if (score >= 70) return 'Excellent Match'
        if (score >= 40) return 'Good Potential'
        return 'Low Match'
    }

    return (
        <div className="space-y-4">
            {/* Resume Input */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Paste Your Resume (Optional - for better analysis)
                </label>
                <textarea
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="Paste your resume text here for detailed skill matching..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 min-h-[100px]"
                />
            </div>

            {/* Analyze Button */}
            <button
                onClick={analyzeApplication}
                disabled={analyzing}
                className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
                {analyzing ? '🔍 Analyzing...' : '🎯 Analyze Match Score'}
            </button>

            {/* Results */}
            {result && (
                <div className="mt-6 space-y-4">
                    {/* Match Score */}
                    <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border-2 border-blue-200">
                        <div className="text-sm text-gray-600 mb-2">Application Match Score</div>
                        <div className={`text-6xl font-bold mb-2 ${getScoreColor(result.matchScore)}`}>
                            {result.matchScore}%
                        </div>
                        <div className="text-lg font-semibold text-gray-700">
                            {getScoreLabel(result.matchScore)}
                        </div>
                    </div>

                    {/* Matched Skills */}
                    {result.matchedSkills.length > 0 && (
                        <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                            <h4 className="font-semibold text-green-900 mb-3 flex items-center gap-2">
                                <span>✅</span> Matched Skills ({result.matchedSkills.length})
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {result.matchedSkills.map((skill, idx) => (
                                    <span key={idx} className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Missing Skills */}
                    {result.missingSkills.length > 0 && (
                        <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                            <h4 className="font-semibold text-orange-900 mb-3 flex items-center gap-2">
                                <span>⚠️</span> Missing Skills ({result.missingSkills.length})
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {result.missingSkills.map((skill, idx) => (
                                    <span key={idx} className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-medium">
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Suggestions */}
                    {result.suggestions.length > 0 && (
                        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <h4 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                                <span>💡</span> Improvement Suggestions
                            </h4>
                            <ul className="space-y-2">
                                {result.suggestions.map((suggestion, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-sm text-blue-900">
                                        <span className="text-blue-600 mt-1">•</span>
                                        <span>{suggestion}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Warning for Low Scores */}
                    {result.matchScore < 30 && (
                        <div className="p-4 bg-red-50 rounded-lg border-2 border-red-300">
                            <div className="flex items-start gap-3">
                                <span className="text-2xl">⚠️</span>
                                <div>
                                    <h4 className="font-bold text-red-900 mb-1">Low Match Warning</h4>
                                    <p className="text-sm text-red-800">
                                        This position may not align well with your current skills. Consider if this is the right opportunity or if you should focus on roles that better match your expertise.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
