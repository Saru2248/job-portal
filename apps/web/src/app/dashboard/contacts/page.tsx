'use client'

import { useEffect, useState } from 'react'
import api from '@/lib/api'
import toast from 'react-hot-toast'

export default function ContactsPage() {
    const [contacts, setContacts] = useState<any[]>([])
    const [applications, setApplications] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [editingContact, setEditingContact] = useState<any>(null)

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        role: '',
        notes: '',
        applicationId: ''
    })

    useEffect(() => {
        fetchContacts()
        fetchApplications()
    }, [])

    const fetchContacts = async () => {
        try {
            const response = await api.get('/contacts')
            setContacts(response.data)
        } catch (error) {
            toast.error('Failed to fetch contacts')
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

    const resetForm = () => {
        setFormData({
            name: '',
            email: '',
            phone: '',
            role: '',
            notes: '',
            applicationId: ''
        })
        setEditingContact(null)
        setShowForm(false)
    }

    const handleEdit = (contact: any) => {
        setFormData({
            name: contact.name,
            email: contact.email || '',
            phone: contact.phone || '',
            role: contact.role || '',
            notes: contact.notes || '',
            applicationId: contact.applicationId || ''
        })
        setEditingContact(contact)
        setShowForm(true)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const payload = {
                ...formData,
                email: formData.email || undefined,
                phone: formData.phone || undefined,
                role: formData.role || undefined,
                notes: formData.notes || undefined,
                applicationId: formData.applicationId || undefined
            }

            if (editingContact) {
                await api.patch(`/contacts/${editingContact.id}`, payload)
                toast.success('Contact updated')
            } else {
                await api.post('/contacts', payload)
                toast.success('Contact created')
            }

            resetForm()
            fetchContacts()
        } catch (error) {
            toast.error(`Failed to ${editingContact ? 'update' : 'create'} contact`)
        }
    }

    const deleteContact = async (id: string) => {
        if (!confirm('Delete this contact?')) return
        try {
            await api.delete(`/contacts/${id}`)
            toast.success('Contact deleted')
            fetchContacts()
        } catch (error) {
            toast.error('Failed to delete contact')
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
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Contacts</h1>
                    <p className="text-gray-600 mt-1">{contacts.length} contacts</p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
                >
                    + New Contact
                </button>
            </div>

            {/* Contact Form */}
            {showForm && (
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                    <h2 className="text-xl font-semibold mb-4">
                        {editingContact ? 'Edit Contact' : 'New Contact'}
                    </h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Name *
                                </label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                    placeholder="John Doe"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                    placeholder="john@company.com"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Phone
                                </label>
                                <input
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                    placeholder="+1 234 567 8900"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Role
                                </label>
                                <input
                                    type="text"
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                    placeholder="Recruiter, Hiring Manager, etc."
                                />
                            </div>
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

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Notes
                            </label>
                            <textarea
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                rows={3}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                placeholder="Additional information..."
                            />
                        </div>

                        <div className="flex gap-4">
                            <button
                                type="submit"
                                className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                            >
                                {editingContact ? 'Update' : 'Create'} Contact
                            </button>
                            <button
                                type="button"
                                onClick={resetForm}
                                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Contacts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {contacts.map(contact => (
                    <div key={contact.id} className="bg-white rounded-lg shadow p-6 hover:shadow-md transition">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="font-semibold text-lg text-gray-900">{contact.name}</h3>
                                {contact.role && (
                                    <p className="text-sm text-gray-600">{contact.role}</p>
                                )}
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleEdit(contact)}
                                    className="text-primary-600 hover:text-primary-800 text-sm"
                                >
                                    Edit
                                </button>
                                <button
                                    onClick={() => deleteContact(contact.id)}
                                    className="text-red-600 hover:text-red-800 text-sm"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2 text-sm">
                            {contact.email && (
                                <div className="flex items-center gap-2 text-gray-600">
                                    <span>📧</span>
                                    <a href={`mailto:${contact.email}`} className="hover:text-primary-600">
                                        {contact.email}
                                    </a>
                                </div>
                            )}
                            {contact.phone && (
                                <div className="flex items-center gap-2 text-gray-600">
                                    <span>📱</span>
                                    <a href={`tel:${contact.phone}`} className="hover:text-primary-600">
                                        {contact.phone}
                                    </a>
                                </div>
                            )}
                            {contact.application && (
                                <div className="flex items-center gap-2 text-gray-600">
                                    <span>🏢</span>
                                    <span>{contact.application.companyName}</span>
                                </div>
                            )}
                        </div>

                        {contact.notes && (
                            <p className="mt-4 text-sm text-gray-600 border-t pt-3">
                                {contact.notes}
                            </p>
                        )}
                    </div>
                ))}
            </div>

            {contacts.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                    No contacts yet. Create your first one!
                </div>
            )}
        </div>
    )
}
