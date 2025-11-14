'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/ui/Navbar'
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaToggleOn,
  FaToggleOff,
  FaUsers,
  FaClipboardList,
  FaDollarSign,
  FaChartLine,
} from 'react-icons/fa'
import { formatCurrency } from '@/lib/utils'

interface Exam {
  id: string
  title: string
  duration: number
  passingScore: number
  price: number
  isActive: boolean
  _count: {
    questions: number
    examSessions: number
  }
}

export default function AdminDashboard() {
  const router = useRouter()
  const [exams, setExams] = useState<Exam[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('token')
    const user = localStorage.getItem('user')

    if (!token || !user) {
      router.push('/auth/login')
      return
    }

    const userData = JSON.parse(user)
    if (userData.role !== 'ADMIN') {
      router.push('/student/dashboard')
      return
    }

    fetchExams(token)
  }, [router])

  const fetchExams = async (token: string) => {
    try {
      const response = await fetch('/api/admin/exams', {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!response.ok) {
        throw new Error('Failed to fetch exams')
      }

      const data = await response.json()
      setExams(data.exams)
    } catch (err) {
      setError('Không thể tải danh sách bài thi')
    } finally {
      setIsLoading(false)
    }
  }

  const handleToggleActive = async (examId: string, isActive: boolean) => {
    const token = localStorage.getItem('token')
    if (!token) return

    try {
      const response = await fetch(`/api/admin/exams/${examId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isActive: !isActive }),
      })

      if (!response.ok) {
        throw new Error('Failed to update exam')
      }

      // Refresh exams
      fetchExams(token)
    } catch (err) {
      alert('Không thể cập nhật bài thi')
    }
  }

  const handleDeleteExam = async (examId: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa bài thi này?')) return

    const token = localStorage.getItem('token')
    if (!token) return

    try {
      const response = await fetch(`/api/admin/exams/${examId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!response.ok) {
        throw new Error('Failed to delete exam')
      }

      // Refresh exams
      fetchExams(token)
    } catch (err) {
      alert('Không thể xóa bài thi')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Admin Dashboard
            </h1>
            <p className="text-gray-600">Quản lý bài thi và học viên</p>
          </div>
          <Link href="/admin/exams/create" className="btn-primary flex items-center space-x-2">
            <FaPlus />
            <span>Tạo bài thi mới</span>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">Tổng bài thi</p>
                <p className="text-3xl font-bold text-gray-900">{exams.length}</p>
              </div>
              <FaClipboardList className="text-4xl text-primary-600" />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">Bài thi đang hoạt động</p>
                <p className="text-3xl font-bold text-green-600">
                  {exams.filter((e) => e.isActive).length}
                </p>
              </div>
              <FaToggleOn className="text-4xl text-green-600" />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">Lượt thi</p>
                <p className="text-3xl font-bold text-blue-600">
                  {exams.reduce((sum, e) => sum + e._count.examSessions, 0)}
                </p>
              </div>
              <FaUsers className="text-4xl text-blue-600" />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">Doanh thu ước tính</p>
                <p className="text-2xl font-bold text-primary-600">
                  {formatCurrency(
                    exams.reduce((sum, e) => sum + e.price * e._count.examSessions, 0)
                  )}
                </p>
              </div>
              <FaDollarSign className="text-4xl text-primary-600" />
            </div>
          </div>
        </div>

        {/* Exams Table */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Danh sách bài thi</h2>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
              <p className="mt-4 text-gray-600">Đang tải...</p>
            </div>
          ) : exams.length === 0 ? (
            <div className="text-center py-12">
              <FaClipboardList className="text-6xl text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">Chưa có bài thi nào</p>
              <Link href="/admin/exams/create" className="btn-primary">
                Tạo bài thi đầu tiên
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Tên bài thi</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-700">Số câu</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-700">Thời gian</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-700">Giá</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-700">Lượt thi</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-700">Trạng thái</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-700">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {exams.map((exam) => (
                    <tr key={exam.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <p className="font-medium text-gray-900">{exam.title}</p>
                      </td>
                      <td className="text-center py-4 px-4 text-gray-700">
                        {exam._count.questions}
                      </td>
                      <td className="text-center py-4 px-4 text-gray-700">
                        {exam.duration} phút
                      </td>
                      <td className="text-center py-4 px-4 text-gray-700">
                        {formatCurrency(exam.price)}
                      </td>
                      <td className="text-center py-4 px-4 text-gray-700">
                        {exam._count.examSessions}
                      </td>
                      <td className="text-center py-4 px-4">
                        <button
                          onClick={() => handleToggleActive(exam.id, exam.isActive)}
                          className="flex items-center justify-center mx-auto"
                        >
                          {exam.isActive ? (
                            <span className="flex items-center text-green-600">
                              <FaToggleOn className="text-2xl mr-1" />
                              Hoạt động
                            </span>
                          ) : (
                            <span className="flex items-center text-gray-400">
                              <FaToggleOff className="text-2xl mr-1" />
                              Tạm dừng
                            </span>
                          )}
                        </button>
                      </td>
                      <td className="text-center py-4 px-4">
                        <div className="flex items-center justify-center space-x-2">
                          <Link
                            href={`/admin/exams/${exam.id}/edit`}
                            className="text-blue-600 hover:text-blue-700 p-2"
                          >
                            <FaEdit className="text-lg" />
                          </Link>
                          <button
                            onClick={() => handleDeleteExam(exam.id)}
                            className="text-red-600 hover:text-red-700 p-2"
                          >
                            <FaTrash className="text-lg" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
