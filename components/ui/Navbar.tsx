'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { FaClipboardList, FaUser, FaSignOutAlt, FaHome, FaTachometerAlt } from 'react-icons/fa'

export default function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) {
      setUser(JSON.parse(userData))
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/auth/login')
  }

  const dashboardPath = user?.role === 'ADMIN' ? '/admin/dashboard' : '/student/dashboard'

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href={dashboardPath} className="flex items-center space-x-2">
            <FaClipboardList className="text-primary-600 text-2xl" />
            <span className="text-xl font-bold text-primary-600">Testing Center</span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center space-x-6">
            <Link
              href={dashboardPath}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                pathname === dashboardPath
                  ? 'bg-primary-50 text-primary-600'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <FaTachometerAlt />
              <span>Dashboard</span>
            </Link>

            {user && (
              <div className="flex items-center space-x-4 border-l border-gray-300 pl-4">
                <div className="flex items-center space-x-2">
                  <FaUser className="text-gray-600" />
                  <span className="text-gray-700 font-medium">{user.fullName}</span>
                  {user.role === 'ADMIN' && (
                    <span className="bg-primary-100 text-primary-700 px-2 py-1 rounded text-xs font-medium">
                      Admin
                    </span>
                  )}
                </div>

                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 text-gray-700 hover:text-primary-600 transition-colors"
                >
                  <FaSignOutAlt />
                  <span>Đăng xuất</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
