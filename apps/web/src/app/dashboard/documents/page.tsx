'use client'

import { useEffect, useState } from 'react'
import api from '@/lib/api'
import toast from 'react-hot-toast'

const DOCUMENT_TYPES = ['RESUME', 'COVER_LETTER', 'PORTFOLIO', 'OTHER']

export default function DocumentsPage() {
    const [documents, setDocuments] = useState<any[]>([])
    const [applications, setApplications] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [uploadingDoc, setUploadingDoc] = useState(false)
    const [filterApp, setFilterApp] = useState<string>('')
    const [filterType, setFilterType] = useState<string>('')

    // Upload form
    const [docType, setDocType] = useState('RESUME')
    const [selectedAppId, setSelectedAppId] = useState('')

    useEffect(() => {
        fetchDocuments()
        fetchApplications()
    }, [])

    const fetchDocuments = async () => {
        try {
            const response = await api.get('/documents')
            setDocuments(response.data)
        } catch (error) {
            toast.error('Failed to fetch documents')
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

    const uploadDocument = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        if (!selectedAppId) {
            toast.error('Please select an application')
            return
        }

        setUploadingDoc(true)
        try {
            const formData = new FormData()
            formData.append('file', file)

            await api.post(`/documents/upload?applicationId=${selectedAppId}&type=${docType}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            toast.success('Document uploaded')
            fetchDocuments()
            // Reset form
            setSelectedAppId('')
            setDocType('RESUME')
            e.target.value = ''
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to upload document')
        } finally {
            setUploadingDoc(false)
        }
    }

    const downloadDocument = async (docId: string) => {
        try {
            const response = await api.get(`/documents/${docId}/url`)
            window.open(response.data.url, '_blank')
        } catch (error) {
            toast.error('Failed to get download URL')
        }
    }

    const deleteDocument = async (docId: string) => {
        if (!confirm('Delete this document?')) return
        try {
            await api.delete(`/documents/${docId}`)
            toast.success('Document deleted')
            fetchDocuments()
        } catch (error) {
            toast.error('Failed to delete document')
        }
    }

    const filteredDocuments = documents.filter(doc => {
        if (filterApp && doc.applicationId !== filterApp) return false
        if (filterType && doc.type !== filterType) return false
        return true
    })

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
                    <h1 className="text-3xl font-bold text-gray-900">Documents</h1>
                    <p className="text-gray-600 mt-1">{documents.length} documents stored</p>
                </div>
            </div>

            {/* Upload Section */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h2 className="text-xl font-semibold mb-4">Upload Document</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Application *
                        </label>
                        <select
                            value={selectedAppId}
                            onChange={(e) => setSelectedAppId(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                        >
                            <option value="">Select application...</option>
                            {applications.map(app => (
                                <option key={app.id} value={app.id}>
                                    {app.companyName} - {app.position}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Document Type *
                        </label>
                        <select
                            value={docType}
                            onChange={(e) => setDocType(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                        >
                            {DOCUMENT_TYPES.map(type => (
                                <option key={type} value={type}>{type.replace('_', ' ')}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            File *
                        </label>
                        <input
                            type="file"
                            onChange={uploadDocument}
                            disabled={uploadingDoc}
                            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                        />
                    </div>
                </div>
                {uploadingDoc && (
                    <p className="text-sm text-gray-600 mt-3">Uploading...</p>
                )}
                <p className="text-xs text-gray-500 mt-3">
                    Accepted formats: PDF, DOC, DOCX, JPG, PNG • Max size: 10MB
                </p>
            </div>

            {/* Filters */}
            <div className="mb-6 flex gap-4">
                <select
                    value={filterApp}
                    onChange={(e) => setFilterApp(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                >
                    <option value="">All Applications</option>
                    {applications.map(app => (
                        <option key={app.id} value={app.id}>
                            {app.companyName} - {app.position}
                        </option>
                    ))}
                </select>

                <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                >
                    <option value="">All Types</option>
                    {DOCUMENT_TYPES.map(type => (
                        <option key={type} value={type}>{type.replace('_', ' ')}</option>
                    ))}
                </select>
            </div>

            {/* Documents Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredDocuments.map(doc => (
                    <div key={doc.id} className="bg-white rounded-lg shadow p-6 hover:shadow-md transition">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="text-4xl">
                                    {doc.mimeType.includes('pdf') ? '📄' :
                                        doc.mimeType.includes('image') ? '🖼️' :
                                            doc.mimeType.includes('word') ? '📝' : '📎'}
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-semibold text-gray-900 text-sm break-all">
                                        {doc.fileName}
                                    </h3>
                                    <p className="text-xs text-gray-500">
                                        {(doc.fileSize / 1024).toFixed(2)} KB
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2 text-sm mb-4">
                            <div className="flex items-center gap-2">
                                <span className="font-medium text-gray-700">Type:</span>
                                <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                                    {doc.type.replace('_', ' ')}
                                </span>
                            </div>
                            {doc.application && (
                                <div className="text-gray-600">
                                    <span className="font-medium">Application:</span>
                                    <p className="text-xs mt-1">{doc.application.companyName}</p>
                                </div>
                            )}
                            <div className="text-xs text-gray-500">
                                Uploaded: {new Date(doc.createdAt).toLocaleDateString()}
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={() => downloadDocument(doc.id)}
                                className="flex-1 px-3 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
                            >
                                Download
                            </button>
                            <button
                                onClick={() => deleteDocument(doc.id)}
                                className="px-3 py-2 text-sm text-red-600 border border-red-600 rounded-lg hover:bg-red-50 transition"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {filteredDocuments.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                    No documents found. Upload your first one!
                </div>
            )}
        </div>
    )
}
