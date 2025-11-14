'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams, useSearchParams } from 'next/navigation'
import Navbar from '@/components/ui/Navbar'
import { FaCheckCircle, FaTimesCircle, FaAward, FaExclamationTriangle } from 'react-icons/fa'

interface ExamResult {
  id: string
  score: number
  isPassed: boolean
  violationCount: number
  startTime: string
  endTime: string
  exam: {
    title: string
    passingScore: number
  }
}

export default function ExamResultPage() {
  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const sessionId = searchParams.get('sessionId')

  const [result, setResult] = useState<ExamResult | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!sessionId) {
      router.push('/student/dashboard')
      return
    }

    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/auth/login')
      return
    }

    fetchResult(token, sessionId)
  }, [sessionId, router])

  const fetchResult = async (token: string, sessionId: string) => {
    try {
      const response = await fetch(`/api/exam-sessions/${sessionId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!response.ok) {
        throw new Error('Failed to fetch result')
      }

      const data = await response.json()
      setResult(data.session)
    } catch (err) {
      setError('Không thể tải kết quả bài thi')
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            <p className="mt-4 text-gray-600">Đang tải kết quả...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error || !result) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center py-20">
          <div className="card max-w-md text-center">
            <FaExclamationTriangle className="text-5xl text-red-500 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">{error || 'Không thể tải kết quả'}</p>
            <button onClick={() => router.push('/student/dashboard')} className="btn-primary">
              Quay lại Dashboard
            </button>
          </div>
        </div>
      </div>
    )
  }

  const scoreColor = result.isPassed ? 'text-green-600' : 'text-red-600'
  const Icon = result.isPassed ? FaCheckCircle : FaTimesCircle

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="card text-center">
          <Icon className={`text-7xl ${scoreColor} mx-auto mb-6`} />

          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {result.isPassed ? 'Chúc mừng! Bạn đã đậu' : 'Rất tiếc! Bạn chưa đậu'}
          </h1>

          <p className="text-xl text-gray-600 mb-8">{result.exam.title}</p>

          {/* Score Display */}
          <div className="bg-gray-50 rounded-lg p-8 mb-8">
            <div className="text-6xl font-bold mb-2" style={{ color: result.isPassed ? '#10b981' : '#ef4444' }}>
              {result.score?.toFixed(1)}%
            </div>
            <p className="text-gray-600">
              Điểm đạt: {result.exam.passingScore}%
            </p>
          </div>

          {/* Violations */}
          {result.violationCount > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
              <div className="flex items-center justify-center text-red-700">
                <FaExclamationTriangle className="mr-2" />
                <span className="font-medium">
                  Phát hiện {result.violationCount} vi phạm trong quá trình thi
                </span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-center space-x-4">
            <button onClick={() => router.push('/student/dashboard')} className="btn-secondary">
              Quay lại Dashboard
            </button>
            {result.isPassed && (
              <button
                onClick={() => router.push(`/student/certificates/${sessionId}`)}
                className="btn-primary flex items-center space-x-2"
              >
                <FaAward />
                <span>Xem chứng nhận</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
