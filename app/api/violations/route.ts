import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/prisma'
import { verifyToken, extractTokenFromHeader } from '@/lib/auth'

const violationSchema = z.object({
  examSessionId: z.string(),
  type: z.enum([
    'TAB_SWITCH',
    'FULLSCREEN_EXIT',
    'FACE_NOT_DETECTED',
    'MULTIPLE_FACES',
    'SUSPICIOUS_BEHAVIOR',
    'AUDIO_ANOMALY',
  ]),
  description: z.string().optional(),
  screenshot: z.string().optional(),
})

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
    const validatedData = violationSchema.parse(body)

    // Verify session exists and belongs to user
    const session = await prisma.examSession.findUnique({
      where: { id: validatedData.examSessionId },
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

    // Create violation
    const violation = await prisma.violation.create({
      data: validatedData,
    })

    // Update session violation count
    await prisma.examSession.update({
      where: { id: validatedData.examSessionId },
      data: {
        violationCount: { increment: 1 },
      },
    })

    return NextResponse.json({ violation })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('Create violation error:', error)
    return NextResponse.json(
      { error: 'Failed to create violation' },
      { status: 500 }
    )
  }
}
