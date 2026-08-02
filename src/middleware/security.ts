import type { PayloadRequest } from 'payload'

// Security headers middleware
export async function securityHeaders(
  req: PayloadRequest,
  res: Response
): Promise<Response> {
  // Content Security Policy
  const cspHeader = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self'",
    "connect-src 'self'",
    "media-src 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ')

  // Security headers
  const headers = {
    'Content-Security-Policy': cspHeader,
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  }

  // Apply headers
  Object.entries(headers).forEach(([key, value]) => {
    res.headers.set(key, value)
  })

  return res
}

// Rate limiting
interface RateLimitStore {
  [key: string]: {
    count: number
    resetTime: number
  }
}

const rateLimitStore: RateLimitStore = {}

export async function rateLimit(
  req: PayloadRequest,
  options: {
    maxRequests?: number
    windowMs?: number
  } = {}
): Promise<{ allowed: boolean; retryAfter?: number }> {
  const maxRequests = options.maxRequests || 100
  const windowMs = options.windowMs || 60000 // 1 minute
  
  const identifier = getIPAddress(req) || 'unknown'
  const key = `${identifier}:${req.url}`
  const now = Date.now()
  
  // Clean expired entries
  if (rateLimitStore[key] && rateLimitStore[key].resetTime < now) {
    delete rateLimitStore[key]
  }
  
  // Initialize or increment
  if (!rateLimitStore[key]) {
    rateLimitStore[key] = {
      count: 1,
      resetTime: now + windowMs,
    }
    return { allowed: true }
  }
  
  if (rateLimitStore[key].count >= maxRequests) {
    const retryAfter = Math.ceil((rateLimitStore[key].resetTime - now) / 1000)
    return { allowed: false, retryAfter }
  }
  
  rateLimitStore[key].count++
  return { allowed: true }
}

// CORS configuration
export function corsHeaders(
  req: PayloadRequest,
  allowedOrigins: string[] = []
): Record<string, string> {
  const origin = req.headers.get('origin')
  
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
  }
  
  if (origin && (allowedOrigins.includes(origin) || allowedOrigins.includes('*'))) {
    headers['Access-Control-Allow-Origin'] = origin
  }
  
  return headers
}

// Request validation
export function validateRequest(
  req: PayloadRequest,
  requiredFields?: string[]
): { valid: boolean; error?: string } {
  // Check content type for POST/PUT
  if (['POST', 'PUT', 'PATCH'].includes(req.method || '')) {
    const contentType = req.headers.get('content-type')
    if (contentType && !contentType.includes('application/json')) {
      return { valid: false, error: 'Content-Type must be application/json' }
    }
  }
  
  return { valid: true }
}

// Input sanitization
export function sanitizeInput(input: string): string {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/data:/gi, '')
    .replace(/vbscript:/gi, '')
    .replace(/on\w+=/gi, '')
    .trim()
}

interface JWTClaims {
  exp?: number
  iat?: number
  sub?: string
  email?: string
  name?: string
  [key: string]: unknown
}

// JWT token validation helper
export async function validateToken(
  token: string,
  secret: string
): Promise<{ valid: boolean; payload?: JWTClaims }> {
  try {
    const [header, payload, signature] = token.split('.')
    
    if (!header || !payload || !signature) {
      return { valid: false }
    }
    
    // Decode payload
    const decodedPayload: JWTClaims = JSON.parse(
      Buffer.from(payload, 'base64').toString('utf-8')
    )
    
    // Check expiration
    if (decodedPayload.exp && Date.now() >= decodedPayload.exp * 1000) {
      return { valid: false }
    }
    
    return { valid: true, payload: decodedPayload }
  } catch {
    return { valid: false }
  }
}

// Get IP address from request
export function getIPAddress(req: PayloadRequest): string | null {
  const headers = req.headers
  const xForwardedFor = headers.get('x-forwarded-for')
  if (xForwardedFor) {
    // Get the first IP in the chain
    return xForwardedFor.split(',')[0].trim()
  }
  
  // In development or when running locally
  return null
}

// API key validation
export function validateApiKey(
  req: PayloadRequest,
  validKeys: string[]
): boolean {
  const apiKey = req.headers.get('x-api-key')
  return apiKey ? validKeys.includes(apiKey) : false
}
