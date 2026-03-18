'use client'

import { useState } from 'react'
import api from '@/lib/api'
import toast from 'react-hot-toast'

export default function ImportPage() {
    const [file, setFile] = useState<File | null>(null)
    const [importing, setImporting] = useState(false)
    const [result, setResult] = useState<any>(null)

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0]
        if (selectedFile) {
            if (selectedFile.type !== 'text/csv' && !selectedFile.name.endsWith('.csv')) {
                toast.error('Please select a CSV file')
                return
            }
            setFile(selectedFile)
            setResult(null)
        }
    }

    const handleImport = async () => {
        if (!file) {
            toast.error('Please select a file')
            return
        }

        setImporting(true)
        try {
            const formData = new FormData()
            formData.append('file', file)

            const response = await api.post('/import/csv', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })

            setResult(response.data)
            toast.success(`Successfully imported ${response.data.successCount} applications`)
            setFile(null)
        } catch (error: any) {
            console.error('Import error:', error)
            toast.error(error.response?.data?.message || 'Failed to import CSV')
        } finally {
            setImporting(false)
        }
    }

    const downloadTemplate = () => {
        const template = `companyName,position,location,jobUrl,salary,stage,appliedDate,jobDescription
Google,Software Engineer,Mountain View CA,https://careers.google.com/jobs/123,150000,APPLIED,2024-01-15,"Develop scalable systems"
Microsoft,Senior Developer,Seattle WA,https://careers.microsoft.com/job/456,160000,SCREEN,2024-01-20,"Work on Azure platform"
Amazon,Full Stack Engineer,Austin TX,https://amazon.jobs/en/jobs/789,140000,SAVED,,"Build e-commerce features"`

        const blob = new Blob([template], { type: 'text/csv' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'job-applications-template.csv'
        a.click()
        window.URL.revokeObjectURL(url)
    }

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Import Applications</h1>
                <p className="text-gray-600 mt-2">Bulk import job applications from CSV file</p>
            </div>

            {/* Instructions */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
                <h2 className="text-lg font-semibold text-blue-900 mb-3">📋 How to Import</h2>
                <ol className="list-decimal list-inside space-y-2 text-blue-800">
                    <li>Download the CSV template below</li>
                    <li>Fill in your job application data</li>
                    <li>Upload the completed CSV file</li>
                    <li>Review the import results</li>
                </ol>
                <button
                    onClick={downloadTemplate}
                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                    📥 Download Template
                </button>
            </div>

            {/* CSV Format Guide */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h2 className="text-xl font-semibold mb-4">CSV Format</h2>
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-2 text-left font-medium text-gray-700">Column</th>
                                <th className="px-4 py-2 text-left font-medium text-gray-700">Required</th>
                                <th className="px-4 py-2 text-left font-medium text-gray-700">Description</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            <tr>
                                <td className="px-4 py-2 font-mono text-gray-900">companyName</td>
                                <td className="px-4 py-2 text-green-600">Yes</td>
                                <td className="px-4 py-2 text-gray-600">Company name</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2 font-mono text-gray-900">position</td>
                                <td className="px-4 py-2 text-green-600">Yes</td>
                                <td className="px-4 py-2 text-gray-600">Job position/title</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2 font-mono text-gray-900">location</td>
                                <td className="px-4 py-2 text-gray-500">No</td>
                                <td className="px-4 py-2 text-gray-600">Job location</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2 font-mono text-gray-900">jobUrl</td>
                                <td className="px-4 py-2 text-gray-500">No</td>
                                <td className="px-4 py-2 text-gray-600">URL to job posting</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2 font-mono text-gray-900">salary</td>
                                <td className="px-4 py-2 text-gray-500">No</td>
                                <td className="px-4 py-2 text-gray-600">Annual salary (number)</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2 font-mono text-gray-900">stage</td>
                                <td className="px-4 py-2 text-gray-500">No</td>
                                <td className="px-4 py-2 text-gray-600">SAVED, APPLIED, OA, SCREEN, TECH, HM, OFFER, ACCEPTED, REJECT, WITHDRAWN</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2 font-mono text-gray-900">appliedDate</td>
                                <td className="px-4 py-2 text-gray-500">No</td>
                                <td className="px-4 py-2 text-gray-600">Date in YYYY-MM-DD format</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2 font-mono text-gray-900">jobDescription</td>
                                <td className="px-4 py-2 text-gray-500">No</td>
                                <td className="px-4 py-2 text-gray-600">Job description text</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Upload Section */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h2 className="text-xl font-semibold mb-4">Upload CSV File</h2>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                    <input
                        type="file"
                        accept=".csv"
                        onChange={handleFileChange}
                        className="hidden"
                        id="csv-upload"
                    />
                    <label
                        htmlFor="csv-upload"
                        className="cursor-pointer inline-block"
                    >
                        <div className="text-gray-600 mb-4">
                            <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                        <span className="text-primary-600 hover:text-primary-700 font-medium">
                            Click to select CSV file
                        </span>
                        <p className="text-sm text-gray-500 mt-2">or drag and drop</p>
                    </label>
                </div>

                {file && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <span className="text-2xl">📄</span>
                                <div>
                                    <p className="font-medium text-gray-900">{file.name}</p>
                                    <p className="text-sm text-gray-500">
                                        {(file.size / 1024).toFixed(2)} KB
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setFile(null)}
                                className="text-red-600 hover:text-red-800"
                            >
                                Remove
                            </button>
                        </div>
                    </div>
                )}

                {file && (
                    <button
                        onClick={handleImport}
                        disabled={importing}
                        className="mt-4 w-full px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                        {importing ? 'Importing...' : 'Import Applications'}
                    </button>
                )}
            </div>

            {/* Results */}
            {result && (
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-xl font-semibold mb-4">Import Results</h2>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
                            <span className="text-green-800 font-medium">Successfully Imported</span>
                            <span className="text-2xl font-bold text-green-600">{result.successCount}</span>
                        </div>

                        {result.failedCount > 0 && (
                            <div className="p-4 bg-red-50 rounded-lg">
                                <div className="flex justify-between items-center mb-3">
                                    <span className="text-red-800 font-medium">Failed</span>
                                    <span className="text-2xl font-bold text-red-600">{result.failedCount}</span>
                                </div>
                                {result.errors && result.errors.length > 0 && (
                                    <div className="mt-3 space-y-2">
                                        <p className="text-sm font-medium text-red-800">Errors:</p>
                                        {result.errors.map((error: any, index: number) => (
                                            <div key={index} className="text-sm text-red-700 bg-red-100 p-2 rounded">
                                                Row {error.row}: {error.message}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="flex gap-4">
                            <button
                                onClick={() => window.location.href = '/dashboard/applications'}
                                className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700"
                            >
                                View Applications
                            </button>
                            <button
                                onClick={() => setResult(null)}
                                className="px-6 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50"
                            >
                                Import More
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
