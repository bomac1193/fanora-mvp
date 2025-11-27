// POST /api/auth/register
import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword, generateToken } from '@/lib/auth'
import { registerSchema, validateBody } from '@/lib/validations'
import { successResponse, ApiErrors } from '@/lib/api-response'
import { slugify } from '@/lib/utils'

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json()
    const validation = validateBody(registerSchema, body)

    if (!validation.success) {
      return ApiErrors.badRequest('Validation failed', { errors: validation.errors })
    }

    const { email, password, displayName, role } = validation.data

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return ApiErrors.conflict('Email already registered')
    }

    // Hash password
    const passwordHash = await hashPassword(password)

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        displayName,
        role,
      },
    })

    // If creator, create creator profile
    if (role === 'CREATOR') {
      const slug = slugify(displayName)

      // Check if slug is unique, append random suffix if not
      const existingProfile = await prisma.creatorProfile.findUnique({
        where: { slug },
      })

      const finalSlug = existingProfile
        ? `${slug}-${Math.random().toString(36).substring(2, 7)}`
        : slug

      await prisma.creatorProfile.create({
        data: {
          userId: user.id,
          worldName: displayName,
          slug: finalSlug,
        },
      })
    }

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    })

    // Return user data and token
    return successResponse(
      {
        user: {
          id: user.id,
          email: user.email,
          displayName: user.displayName,
          role: user.role,
          createdAt: user.createdAt.toISOString(),
        },
        token,
      },
      201
    )
  } catch (error) {
    console.error('Registration error:', error)
    return ApiErrors.internal('Failed to register user')
  }
}
