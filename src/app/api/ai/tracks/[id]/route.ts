// GET /api/ai/tracks/:id - Get AI track status/details
// PUT /api/ai/tracks/:id - Update track settings (title, exclusivity)
import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, ApiErrors } from '@/lib/api-response'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

    // Find track
    const track = await prisma.aIMusicTrack.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            displayName: true,
            creatorProfile: {
              select: {
                worldName: true,
                slug: true,
              },
            },
          },
        },
      },
    })

    if (!track) {
      return ApiErrors.notFound('Track')
    }

    // Check access (if track is exclusive, user must be subscribed)
    const viewerId = request.headers.get('x-user-id')
    let canPlay = true

    if (track.isExclusive && viewerId && viewerId !== track.creatorId) {
      const subscription = await prisma.subscription.findFirst({
        where: {
          fanId: viewerId,
          creatorId: track.creatorId,
          status: 'ACTIVE',
        },
      })
      canPlay = !!subscription
    }

    // Format response
    return successResponse({
      id: track.id,
      title: track.title,
      status: track.status,
      audioUrl: track.status === 'COMPLETED' ? track.audioUrl : null,
      prompt: track.prompt,
      style: track.style,
      duration: track.duration,
      waveformData: track.waveformData,
      isExclusive: track.isExclusive,
      playCount: track.playCount,
      createdAt: track.createdAt.toISOString(),
      creator: {
        worldName: track.creator.creatorProfile?.worldName || track.creator.displayName,
        slug: track.creator.creatorProfile?.slug,
      },
      canPlay,
    })
  } catch (error) {
    console.error('Get track error:', error)
    return ApiErrors.internal('Failed to fetch track')
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    const userId = request.headers.get('x-user-id')

    if (!userId) {
      return ApiErrors.unauthorized()
    }

    // Find track
    const track = await prisma.aIMusicTrack.findUnique({
      where: { id },
    })

    if (!track) {
      return ApiErrors.notFound('Track')
    }

    // Verify ownership
    if (track.creatorId !== userId) {
      return ApiErrors.forbidden('You can only edit your own tracks')
    }

    // Parse body
    const body = await request.json()
    const { title, isExclusive } = body

    // Update track
    const updatedTrack = await prisma.aIMusicTrack.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(typeof isExclusive === 'boolean' && { isExclusive }),
      },
    })

    return successResponse({
      id: updatedTrack.id,
      title: updatedTrack.title,
      isExclusive: updatedTrack.isExclusive,
      updatedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Update track error:', error)
    return ApiErrors.internal('Failed to update track')
  }
}
