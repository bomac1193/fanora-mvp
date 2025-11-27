// API response helpers
import { NextResponse } from 'next/server'

export interface ApiError {
  error: string
  message: string
  details?: Record<string, any>
}

// Success response
export function successResponse<T>(data: T, status: number = 200): NextResponse {
  return NextResponse.json(data, { status })
}

// Error response
export function errorResponse(
  error: string,
  message: string,
  status: number = 400,
  details?: Record<string, any>
): NextResponse {
  const body: ApiError = { error, message }
  if (details) body.details = details
  return NextResponse.json(body, { status })
}

// Common error responses
export const ApiErrors = {
  // 400 Bad Request
  badRequest: (message: string = 'Invalid request data', details?: Record<string, any>) =>
    errorResponse('Bad Request', message, 400, details),

  // 401 Unauthorized
  unauthorized: (message: string = 'Authentication required') =>
    errorResponse('Unauthorized', message, 401),

  // 403 Forbidden
  forbidden: (message: string = 'Insufficient permissions') =>
    errorResponse('Forbidden', message, 403),

  // 404 Not Found
  notFound: (resource: string = 'Resource') =>
    errorResponse('Not Found', `${resource} not found`, 404),

  // 409 Conflict
  conflict: (message: string = 'Resource already exists') =>
    errorResponse('Conflict', message, 409),

  // 429 Too Many Requests
  tooManyRequests: (message: string = 'Rate limit exceeded', retryAfter?: number) =>
    errorResponse('Too Many Requests', message, 429, { retryAfter }),

  // 500 Internal Server Error
  internal: (message: string = 'An unexpected error occurred') =>
    errorResponse('Internal Server Error', message, 500),
}

// Validation error response
export function validationError(errors: Record<string, string[]>): NextResponse {
  return errorResponse('Validation Error', 'Invalid input data', 400, { errors })
}

// Pagination metadata type
export interface PaginationMeta {
  page: number
  limit: number
  total: number
  pages: number
}

// Paginated response
export function paginatedResponse<T>(
  data: T[],
  pagination: PaginationMeta,
  dataKey: string = 'data'
): NextResponse {
  return NextResponse.json({
    [dataKey]: data,
    pagination,
  })
}
