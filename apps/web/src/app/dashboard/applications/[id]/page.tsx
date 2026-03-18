'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import api from '@/lib/api'
import toast from 'react-hot-toast'

const STAGES = [
    'SAVED', 'APPLIED', 'OA', 'SCREEN', 'TECH', 'HM', 'OFFER', 'ACCEPTED', 'REJECT', 'WITHDRAWN'
]

const DOCUMENT_TYPES = ['RESUME', 'COVER_LETTER', 'PORTFOLIO', 'OTHER']

export default function ApplicationDetailPage() {
    const router = useRouter()
    const params = useParams()
    const id = params.id as string

    const [application, setApplication] = useState<any>(null)
    const [notes, setNotes] = useState<any[]>([])
    const [documents, setDocuments] = useState<any[]>([])
    const [tasks, setTasks] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState('details')

    // Note form
    const [newNote, setNewNote] = useState('')
    const [addingNote, setAddingNote] = useState(false)

    // Task form
    const [newTask, setNewTask] = useState({ title: '', dueDate: '', description: '' })
    const [addingTask, setAddingTask] = useState(false)

    // Document upload
    const [uploadingDoc, setUploadingDoc] = useState(false)
    const [docType, setDocType] = useState('RESUME')

    useEffect(() => {
        if (id) {
            fetchApplication()
            fetchNotes()
            fetchDocuments()
            fetchTasks()
        }
    }, [id])

    const fetchApplication = async () => {
        try {
            const response = await api.get(`/applications/${id}`)
            setApplication(response.data)
        } catch (error) {
            toast.error('Failed to fetch application')
            router.push('/dashboard/applications')
        } finally {
            setLoading(false)
        }
    }

    const fetchNotes = async () => {
        try {
            const response = await api.get(`/notes?applicationId=${id}`)
            setNotes(response.data)
        } catch (error) {
            console.error('Failed to fetch notes:', error)
        }
    }

    const fetchDocuments = async () => {
        try {
            const response = await api.get(`/documents?applicationId=${id}`)
            setDocuments(response.data)
        } catch (error) {
            console.error('Failed to fetch documents:', error)
        }
    }

    const fetchTasks = async () => {
        try {
            const response = await api.get(`/tasks?applicationId=${id}`)
            setTasks(response.data)
        } catch (error) {
            console.error('Failed to fetch tasks:', error)
        }
    }

    const updateStage = async (newStage: string) => {
        try {
            await api.patch(`/applications/${id}/stage`, { stage: newStage })
            toast.success('Stage updated')
            fetchApplication()
        } catch (error) {
            toast.error('Failed to update stage')
        }
    }

    const addNote = async () => {
        if (!newNote.trim()) return
        setAddingNote(true)
        try {
            await api.post('/notes', {
                applicationId: id,
                content: newNote
            })
            toast.success('Note added')
            setNewNote('')
            fetchNotes()
        } catch (error) {
            toast.error('Failed to add note')
        } finally {
            setAddingNote(false)
        }
    }

    const deleteNote = async (noteId: string) => {
        if (!confirm('Delete this note?')) return
        try {
            await api.delete(`/notes/${noteId}`)
            toast.success('Note deleted')
            fetchNotes()
        } catch (error) {
            toast.error('Failed to delete note')
        }
    }

    const addTask = async () => {
        if (!newTask.title.trim()) return
        setAddingTask(true)
        try {
            await api.post('/tasks', {
                applicationId: id,
                title: newTask.title,
                description: newTask.description,
                dueDate: newTask.dueDate || undefined
            })
            toast.success('Task created')
            setNewTask({ title: '', dueDate: '', description: '' })
            fetchTasks()
        } catch (error) {
            toast.error('Failed to create task')
        } finally {
            setAddingTask(false)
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

    const uploadDocument = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setUploadingDoc(true)
        try {
            const formData = new FormData()
            formData.append('file', file)

            await api.post(`/documents/upload?applicationId=${id}&type=${docType}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            toast.success('Document uploaded')
            fetchDocuments()
        } catch (error) {
            toast.error('Failed to upload document')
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

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        )
    }

    if (!application) return null

    return (
        <div>
            <div className="mb-6">
                <button
                    onClick={() => router.back()}
                    className="text-primary-600 hover:text-primary-700 mb-4"
                >
                    ← Back
                </button>
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">{application.companyName}</h1>
                        <p className="text-xl text-gray-600 mt-1">{application.position}</p>
                        {application.location && (
                            <p className="text-gray-500 mt-1">📍 {application.location}</p>
                        )}
                    </div>
                    <div className="flex gap-2">
                        <select
                            value={application.stage}
                            onChange={(e) => updateStage(e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                        >
                            {STAGES.map(stage => (
                                <option key={stage} value={stage}>{stage}</option>
                            ))}
                        </select>
                        <button
                            onClick={() => router.push(`/dashboard/applications/${id}/edit`)}
                            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                        >
                            Edit
                        </button>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-6">
                <nav className="-mb-px flex space-x-8">
                    {['details', 'notes', 'tasks', 'documents'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${activeTab === tab
                                    ? 'border-primary-500 text-primary-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Details Tab */}
            {activeTab === 'details' && (
                <div className="bg-white rounded-lg shadow p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium text-gray-500">Salary</label>
                            <p className="text-lg text-gray-900">
                                {application.salary ? `$${application.salary.toLocaleString()}` : 'N/A'}
                            </p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500">Applied Date</label>
                            <p className="text-lg text-gray-900">
                                {application.appliedDate ? new Date(application.appliedDate).toLocaleDateString() : 'N/A'}
                            </p>
                        </div>
                    </div>
                    {application.jobUrl && (
                        <div>
                            <label className="text-sm font-medium text-gray-500">Job URL</label>
                            <a
                                href={application.jobUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary-600 hover:underline block mt-1"
                            >
                                {application.jobUrl}
                            </a>
                        </div>
                    )}
                    {application.jobDescription && (
                        <div>
                            <label className="text-sm font-medium text-gray-500">Job Description</label>
                            <p className="text-gray-900 mt-1 whitespace-pre-wrap">{application.jobDescription}</p>
                        </div>
                    )}
                </div>
            )}

            {/* Notes Tab */}
            {activeTab === 'notes' && (
                <div className="space-y-4">
                    <div className="bg-white rounded-lg shadow p-6">
                        <h3 className="font-semibold text-lg mb-4">Add Note</h3>
                        <textarea
                            value={newNote}
                            onChange={(e) => setNewNote(e.target.value)}
                            rows={4}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 mb-4"
                            placeholder="Write a note..."
                        />
                        <button
                            onClick={addNote}
                            disabled={addingNote || !newNote.trim()}
                            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                        >
                            {addingNote ? 'Adding...' : 'Add Note'}
                        </button>
                    </div>

                    <div className="space-y-3">
                        {notes.map(note => (
                            <div key={note.id} className="bg-white rounded-lg shadow p-4">
                                <div className="flex justify-between items-start">
                                    <p className="text-gray-900 flex-1">{note.content}</p>
                                    <button
                                        onClick={() => deleteNote(note.id)}
                                        className="text-red-600 hover:text-red-800 ml-4"
                                    >
                                        Delete
                                    </button>
                                </div>
                                <p className="text-xs text-gray-500 mt-2">
                                    {new Date(note.createdAt).toLocaleString()}
                                </p>
                            </div>
                        ))}
                        {notes.length === 0 && (
                            <p className="text-center text-gray-500 py-8">No notes yet</p>
                        )}
                    </div>
                </div>
            )}

            {/* Tasks Tab */}
            {activeTab === 'tasks' && (
                <div className="space-y-4">
                    <div className="bg-white rounded-lg shadow p-6">
                        <h3 className="font-semibold text-lg mb-4">Create Task</h3>
                        <div className="space-y-4">
                            <input
                                type="text"
                                value={newTask.title}
                                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                placeholder="Task title"
                            />
                            <input
                                type="date"
                                value={newTask.dueDate}
                                onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                            />
                            <textarea
                                value={newTask.description}
                                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                                rows={3}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                placeholder="Description (optional)"
                            />
                            <button
                                onClick={addTask}
                                disabled={addingTask || !newTask.title.trim()}
                                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                            >
                                {addingTask ? 'Creating...' : 'Create Task'}
                            </button>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {tasks.map(task => (
                            <div key={task.id} className="bg-white rounded-lg shadow p-4">
                                <div className="flex items-start gap-3">
                                    <input
                                        type="checkbox"
                                        checked={task.status === 'COMPLETED'}
                                        onChange={() => toggleTaskStatus(task.id, task.status)}
                                        className="mt-1 h-5 w-5 text-primary-600 rounded"
                                    />
                                    <div className="flex-1">
                                        <h4 className={`font-medium ${task.status === 'COMPLETED' ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                                            {task.title}
                                        </h4>
                                        {task.description && (
                                            <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                                        )}
                                        {task.dueDate && (
                                            <p className="text-xs text-gray-500 mt-1">
                                                Due: {new Date(task.dueDate).toLocaleDateString()}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {tasks.length === 0 && (
                            <p className="text-center text-gray-500 py-8">No tasks yet</p>
                        )}
                    </div>
                </div>
            )}

            {/* Documents Tab */}
            {activeTab === 'documents' && (
                <div className="space-y-4">
                    <div className="bg-white rounded-lg shadow p-6">
                        <h3 className="font-semibold text-lg mb-4">Upload Document</h3>
                        <div className="flex gap-4 items-end">
                            <div className="flex-1">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Document Type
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
                            <div className="flex-1">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    File
                                </label>
                                <input
                                    type="file"
                                    onChange={uploadDocument}
                                    disabled={uploadingDoc}
                                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                />
                            </div>
                        </div>
                        {uploadingDoc && <p className="text-sm text-gray-600 mt-2">Uploading...</p>}
                    </div>

                    <div className="space-y-3">
                        {documents.map(doc => (
                            <div key={doc.id} className="bg-white rounded-lg shadow p-4 flex justify-between items-center">
                                <div>
                                    <h4 className="font-medium text-gray-900">{doc.fileName}</h4>
                                    <p className="text-sm text-gray-600">
                                        {doc.type.replace('_', ' ')} • {(doc.fileSize / 1024).toFixed(2)} KB
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {new Date(doc.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => downloadDocument(doc.id)}
                                        className="px-3 py-1 text-primary-600 hover:bg-primary-50 rounded"
                                    >
                                        Download
                                    </button>
                                    <button
                                        onClick={() => deleteDocument(doc.id)}
                                        className="px-3 py-1 text-red-600 hover:bg-red-50 rounded"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                        {documents.length === 0 && (
                            <p className="text-center text-gray-500 py-8">No documents yet</p>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
