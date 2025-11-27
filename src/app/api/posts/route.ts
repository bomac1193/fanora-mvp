// POST /api/posts - Create new post
import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, ApiErrors } from '@/lib/api-response'
import { createPostSchema, validateBody } from '@/lib/validations'

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id')
    const userRole = request.headers.get('x-user-role')

    if (!userId) {
      return ApiErrors.unauthorized()
    }

    // Verify user is a creator
    if (userRole !== 'CREATOR') {
      return ApiErrors.forbidden('Only creators can create posts')
    }

    // Validate request body
    const body = await request.json()
    const validation = validateBody(createPostSchema, body)

    if (!validation.success) {
      return ApiErrors.badRequest('Validation failed', { errors: validation.errors })
    }

    const { type, visibility, title, content, priceInCents, previewText, previewMedia, mediaUrls } =
      validation.data

    // Validate price for PAID_UNLOCK posts
    if (visibility === 'PAID_UNLOCK' && !priceInCents) {
      return ApiErrors.badRequest('Price is required for paid posts')
    }

    // Create post in transaction (post + media)
    const result = await prisma.$transaction(async (tx) => {
      // Create post
      const post = await tx.post.create({
        data: {
          creatorId: userId,
          type,
          visibility,
          title,
          content,
          priceInCents: visibility === 'PAID_UNLOCK' ? priceInCents : null,
          previewText,
          previewMedia,
          publishedAt: new Date(),
        },
      })

      // Create media attachments if provided
      let media = []
      if (mediaUrls && mediaUrls.length > 0) {
        const mediaData = mediaUrls.map((url, index) => ({
          postId: post.id,
          type: type.toLowerCase(), // IMAGE -> image
          url,
          filename: url.split('/').pop() || 'media',
          mimeType: getMimeTypeFromUrl(url),
          sizeInBytes: 0, // TODO: Fetch actual size
          order: index,
        }))

        media = await tx.media.createMany({
          data: mediaData,
        })

        // Fetch created media for response
        media = await tx.media.findMany({
          where: { postId: post.id },
        })
      }

      // Update creator's post count
      await tx.creatorProfile.update({
        where: { userId },
        data: {
          postCount: { increment: 1 },
        },
      })

      return { post, media }
    })

    // Format response
    return successResponse(
      {
        id: result.post.id,
        creatorId: result.post.creatorId,
        type: result.post.type,
        visibility: result.post.visibility,
        title: result.post.title,
        content: result.post.content,
        priceInCents: result.post.priceInCents,
        viewCount: result.post.viewCount,
        unlockCount: result.post.unlockCount,
        commentCount: result.post.commentCount,
        media: result.media,
        createdAt: result.post.createdAt.toISOString(),
        publishedAt: result.post.publishedAt?.toISOString(),
      },
      201
    )
  } catch (error) {
    console.error('Create post error:', error)
    return ApiErrors.internal('Failed to create post')
  }
}

// Helper function to guess MIME type from URL
function getMimeTypeFromUrl(url: string): string {
  const ext = url.split('.').pop()?.toLowerCase()
  const mimeTypes: Record<string, string> = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    webp: 'image/webp',
    mp4: 'video/mp4',
    webm: 'video/webm',
    mp3: 'audio/mpeg',
    wav: 'audio/wav',
    ogg: 'audio/ogg',
  }
  return mimeTypes[ext || ''] || 'application/octet-stream'
}
