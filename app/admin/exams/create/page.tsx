'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/ui/Navbar'
import { FaPlus, FaTrash, FaSave } from 'react-icons/fa'

interface Option {
  id: string
  text: string
}

interface Question {
  id: string
  questionText: string
  questionType: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE'
  options: Option[]
  correctAnswer: string[]
  points: number
  explanation: string
}

export default function CreateExamPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const [examData, setExamData] = useState({
    title: '',
    description: '',
    duration: 60,
    passingScore: 70,
    price: 0,
    requireWebcam: true,
    requireMicrophone: true,
    shuffleQuestions: true,
  })

  const [questions, setQuestions] = useState<Question[]>([
    {
      id: '1',
      questionText: '',
      questionType: 'SINGLE_CHOICE',
      options: [
        { id: '1', text: '' },
        { id: '2', text: '' },
      ],
      correctAnswer: [],
      points: 1,
      explanation: '',
    },
  ])

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        id: Date.now().toString(),
        questionText: '',
        questionType: 'SINGLE_CHOICE',
        options: [
          { id: '1', text: '' },
          { id: '2', text: '' },
        ],
        correctAnswer: [],
        points: 1,
        explanation: '',
      },
    ])
  }

  const removeQuestion = (questionId: string) => {
    setQuestions(questions.filter((q) => q.id !== questionId))
  }

  const updateQuestion = (questionId: string, field: string, value: any) => {
    setQuestions(
      questions.map((q) =>
        q.id === questionId ? { ...q, [field]: value } : q
      )
    )
  }

  const addOption = (questionId: string) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === questionId) {
          const newOptionId = (q.options.length + 1).toString()
          return {
            ...q,
            options: [...q.options, { id: newOptionId, text: '' }],
          }
        }
        return q
      })
    )
  }

  const removeOption = (questionId: string, optionId: string) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === questionId) {
          return {
            ...q,
            options: q.options.filter((o) => o.id !== optionId),
            correctAnswer: q.correctAnswer.filter((a) => a !== optionId),
          }
        }
        return q
      })
    )
  }

  const updateOption = (questionId: string, optionId: string, text: string) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === questionId) {
          return {
            ...q,
            options: q.options.map((o) =>
              o.id === optionId ? { ...o, text } : o
            ),
          }
        }
        return q
      })
    )
  }

  const toggleCorrectAnswer = (questionId: string, optionId: string) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === questionId) {
          if (q.questionType === 'SINGLE_CHOICE') {
            return { ...q, correctAnswer: [optionId] }
          } else {
            const isSelected = q.correctAnswer.includes(optionId)
            return {
              ...q,
              correctAnswer: isSelected
                ? q.correctAnswer.filter((a) => a !== optionId)
                : [...q.correctAnswer, optionId],
            }
          }
        }
        return q
      })
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    // Validation
    if (questions.length === 0) {
      setError('Phải có ít nhất 1 câu hỏi')
      setIsLoading(false)
      return
    }

    for (const q of questions) {
      if (!q.questionText.trim()) {
        setError('Tất cả câu hỏi phải có nội dung')
        setIsLoading(false)
        return
      }
      if (q.options.length < 2) {
        setError('Mỗi câu hỏi phải có ít nhất 2 đáp án')
        setIsLoading(false)
        return
      }
      if (q.correctAnswer.length === 0) {
        setError('Mỗi câu hỏi phải có ít nhất 1 đáp án đúng')
        setIsLoading(false)
        return
      }
    }

    try {
      const token = localStorage.getItem('token')
      if (!token) {
        router.push('/auth/login')
        return
      }

      const response = await fetch('/api/admin/exams', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...examData,
          questions: questions.map((q) => ({
            questionText: q.questionText,
            questionType: q.questionType,
            options: q.options,
            correctAnswer: q.correctAnswer,
            points: q.points,
            explanation: q.explanation,
          })),
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to create exam')
      }

      router.push('/admin/dashboard')
    } catch (err: any) {
      setError(err.message || 'Không thể tạo bài thi')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Tạo bài thi mới</h1>
          <p className="text-gray-600">Điền thông tin bài thi và các câu hỏi</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Exam Info */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Thông tin bài thi</h2>

            <div className="space-y-4">
              <div>
                <label className="label">Tên bài thi *</label>
                <input
                  type="text"
                  value={examData.title}
                  onChange={(e) =>
                    setExamData({ ...examData, title: e.target.value })
                  }
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="label">Mô tả</label>
                <textarea
                  value={examData.description}
                  onChange={(e) =>
                    setExamData({ ...examData, description: e.target.value })
                  }
                  className="input-field"
                  rows={3}
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="label">Thời gian (phút) *</label>
                  <input
                    type="number"
                    value={examData.duration}
                    onChange={(e) =>
                      setExamData({
                        ...examData,
                        duration: parseInt(e.target.value),
                      })
                    }
                    className="input-field"
                    min="1"
                    required
                  />
                </div>

                <div>
                  <label className="label">Điểm đạt (%) *</label>
                  <input
                    type="number"
                    value={examData.passingScore}
                    onChange={(e) =>
                      setExamData({
                        ...examData,
                        passingScore: parseInt(e.target.value),
                      })
                    }
                    className="input-field"
                    min="0"
                    max="100"
                    required
                  />
                </div>

                <div>
                  <label className="label">Giá (VND)</label>
                  <input
                    type="number"
                    value={examData.price}
                    onChange={(e) =>
                      setExamData({
                        ...examData,
                        price: parseInt(e.target.value),
                      })
                    }
                    className="input-field"
                    min="0"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={examData.requireWebcam}
                    onChange={(e) =>
                      setExamData({
                        ...examData,
                        requireWebcam: e.target.checked,
                      })
                    }
                    className="mr-2"
                  />
                  <span className="text-gray-700">Yêu cầu webcam</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={examData.requireMicrophone}
                    onChange={(e) =>
                      setExamData({
                        ...examData,
                        requireMicrophone: e.target.checked,
                      })
                    }
                    className="mr-2"
                  />
                  <span className="text-gray-700">Yêu cầu microphone</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={examData.shuffleQuestions}
                    onChange={(e) =>
                      setExamData({
                        ...examData,
                        shuffleQuestions: e.target.checked,
                      })
                    }
                    className="mr-2"
                  />
                  <span className="text-gray-700">Xáo trộn câu hỏi</span>
                </label>
              </div>
            </div>
          </div>

          {/* Questions */}
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">Câu hỏi</h2>
              <button
                type="button"
                onClick={addQuestion}
                className="btn-primary flex items-center space-x-2"
              >
                <FaPlus />
                <span>Thêm câu hỏi</span>
              </button>
            </div>

            <div className="space-y-6">
              {questions.map((question, qIndex) => (
                <div key={question.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-bold text-gray-900">Câu {qIndex + 1}</h3>
                    {questions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeQuestion(question.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <FaTrash />
                      </button>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="label">Nội dung câu hỏi *</label>
                      <textarea
                        value={question.questionText}
                        onChange={(e) =>
                          updateQuestion(question.id, 'questionText', e.target.value)
                        }
                        className="input-field"
                        rows={2}
                        required
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="label">Loại câu hỏi</label>
                        <select
                          value={question.questionType}
                          onChange={(e) => {
                            updateQuestion(question.id, 'questionType', e.target.value)
                            updateQuestion(question.id, 'correctAnswer', [])
                          }}
                          className="input-field"
                        >
                          <option value="SINGLE_CHOICE">Chọn 1 đáp án</option>
                          <option value="MULTIPLE_CHOICE">Chọn nhiều đáp án</option>
                        </select>
                      </div>

                      <div>
                        <label className="label">Điểm</label>
                        <input
                          type="number"
                          value={question.points}
                          onChange={(e) =>
                            updateQuestion(
                              question.id,
                              'points',
                              parseFloat(e.target.value)
                            )
                          }
                          className="input-field"
                          min="0"
                          step="0.5"
                        />
                      </div>
                    </div>

                    {/* Options */}
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <label className="label mb-0">Đáp án</label>
                        <button
                          type="button"
                          onClick={() => addOption(question.id)}
                          className="text-primary-600 hover:text-primary-700 text-sm"
                        >
                          + Thêm đáp án
                        </button>
                      </div>

                      <div className="space-y-2">
                        {question.options.map((option) => (
                          <div key={option.id} className="flex items-center space-x-2">
                            <input
                              type={
                                question.questionType === 'MULTIPLE_CHOICE'
                                  ? 'checkbox'
                                  : 'radio'
                              }
                              checked={question.correctAnswer.includes(option.id)}
                              onChange={() => toggleCorrectAnswer(question.id, option.id)}
                            />
                            <input
                              type="text"
                              value={option.text}
                              onChange={(e) =>
                                updateOption(question.id, option.id, e.target.value)
                              }
                              className="input-field flex-1"
                              placeholder={`Đáp án ${option.id}`}
                              required
                            />
                            {question.options.length > 2 && (
                              <button
                                type="button"
                                onClick={() => removeOption(question.id, option.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <FaTrash />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="label">Giải thích (tùy chọn)</label>
                      <textarea
                        value={question.explanation}
                        onChange={(e) =>
                          updateQuestion(question.id, 'explanation', e.target.value)
                        }
                        className="input-field"
                        rows={2}
                        placeholder="Giải thích đáp án đúng..."
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => router.push('/admin/dashboard')}
              className="btn-secondary"
              disabled={isLoading}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="btn-primary flex items-center space-x-2"
              disabled={isLoading}
            >
              <FaSave />
              <span>{isLoading ? 'Đang lưu...' : 'Lưu bài thi'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
