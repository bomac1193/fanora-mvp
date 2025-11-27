// GET /api/auth/me
// Protected route - middleware verifies authentication
import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, ApiErrors } from '@/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    // User ID is attached by middleware
    const userId = request.headers.get('x-user-id')

    if (!userId) {
      return ApiErrors.unauthorized()
    }

    // Fetch user with creator profile if exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        creatorProfile: true,
      },
    })

    if (!user) {
      return ApiErrors.notFound('User')
    }

    // Return user data
    return successResponse({
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      avatar: user.avatar,
      bio: user.bio,
      role: user.role,
      createdAt: user.createdAt.toISOString(),
      creatorProfile: user.creatorProfile
        ? {
            id: user.creatorProfile.id,
            worldName: user.creatorProfile.worldName,
            slug: user.creatorProfile.slug,
            subscriberCount: user.creatorProfile.subscriberCount,
            totalEarnings: user.creatorProfile.totalEarnings,
          }
        : null,
    })
  } catch (error) {
    console.error('Get current user error:', error)
    return ApiErrors.internal('Failed to fetch user data')
  }
}
