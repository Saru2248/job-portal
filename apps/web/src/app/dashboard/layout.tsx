'use client'

import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import Link from 'next/link'

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const router = useRouter()
    const pathname = usePathname()
    const { user, logout, fetchProfile } = useAuthStore()

    useEffect(() => {
        const token = localStorage.getItem('token')
        if (!token) {
            router.push('/auth/login')
        } else {
            fetchProfile()
        }
    }, [router, fetchProfile])

    const handleLogout = () => {
        logout()
        router.push('/auth/login')
    }

    const navLinks = [
        { href: '/dashboard', label: 'Pipeline', icon: '📊' },
        { href: '/dashboard/applications', label: 'Applications', icon: '📝' },
        { href: '/dashboard/tasks', label: 'Tasks', icon: '✓' },
        { href: '/dashboard/contacts', label: 'Contacts', icon: '👥' },
        { href: '/dashboard/documents', label: 'Documents', icon: '📁' },
        { href: '/dashboard/strategy', label: 'Strategy', icon: '🎯' },
        { href: '/dashboard/import', label: 'Import', icon: '📥' },
        { href: '/dashboard/analytics', label: 'Analytics', icon: '📈' },
    ]

    const isActive = (href: string) => {
        if (href === '/dashboard') {
            return pathname === '/dashboard'
        }
        return pathname?.startsWith(href)
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center space-x-8">
                            <Link href="/dashboard" className="text-2xl font-bold text-primary-600">
                                Job Tracker
                            </Link>
                            <div className="hidden lg:flex space-x-1">
                                {navLinks.map(link => (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        className={`px-3 py-2 rounded-md text-sm font-medium transition ${isActive(link.href)
                                            ? 'bg-primary-100 text-primary-700'
                                            : 'text-gray-700 hover:text-primary-600 hover:bg-gray-100'
                                            }`}
                                    >
                                        <span className="mr-1">{link.icon}</span>
                                        {link.label}
                                    </Link>
                                ))}
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            <span className="text-sm text-gray-700 hidden sm:block">{user?.name}</span>
                            <button
                                onClick={handleLogout}
                                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Mobile Navigation */}
            <div className="lg:hidden bg-white border-b px-4 py-2 overflow-x-auto">
                <div className="flex space-x-2">
                    {navLinks.map(link => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition ${isActive(link.href)
                                ? 'bg-primary-100 text-primary-700'
                                : 'text-gray-700 hover:text-primary-600 hover:bg-gray-100'
                                }`}
                        >
                            <span className="mr-1">{link.icon}</span>
                            {link.label}
                        </Link>
                    ))}
                </div>
            </div>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {children}
            </main>
        </div>
    )
}
