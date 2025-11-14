import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/prisma'
import { verifyToken, extractTokenFromHeader } from '@/lib/auth'

const createExamSchema = z.object({
  title: z.string().min(1, 'Tiêu đề không được để trống'),
  description: z.string().optional(),
  duration: z.number().min(1, 'Thời gian thi phải lớn hơn 0'),
  passingScore: z.number().min(0).max(100, 'Điểm đạt phải từ 0 đến 100'),
  price: z.number().min(0, 'Giá phải lớn hơn hoặc bằng 0').default(0),
  requireWebcam: z.boolean().default(true),
  requireMicrophone: z.boolean().default(true),
  shuffleQuestions: z.boolean().default(true),
  questions: z.array(
    z.object({
      questionText: z.string().min(1, 'Câu hỏi không được để trống'),
      questionType: z.enum(['SINGLE_CHOICE', 'MULTIPLE_CHOICE']),
      options: z.array(
        z.object({
          id: z.string(),
          text: z.string(),
        })
      ),
      correctAnswer: z.array(z.string()),
      points: z.number().min(0).default(1),
      explanation: z.string().optional(),
    })
  ),
})

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    const token = extractTokenFromHeader(authHeader)

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = verifyToken(token)
    if (!payload || payload.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const validatedData = createExamSchema.parse(body)

    // Create exam with questions
    const exam = await prisma.exam.create({
      data: {
        title: validatedData.title,
        description: validatedData.description,
        duration: validatedData.duration,
        passingScore: validatedData.passingScore,
        price: validatedData.price,
        requireWebcam: validatedData.requireWebcam,
        requireMicrophone: validatedData.requireMicrophone,
        shuffleQuestions: validatedData.shuffleQuestions,
        questions: {
          create: validatedData.questions.map((q, index) => ({
            questionText: q.questionText,
            questionType: q.questionType,
            options: q.options,
            correctAnswer: q.correctAnswer,
            points: q.points,
            explanation: q.explanation,
            order: index,
          })),
        },
      },
      include: {
        questions: true,
      },
    })

    return NextResponse.json({ exam }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }

    console.error('Create exam error:', error)
    return NextResponse.json({ error: 'Failed to create exam' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    const token = extractTokenFromHeader(authHeader)

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = verifyToken(token)
    if (!payload || payload.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const exams = await prisma.exam.findMany({
      include: {
        _count: {
          select: {
            questions: true,
            examSessions: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ exams })
  } catch (error) {
    console.error('Get exams error:', error)
    return NextResponse.json({ error: 'Failed to fetch exams' }, { status: 500 })
  }
}
