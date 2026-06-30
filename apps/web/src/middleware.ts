import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// In-memory token bucket cache for Edge-compatible middleware
const ipCache = new Map<string, { tokens: number; lastRefill: number }>()

const RATE_LIMIT_CAPACITY = 100 // max burst tokens
const REFILL_RATE = 2           // tokens refilled per second
const REFILL_INTERVAL_MS = 1000 

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Apply rate limiting shield to API endpoints
  if (pathname.startsWith('/api')) {
    const ip = (request as any).ip || request.headers.get('x-forwarded-for') || '127.0.0.1'
    const now = Date.now()
    
    let bucket = ipCache.get(ip)
    
    if (!bucket) {
      bucket = { tokens: RATE_LIMIT_CAPACITY, lastRefill: now }
      ipCache.set(ip, bucket)
    } else {
      // Calculate token refills
      const elapsed = now - bucket.lastRefill
      if (elapsed > REFILL_INTERVAL_MS) {
        const refillAmount = Math.floor(elapsed / 1000) * REFILL_RATE
        bucket.tokens = Math.min(RATE_LIMIT_CAPACITY, bucket.tokens + refillAmount)
        bucket.lastRefill = now
      }
    }
    
    if (bucket.tokens <= 0) {
      return new NextResponse(
        JSON.stringify({ error: 'Too Many Requests', message: 'ChronoFlow API Shield: rate limit exceeded. Please back off.' }),
        { status: 429, headers: { 'Content-Type': 'application/json' } }
      )
    }
    
    bucket.tokens -= 1
    const response = NextResponse.next()
    response.headers.set('X-RateLimit-Limit', RATE_LIMIT_CAPACITY.toString())
    response.headers.set('X-RateLimit-Remaining', bucket.tokens.toString())
    return response
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: '/api/:path*',
}
