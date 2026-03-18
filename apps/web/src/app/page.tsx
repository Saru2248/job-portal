'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function Home() {
  const router = useRouter()
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      router.push('/dashboard')
    } else {
      setIsChecking(false)
    }
  }, [router])

  if (isChecking) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="text-3xl">💼</div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                JobTracker Pro
              </h1>
            </div>
            <div className="flex gap-4">
              <Link
                href="/auth/login"
                className="px-6 py-2 text-blue-600 font-semibold hover:bg-blue-50 rounded-lg transition"
              >
                Login
              </Link>
              <Link
                href="/auth/register"
                className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition shadow-md"
              >
                Sign Up Free
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
              Track Your Job Applications Like a Pro
            </h2>
            <p className="text-xl text-gray-600 mb-8">
              Organize, manage, and never miss an opportunity. The complete job search companion trusted by thousands of job seekers.
            </p>
            <div className="flex gap-4">
              <Link
                href="/auth/register"
                className="px-8 py-4 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition shadow-lg text-lg"
              >
                Get Started Free →
              </Link>
              <Link
                href="/auth/login"
                className="px-8 py-4 border-2 border-blue-600 text-blue-600 font-bold rounded-lg hover:bg-blue-50 transition text-lg"
              >
                Login
              </Link>
            </div>
            <p className="text-sm text-gray-500 mt-4">✓ No credit card required • ✓ Free forever</p>
          </div>
          <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-100">
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="text-3xl">✓</div>
                <div>
                  <div className="font-semibold text-gray-900">Google - Software Engineer</div>
                  <div className="text-sm text-gray-600">Interview Scheduled</div>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="text-3xl">📝</div>
                <div>
                  <div className="font-semibold text-gray-900">Microsoft - Full Stack Dev</div>
                  <div className="text-sm text-gray-600">Application Submitted</div>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-purple-50 rounded-lg border border-purple-200">
                <div className="text-3xl">⭐</div>
                <div>
                  <div className="font-semibold text-gray-900">Amazon - Backend Engineer</div>
                  <div className="text-sm text-gray-600">Saved for Later</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-bold text-gray-900 mb-4">Everything You Need to Land Your Dream Job</h3>
            <p className="text-xl text-gray-600">Powerful features inspired by Naukri.com and Internshala</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 rounded-xl border border-gray-200 hover:shadow-lg transition">
              <div className="text-4xl mb-4">📊</div>
              <h4 className="text-xl font-bold mb-3">Visual Pipeline</h4>
              <p className="text-gray-600">Drag-and-drop interface to track applications through 10 stages from saved to accepted.</p>
            </div>
            <div className="p-6 rounded-xl border border-gray-200 hover:shadow-lg transition">
              <div className="text-4xl mb-4">🔔</div>
              <h4 className="text-xl font-bold mb-3">Smart Reminders</h4>
              <p className="text-gray-600">Never miss a deadline. Set reminders for follow-ups, interviews, and important dates.</p>
            </div>
            <div className="p-6 rounded-xl border border-gray-200 hover:shadow-lg transition">
              <div className="text-4xl mb-4">📈</div>
              <h4 className="text-xl font-bold mb-3">Analytics Dashboard</h4>
              <p className="text-gray-600">Track your progress with beautiful charts and insights into your job search.</p>
            </div>
            <div className="p-6 rounded-xl border border-gray-200 hover:shadow-lg transition">
              <div className="text-4xl mb-4">👥</div>
              <h4 className="text-xl font-bold mb-3">Contact Management</h4>
              <p className="text-gray-600">Store recruiter details, hiring managers, and networking contacts in one place.</p>
            </div>
            <div className="p-6 rounded-xl border border-gray-200 hover:shadow-lg transition">
              <div className="text-4xl mb-4">📁</div>
              <h4 className="text-xl font-bold mb-3">Document Storage</h4>
              <p className="text-gray-600">Upload and organize resumes, cover letters, and portfolios for each application.</p>
            </div>
            <div className="p-6 rounded-xl border border-gray-200 hover:shadow-lg transition">
              <div className="text-4xl mb-4">📥</div>
              <h4 className="text-xl font-bold mb-3">Bulk Import</h4>
              <p className="text-gray-600">Import existing applications from CSV files. Migrate from spreadsheets instantly.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-5xl font-bold mb-2">10+</div>
              <div className="text-blue-100">Application Stages</div>
            </div>
            <div>
              <div className="text-5xl font-bold mb-2">100%</div>
              <div className="text-blue-100">Free Forever</div>
            </div>
            <div>
              <div className="text-5xl font-bold mb-2">∞</div>
              <div className="text-blue-100">Unlimited Applications</div>
            </div>
            <div>
              <div className="text-5xl font-bold mb-2">24/7</div>
              <div className="text-blue-100">Access Anywhere</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-bold text-gray-900 mb-4">How It Works</h3>
            <p className="text-xl text-gray-600">Get started in 3 simple steps</p>
          </div>
          <div className="grid md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">1</div>
              <h4 className="text-xl font-bold mb-3">Sign Up Free</h4>
              <p className="text-gray-600">Create your account in seconds. No credit card required.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">2</div>
              <h4 className="text-xl font-bold mb-3">Add Applications</h4>
              <p className="text-gray-600">Add jobs manually or import from CSV. Track every detail.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">3</div>
              <h4 className="text-xl font-bold mb-3">Land Your Dream Job</h4>
              <p className="text-gray-600">Stay organized, follow up on time, and get hired faster.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-4xl font-bold text-gray-900 mb-6">Ready to Organize Your Job Search?</h3>
          <p className="text-xl text-gray-600 mb-8">Join thousands of job seekers who are landing their dream jobs faster.</p>
          <Link
            href="/auth/register"
            className="inline-block px-12 py-5 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition shadow-lg text-xl"
          >
            Start Tracking Jobs for Free →
          </Link>
          <p className="text-sm text-gray-500 mt-4">Already have an account? <Link href="/auth/login" className="text-blue-600 font-semibold">Login here</Link></p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="text-2xl">💼</div>
                <h5 className="text-xl font-bold">JobTracker Pro</h5>
              </div>
              <p className="text-gray-400">Your complete job search companion.</p>
            </div>
            <div>
              <h6 className="font-bold mb-4">Product</h6>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/auth/register" className="hover:text-white">Features</Link></li>
                <li><Link href="/auth/register" className="hover:text-white">Pricing</Link></li>
                <li><Link href="/auth/register" className="hover:text-white">FAQ</Link></li>
              </ul>
            </div>
            <div>
              <h6 className="font-bold mb-4">Company</h6>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/auth/register" className="hover:text-white">About</Link></li>
                <li><Link href="/auth/register" className="hover:text-white">Blog</Link></li>
                <li><Link href="/auth/register" className="hover:text-white">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h6 className="font-bold mb-4">Legal</h6>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/auth/register" className="hover:text-white">Privacy</Link></li>
                <li><Link href="/auth/register" className="hover:text-white">Terms</Link></li>
                <li><Link href="/auth/register" className="hover:text-white">Security</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>© 2026 JobTracker Pro. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
