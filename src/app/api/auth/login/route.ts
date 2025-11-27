// POST /api/auth/login
import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyPassword, generateToken } from '@/lib/auth'
import { loginSchema, validateBody } from '@/lib/validations'
import { successResponse, ApiErrors } from '@/lib/api-response'

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json()
    const validation = validateBody(loginSchema, body)

    if (!validation.success) {
      return ApiErrors.badRequest('Validation failed', { errors: validation.errors })
    }

    const { email, password } = validation.data

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
    })

    if (!user) {
      return ApiErrors.unauthorized('Invalid credentials')
    }

    // Verify password
    const isValidPassword = await verifyPassword(password, user.passwordHash)

    if (!isValidPassword) {
      return ApiErrors.unauthorized('Invalid credentials')
    }

    // Update last login timestamp
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    })

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    })

    // Return user data and token
    return successResponse({
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        avatar: user.avatar,
        role: user.role,
      },
      token,
    })
  } catch (error) {
    console.error('Login error:', error)
    return ApiErrors.internal('Failed to login')
  }
}
