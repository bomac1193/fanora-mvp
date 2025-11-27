// GET /api/creators/:slug - Get single creator world
// PUT /api/creators/:slug - Update creator profile
import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, ApiErrors } from '@/lib/api-response'
import { updateCreatorProfileSchema, validateBody } from '@/lib/validations'

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params

    // Optional: Get viewer ID if authenticated
    const viewerId = request.headers.get('x-user-id') || undefined

    // Find creator by slug
    const creator = await prisma.creatorProfile.findUnique({
      where: { slug },
      include: {
        user: {
          select: {
            avatar: true,
            bio: true,
          },
        },
      },
    })

    if (!creator) {
      return ApiErrors.notFound('Creator')
    }

    // Check if viewer is subscribed (if authenticated)
    let viewerIsSubscribed = false
    if (viewerId) {
      const subscription = await prisma.subscription.findUnique({
        where: {
          fanId_creatorId: {
            fanId: viewerId,
            creatorId: creator.id,
          },
        },
      })
      viewerIsSubscribed = subscription?.status === 'ACTIVE'
    }

    // Format response
    const response = {
      id: creator.id,
      worldName: creator.worldName,
      slug: creator.slug,
      tagline: creator.tagline,
      bio: creator.user.bio,
      avatar: creator.user.avatar,
      banner: creator.banner,
      tags: creator.tags,
      subscriptionPrice: creator.subscriptionPrice,
      subscriberCount: creator.subscriberCount,
      postCount: creator.postCount,
      totalEarnings: creator.totalEarnings,
      isLive: creator.isLive,
      liveStreamUrl: creator.liveStreamUrl,
      liveStreamPlatform: creator.liveStreamPlatform,
      socialLinks: {
        twitter: creator.twitterHandle,
        discord: creator.discordLink,
        instagram: creator.instagramHandle,
      },
      allowTips: creator.allowTips,
      allowCustomRequests: creator.allowCustomRequests,
      customRequestBasePrice: creator.customRequestBasePrice,
      createdAt: creator.createdAt.toISOString(),
      // Viewer-specific data
      viewerIsSubscribed,
      viewerCanMessage: true, // TODO: Implement blocking/restrictions
    }

    return successResponse(response)
  } catch (error) {
    console.error('Get creator error:', error)
    return ApiErrors.internal('Failed to fetch creator')
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params
    const userId = request.headers.get('x-user-id')

    if (!userId) {
      return ApiErrors.unauthorized()
    }

    // Find creator profile
    const creator = await prisma.creatorProfile.findUnique({
      where: { slug },
    })

    if (!creator) {
      return ApiErrors.notFound('Creator')
    }

    // Verify ownership
    if (creator.userId !== userId) {
      return ApiErrors.forbidden('You can only edit your own profile')
    }

    // Validate request body
    const body = await request.json()
    const validation = validateBody(updateCreatorProfileSchema, body)

    if (!validation.success) {
      return ApiErrors.badRequest('Validation failed', { errors: validation.errors })
    }

    // Update creator profile
    const updatedCreator = await prisma.creatorProfile.update({
      where: { id: creator.id },
      data: validation.data,
    })

    return successResponse({
      id: updatedCreator.id,
      worldName: updatedCreator.worldName,
      slug: updatedCreator.slug,
      tagline: updatedCreator.tagline,
      banner: updatedCreator.banner,
      tags: updatedCreator.tags,
      subscriptionPrice: updatedCreator.subscriptionPrice,
      isLive: updatedCreator.isLive,
      liveStreamUrl: updatedCreator.liveStreamUrl,
      updatedAt: updatedCreator.updatedAt.toISOString(),
    })
  } catch (error) {
    console.error('Update creator error:', error)
    return ApiErrors.internal('Failed to update creator profile')
  }
}
