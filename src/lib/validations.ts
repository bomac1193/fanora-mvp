// Zod validation schemas
import { z } from 'zod'

// User registration schema
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    ),
  displayName: z
    .string()
    .min(2, 'Display name must be at least 2 characters')
    .max(50, 'Display name must be less than 50 characters'),
  role: z.enum(['FAN', 'CREATOR']).default('FAN'),
})

// User login schema
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

// Creator profile update schema
export const updateCreatorProfileSchema = z.object({
  worldName: z.string().min(2).max(100).optional(),
  tagline: z.string().max(200).optional(),
  bio: z.string().max(5000).optional(),
  tags: z.array(z.string()).max(10).optional(),
  subscriptionPrice: z.number().int().min(0).optional(),
  banner: z.string().url().optional(),
  avatar: z.string().url().optional(),
  isLive: z.boolean().optional(),
  liveStreamUrl: z.string().url().optional().nullable(),
  liveStreamPlatform: z.enum(['TWITCH', 'YOUTUBE', 'CUSTOM']).optional().nullable(),
  twitterHandle: z.string().max(50).optional().nullable(),
  discordLink: z.string().url().optional().nullable(),
  instagramHandle: z.string().max(50).optional().nullable(),
  allowTips: z.boolean().optional(),
  allowCustomRequests: z.boolean().optional(),
  customRequestBasePrice: z.number().int().min(100).optional(),
})

// Post creation schema
export const createPostSchema = z.object({
  type: z.enum(['TEXT', 'IMAGE', 'VIDEO', 'AUDIO']),
  visibility: z.enum(['PUBLIC', 'SUBSCRIBERS_ONLY', 'PAID_UNLOCK']),
  title: z.string().max(200).optional(),
  content: z.string().min(1, 'Content is required'),
  priceInCents: z.number().int().min(100).optional(),
  previewText: z.string().max(500).optional(),
  previewMedia: z.string().url().optional(),
  mediaUrls: z.array(z.string().url()).max(10).optional(),
})

// Tip creation schema
export const createTipSchema = z.object({
  amountInCents: z
    .number()
    .int()
    .min(100, 'Minimum tip is $1.00')
    .max(1000000, 'Maximum tip is $10,000.00'),
  message: z.string().max(500).optional(),
  paymentMethodId: z.string().min(1, 'Payment method is required'),
})

// Custom request creation schema
export const createCustomRequestSchema = z.object({
  title: z.string().min(5).max(200),
  description: z.string().min(20).max(5000),
  offeredPriceInCents: z.number().int().min(100),
  paymentMethodId: z.string().min(1, 'Payment method is required'),
})

// AI music generation schema
export const generateMusicSchema = z.object({
  prompt: z
    .string()
    .min(10, 'Prompt must be at least 10 characters')
    .max(500, 'Prompt must be less than 500 characters'),
  style: z.string().max(50).optional(),
  duration: z.number().int().min(10).max(600).default(180), // 10s to 10min, default 3min
})

// Message creation schema
export const createMessageSchema = z.object({
  content: z.string().min(1).max(5000),
  attachmentUrl: z.string().url().optional(),
})

// Comment creation schema
export const createCommentSchema = z.object({
  content: z.string().min(1).max(1000),
})

// Pagination schema
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

// Query string helpers
export function validateQueryParams<T extends z.ZodTypeAny>(
  schema: T,
  params: Record<string, any>
): z.infer<T> | null {
  try {
    return schema.parse(params)
  } catch {
    return null
  }
}

export function validateBody<T extends z.ZodTypeAny>(
  schema: T,
  body: unknown
): { success: true; data: z.infer<T> } | { success: false; errors: Record<string, string[]> } {
  const result = schema.safeParse(body)

  if (result.success) {
    return { success: true, data: result.data }
  }

  const errors: Record<string, string[]> = {}
  result.error.errors.forEach((err) => {
    const path = err.path.join('.')
    if (!errors[path]) errors[path] = []
    errors[path].push(err.message)
  })

  return { success: false, errors }
}
