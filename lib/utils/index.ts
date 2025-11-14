import { type ClassValue, clsx } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60

  if (hours === 0) return `${mins} phút`
  if (mins === 0) return `${hours} giờ`
  return `${hours} giờ ${mins} phút`
}

export function formatDate(date: Date | string): string {
  const d = new Date(date)
  return d.toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function calculateScore(
  answers: Record<string, string[]>,
  questions: Array<{
    id: string
    correctAnswer: any
    points: number
  }>
): number {
  let totalPoints = 0
  let earnedPoints = 0

  questions.forEach((question) => {
    totalPoints += question.points
    const userAnswer = answers[question.id] || []
    const correctAnswer = Array.isArray(question.correctAnswer)
      ? question.correctAnswer
      : [question.correctAnswer]

    const isCorrect =
      userAnswer.length === correctAnswer.length &&
      userAnswer.every((ans) => correctAnswer.includes(ans))

    if (isCorrect) {
      earnedPoints += question.points
    }
  })

  return totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount)
}
