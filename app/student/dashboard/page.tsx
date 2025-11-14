'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/ui/Navbar'
import { FaClipboardList, FaClock, FaAward, FaDollarSign, FaPlay } from 'react-icons/fa'
import { formatDuration, formatCurrency } from '@/lib/utils'

interface Exam {
  id: string
  title: string
  description: string | null
  duration: number
  passingScore: number
  price: number
  _count: {
    questions: number
  }
}

export default function StudentDashboard() {
  const router = useRouter()
  const [exams, setExams] = useState<Exam[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/auth/login')
      return
    }

    fetchExams(token)
  }, [router])

  const fetchExams = async (token: string) => {
    try {
      const response = await fetch('/api/exams', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/auth/login')
          return
        }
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

  const handleStartExam = (examId: string) => {
    router.push(`/exam/${examId}`)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Chào mừng đến với Testing Center
          </h1>
          <p className="text-gray-600">Chọn bài thi để bắt đầu làm bài</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Exams Grid */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            <p className="mt-4 text-gray-600">Đang tải...</p>
          </div>
        ) : exams.length === 0 ? (
          <div className="text-center py-12">
            <FaClipboardList className="text-6xl text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Chưa có bài thi nào</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exams.map((exam) => (
              <div key={exam.id} className="card hover:shadow-xl transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-900 flex-1">
                    {exam.title}
                  </h3>
                  {exam.price > 0 && (
                    <span className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm font-medium">
                      {formatCurrency(exam.price)}
                    </span>
                  )}
                </div>

                {exam.description && (
                  <p className="text-gray-600 mb-4 line-clamp-2">
                    {exam.description}
                  </p>
                )}

                <div className="space-y-2 mb-6">
                  <div className="flex items-center text-gray-700">
                    <FaClipboardList className="mr-2 text-primary-600" />
                    <span>{exam._count.questions} câu hỏi</span>
                  </div>
                  <div className="flex items-center text-gray-700">
                    <FaClock className="mr-2 text-primary-600" />
                    <span>{formatDuration(exam.duration)}</span>
                  </div>
                  <div className="flex items-center text-gray-700">
                    <FaAward className="mr-2 text-primary-600" />
                    <span>Điểm đạt: {exam.passingScore}%</span>
                  </div>
                </div>

                <button
                  onClick={() => handleStartExam(exam.id)}
                  className="w-full btn-primary flex items-center justify-center space-x-2"
                >
                  <FaPlay />
                  <span>Bắt đầu làm bài</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
