import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/prisma'
import { verifyToken, extractTokenFromHeader } from '@/lib/auth'
import { calculateScore } from '@/lib/utils'

const createSessionSchema = z.object({
  examId: z.string(),
})

const submitSessionSchema = z.object({
  sessionId: z.string(),
  answers: z.record(z.array(z.string())),
})

// Create exam session
export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    const token = extractTokenFromHeader(authHeader)

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    const body = await request.json()
    const { examId } = createSessionSchema.parse(body)

    // Check if exam exists
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
    })

    if (!exam) {
      return NextResponse.json({ error: 'Exam not found' }, { status: 404 })
    }

    // Create exam session
    const session = await prisma.examSession.create({
      data: {
        userId: payload.userId,
        examId,
        answers: {},
        status: 'IN_PROGRESS',
      },
    })

    return NextResponse.json({ session })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }

    console.error('Create session error:', error)
    return NextResponse.json(
      { error: 'Failed to create exam session' },
      { status: 500 }
    )
  }
}

// Submit exam session
export async function PUT(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    const token = extractTokenFromHeader(authHeader)

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    const body = await request.json()
    const { sessionId, answers } = submitSessionSchema.parse(body)

    // Get session
    const session = await prisma.examSession.findUnique({
      where: { id: sessionId },
      include: {
        exam: {
          include: {
            questions: true,
          },
        },
      },
    })

    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      )
    }

    if (session.userId !== payload.userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    if (session.status !== 'IN_PROGRESS') {
      return NextResponse.json(
        { error: 'Session already completed' },
        { status: 400 }
      )
    }

    // Calculate score
    const score = calculateScore(answers, session.exam.questions)
    const isPassed = score >= session.exam.passingScore

    // Update session
    const updatedSession = await prisma.examSession.update({
      where: { id: sessionId },
      data: {
        answers,
        score,
        isPassed,
        status: 'COMPLETED',
        endTime: new Date(),
      },
    })

    return NextResponse.json({ session: updatedSession })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }

    console.error('Submit session error:', error)
    return NextResponse.json(
      { error: 'Failed to submit exam' },
      { status: 500 }
    )
  }
}
