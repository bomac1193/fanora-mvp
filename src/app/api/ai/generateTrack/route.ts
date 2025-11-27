// POST /api/ai/generateTrack - Generate AI music track (MVP: Mocked)
import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, ApiErrors } from '@/lib/api-response'
import { generateMusicSchema, validateBody } from '@/lib/validations'
import { sleep, generateId } from '@/lib/utils'

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id')
    const userRole = request.headers.get('x-user-role')

    if (!userId) {
      return ApiErrors.unauthorized()
    }

    // Verify user is a creator
    if (userRole !== 'CREATOR') {
      return ApiErrors.forbidden('Only creators can generate music')
    }

    // Validate request body
    const body = await request.json()
    const validation = validateBody(generateMusicSchema, body)

    if (!validation.success) {
      return ApiErrors.badRequest('Validation failed', { errors: validation.errors })
    }

    const { prompt, style, duration } = validation.data

    // Create track record with GENERATING status
    const track = await prisma.aIMusicTrack.create({
      data: {
        creatorId: userId,
        prompt,
        style,
        duration,
        title: generateTitleFromPrompt(prompt),
        status: 'GENERATING',
      },
    })

    // In production, this would trigger an async job to call AI API
    // For MVP, we'll simulate it with a setTimeout (background process)
    mockGenerateMusic(track.id, duration || 180)

    // Return 202 Accepted with track ID
    // Client should poll GET /api/ai/tracks/:id to check status
    return successResponse(
      {
        track: {
          id: track.id,
          status: track.status,
          prompt: track.prompt,
          style: track.style,
          duration: track.duration,
          createdAt: track.createdAt.toISOString(),
        },
      },
      202
    )
  } catch (error) {
    console.error('Generate music error:', error)
    return ApiErrors.internal('Failed to generate music')
  }
}

// Mock music generation (simulates async AI API call)
async function mockGenerateMusic(trackId: string, duration: number) {
  try {
    // Simulate API delay (3-10 seconds)
    await sleep(3000 + Math.random() * 7000)

    // Update track with "generated" audio URL
    await prisma.aIMusicTrack.update({
      where: { id: trackId },
      data: {
        status: 'COMPLETED',
        audioUrl: `https://cdn.fanora.com/ai-tracks/${trackId}.mp3`,
        waveformData: JSON.stringify(generateMockWaveform(duration)),
      },
    })

    console.log(`✅ Mock AI music generated: ${trackId}`)
  } catch (error) {
    console.error('Mock generation error:', error)

    // Mark as failed
    await prisma.aIMusicTrack.update({
      where: { id: trackId },
      data: { status: 'FAILED' },
    })
  }
}

// Generate a title from the prompt
function generateTitleFromPrompt(prompt: string): string {
  // Take first few words, capitalize
  const words = prompt.split(' ').slice(0, 4)
  return words
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ')
}

// Generate mock waveform data for visualization
function generateMockWaveform(duration: number): number[] {
  const points = Math.min(duration * 2, 200) // 2 points per second, max 200 points
  const waveform: number[] = []

  for (let i = 0; i < points; i++) {
    // Random amplitude with some smoothing
    const prevValue = waveform[i - 1] || 0.5
    const randomValue = Math.random() * 0.3 + 0.35 // 0.35 to 0.65
    const smoothed = prevValue * 0.7 + randomValue * 0.3
    waveform.push(Math.round(smoothed * 100) / 100)
  }

  return waveform
}
