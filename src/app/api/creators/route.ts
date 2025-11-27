// GET /api/creators - List/discover creators
import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { paginatedResponse, ApiErrors } from '@/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    // Parse query parameters
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100)
    const search = searchParams.get('search') || undefined
    const tags = searchParams.get('tags')?.split(',').filter(Boolean) || undefined
    const sortBy = searchParams.get('sortBy') || 'popular'

    // Build where clause
    const where: any = {}

    if (search) {
      where.worldName = {
        contains: search,
        mode: 'insensitive',
      }
    }

    if (tags && tags.length > 0) {
      where.tags = {
        hasSome: tags,
      }
    }

    // Build order by clause
    let orderBy: any = {}
    switch (sortBy) {
      case 'subscribers':
        orderBy = { subscriberCount: 'desc' }
        break
      case 'newest':
        orderBy = { createdAt: 'desc' }
        break
      case 'popular':
      default:
        orderBy = { subscriberCount: 'desc' }
    }

    // Get total count
    const total = await prisma.creatorProfile.count({ where })

    // Get creators with pagination
    const creators = await prisma.creatorProfile.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      include: {
        user: {
          select: {
            avatar: true,
            displayName: true,
          },
        },
      },
    })

    // Format response
    const formattedCreators = creators.map((creator) => ({
      id: creator.id,
      worldName: creator.worldName,
      slug: creator.slug,
      tagline: creator.tagline,
      avatar: creator.user.avatar,
      banner: creator.banner,
      tags: creator.tags,
      subscriptionPrice: creator.subscriptionPrice,
      subscriberCount: creator.subscriberCount,
      postCount: creator.postCount,
      isLive: creator.isLive,
    }))

    return paginatedResponse(
      formattedCreators,
      {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
      'creators'
    )
  } catch (error) {
    console.error('Get creators error:', error)
    return ApiErrors.internal('Failed to fetch creators')
  }
}
