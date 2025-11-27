// Type definitions
import { UserRole } from '@prisma/client'

export interface AuthUser {
  id: string
  email: string
  role: UserRole
  displayName: string | null
  avatar: string | null
}

export interface RequestContext {
  user?: AuthUser
}

// Extend NextRequest to include user context
export interface AuthenticatedRequest extends Request {
  user?: AuthUser
}
