'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { FaClock, FaExclamationTriangle, FaVideo, FaMicrophone } from 'react-icons/fa'

interface Question {
  id: string
  questionText: string
  questionType: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE'
  options: Array<{ id: string; text: string }>
  points: number
  order: number
}

interface Exam {
  id: string
  title: string
  description: string | null
  duration: number
  passingScore: number
  requireWebcam: boolean
  requireMicrophone: boolean
  questions: Question[]
}

export default function ExamPage() {
  const router = useRouter()
  const params = useParams()
  const examId = params.id as string

  const [exam, setExam] = useState<Exam | null>(null)
  const [sessionId, setSessionId] = useState<string>('')
  const [answers, setAnswers] = useState<Record<string, string[]>>({})
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [violations, setViolations] = useState(0)
  const [isRecording, setIsRecording] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const videoRef = useRef<HTMLVideoElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const recordedChunksRef = useRef<Blob[]>([])

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/auth/login')
      return
    }

    initializeExam(token)
  }, [examId, router])

  const initializeExam = async (token: string) => {
    try {
      // Fetch exam details
      const examResponse = await fetch(`/api/exams/${examId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!examResponse.ok) {
        throw new Error('Failed to fetch exam')
      }

      const examData = await examResponse.json()
      setExam(examData.exam)

      // Create exam session
      const sessionResponse = await fetch('/api/exam-sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ examId }),
      })

      if (!sessionResponse.ok) {
        throw new Error('Failed to create session')
      }

      const sessionData = await sessionResponse.json()
      setSessionId(sessionData.session.id)
      setTimeRemaining(examData.exam.duration * 60) // Convert to seconds

      // Request fullscreen
      await enterFullscreen()

      // Start media recording
      if (examData.exam.requireWebcam || examData.exam.requireMicrophone) {
        await startMediaRecording(examData.exam)
      }

      setIsLoading(false)
    } catch (err) {
      setError('Không thể khởi tạo bài thi')
      setIsLoading(false)
    }
  }

  const enterFullscreen = async () => {
    try {
      await document.documentElement.requestFullscreen()
    } catch (err) {
      console.error('Fullscreen error:', err)
    }
  }

  const startMediaRecording = async (examData: Exam) => {
    try {
      const constraints: MediaStreamConstraints = {
        video: examData.requireWebcam,
        audio: examData.requireMicrophone,
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)

      if (videoRef.current && examData.requireWebcam) {
        videoRef.current.srcObject = stream
      }

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9',
      })

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.start(1000) // Record in 1-second chunks
      mediaRecorderRef.current = mediaRecorder
      setIsRecording(true)
    } catch (err) {
      console.error('Media recording error:', err)
      reportViolation('FACE_NOT_DETECTED', 'Không thể truy cập webcam/microphone')
    }
  }

  const stopMediaRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  const reportViolation = async (
    type: string,
    description: string,
    screenshot?: string
  ) => {
    const token = localStorage.getItem('token')
    if (!token || !sessionId) return

    try {
      await fetch('/api/violations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          examSessionId: sessionId,
          type,
          description,
          screenshot,
        }),
      })

      setViolations((prev) => prev + 1)

      // Show warning to user
      alert(`⚠️ Cảnh báo vi phạm: ${description}`)
    } catch (err) {
      console.error('Report violation error:', err)
    }
  }

  // Monitor fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && !isSubmitting) {
        reportViolation('FULLSCREEN_EXIT', 'Thoát chế độ toàn màn hình')
        enterFullscreen()
      }
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
    }
  }, [isSubmitting])

  // Monitor tab switches
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !isSubmitting) {
        reportViolation('TAB_SWITCH', 'Chuyển sang tab khác')
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [isSubmitting])

  // Timer countdown
  useEffect(() => {
    if (timeRemaining <= 0 || isLoading) return

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          handleSubmit()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [timeRemaining, isLoading])

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs
        .toString()
        .padStart(2, '0')}`
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }

  const handleAnswerChange = (questionId: string, optionId: string, isMultiple: boolean) => {
    setAnswers((prev) => {
      if (isMultiple) {
        const currentAnswers = prev[questionId] || []
        if (currentAnswers.includes(optionId)) {
          return {
            ...prev,
            [questionId]: currentAnswers.filter((id) => id !== optionId),
          }
        } else {
          return {
            ...prev,
            [questionId]: [...currentAnswers, optionId],
          }
        }
      } else {
        return {
          ...prev,
          [questionId]: [optionId],
        }
      }
    })
  }

  const handleSubmit = async () => {
    if (isSubmitting) return

    const confirmSubmit = confirm(
      'Bạn có chắc chắn muốn nộp bài? Bạn sẽ không thể thay đổi câu trả lời sau khi nộp.'
    )

    if (!confirmSubmit) return

    setIsSubmitting(true)

    try {
      const token = localStorage.getItem('token')
      if (!token) return

      // Stop recording
      stopMediaRecording()

      // Submit answers
      const response = await fetch('/api/exam-sessions', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          sessionId,
          answers,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to submit exam')
      }

      const data = await response.json()

      // Exit fullscreen
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      }

      // Redirect to results
      router.push(`/exam/${examId}/result?sessionId=${sessionId}`)
    } catch (err) {
      setError('Không thể nộp bài')
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Đang tải bài thi...</p>
        </div>
      </div>
    )
  }

  if (error || !exam) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="card max-w-md">
          <div className="text-center">
            <FaExclamationTriangle className="text-5xl text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Lỗi</h2>
            <p className="text-gray-600 mb-4">{error || 'Không thể tải bài thi'}</p>
            <button onClick={() => router.push('/student/dashboard')} className="btn-primary">
              Quay lại Dashboard
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Fixed Header */}
      <div className="fixed top-0 left-0 right-0 bg-white shadow-md z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-900">{exam.title}</h1>

            <div className="flex items-center space-x-6">
              {/* Recording Status */}
              {isRecording && (
                <div className="flex items-center space-x-4">
                  {exam.requireWebcam && (
                    <div className="flex items-center text-green-600">
                      <FaVideo className="mr-2" />
                      <span className="text-sm">Đang ghi hình</span>
                    </div>
                  )}
                  {exam.requireMicrophone && (
                    <div className="flex items-center text-green-600">
                      <FaMicrophone className="mr-2" />
                      <span className="text-sm">Đang thu âm</span>
                    </div>
                  )}
                </div>
              )}

              {/* Violations */}
              {violations > 0 && (
                <div className="flex items-center text-red-600">
                  <FaExclamationTriangle className="mr-2" />
                  <span className="text-sm font-medium">{violations} vi phạm</span>
                </div>
              )}

              {/* Timer */}
              <div
                className={`flex items-center ${
                  timeRemaining < 300 ? 'text-red-600' : 'text-gray-700'
                } font-bold text-lg`}
              >
                <FaClock className="mr-2" />
                <span>{formatTime(timeRemaining)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Webcam Preview */}
      {exam.requireWebcam && (
        <video
          ref={videoRef}
          autoPlay
          muted
          className="fixed bottom-4 right-4 w-48 h-36 bg-black rounded-lg shadow-lg z-50 object-cover"
        />
      )}

      {/* Questions */}
      <div className="pt-24 pb-32 max-w-4xl mx-auto px-4">
        <div className="space-y-6">
          {exam.questions.map((question, index) => (
            <div key={question.id} className="card">
              <div className="flex items-start mb-4">
                <span className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm font-medium mr-4">
                  Câu {index + 1}
                </span>
                <div className="flex-1">
                  <p className="text-gray-900 font-medium mb-2">{question.questionText}</p>
                  <p className="text-sm text-gray-600">
                    {question.questionType === 'MULTIPLE_CHOICE'
                      ? 'Chọn nhiều đáp án'
                      : 'Chọn một đáp án'}{' '}
                    • {question.points} điểm
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {question.options.map((option) => {
                  const isSelected = answers[question.id]?.includes(option.id) || false

                  return (
                    <label
                      key={option.id}
                      className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors ${
                        isSelected
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type={question.questionType === 'MULTIPLE_CHOICE' ? 'checkbox' : 'radio'}
                        name={question.id}
                        checked={isSelected}
                        onChange={() =>
                          handleAnswerChange(
                            question.id,
                            option.id,
                            question.questionType === 'MULTIPLE_CHOICE'
                          )
                        }
                        className="mr-3"
                      />
                      <span className="text-gray-900">{option.text}</span>
                    </label>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Fixed Footer with Submit Button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white shadow-md border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <p className="text-gray-600">
              Đã trả lời {Object.keys(answers).length} / {exam.questions.length} câu
            </p>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="btn-primary px-8 py-3 disabled:opacity-50"
            >
              {isSubmitting ? 'Đang nộp bài...' : 'Nộp bài'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
