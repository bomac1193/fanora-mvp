# Fanora MVP - Extension Guide & Assumptions

This document explains the assumptions made in the MVP, what has been mocked/stubbed, and how to extend the platform with real integrations.

---

## 🎯 MVP Assumptions

### What's Included (Fully Functional)

✅ **Core Architecture**
- Next.js 14 App Router with TypeScript
- PostgreSQL database via Prisma ORM
- JWT-based authentication
- RESTful API design
- Responsive UI with Tailwind CSS

✅ **User Management**
- Registration and login (email/password)
- Role-based access control (Fan, Creator, Admin)
- User profiles with avatars and bios

✅ **Creator Worlds**
- Creator profile pages with customization
- Tags, social links, subscription pricing
- Live status toggle

✅ **Content System**
- Post creation (text, image, video, audio)
- Three visibility modes: Public, Subscribers-Only, Paid Unlock
- Media attachment support (URL-based)

✅ **Database Schema**
- Complete relational model for all features
- Proper indexes for performance
- Transaction logging

### What's Mocked/Stubbed (Needs Real Integration)

⚠️ **Payment Processing (Stripe)**
- Subscriptions create records directly in DB
- No actual Stripe API calls
- No webhook handling for payment events
- No payout system for creators

⚠️ **AI Music Generation**
- Mock implementation with simulated delays
- Returns fake audio URLs
- No actual AI API integration (Suno/Udio/etc.)

⚠️ **Live Streaming**
- Only stores stream URL in database
- No actual streaming infrastructure
- No viewer count tracking
- No VOD (video-on-demand) system

⚠️ **Media Storage**
- Assumes S3-compatible storage
- No actual upload implementation
- URLs are stored directly in database

⚠️ **Email System**
- No transactional email sending
- Email service (Resend) configured but not used

⚠️ **Real-Time Features**
- Message system uses polling (not WebSockets)
- No live notifications
- No real-time feed updates

---

## 🔌 Integration Guide

### 1. Stripe Payment Integration

#### Setup

```bash
npm install stripe
```

```typescript
// src/lib/stripe.ts
import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-11-20.acacia',
})
```

#### Subscription Flow

**Step 1: Create Subscription Checkout Session**

Replace the mocked subscription in `src/app/api/creators/[slug]/subscribe/route.ts`:

```typescript
import { stripe } from '@/lib/stripe'

// Create Stripe checkout session
const session = await stripe.checkout.sessions.create({
  mode: 'subscription',
  customer_email: userEmail,
  line_items: [
    {
      price_data: {
        currency: 'usd',
        product_data: {
          name: `${creator.worldName} Subscription`,
          description: creator.tagline || undefined,
        },
        unit_amount: creator.subscriptionPrice,
        recurring: {
          interval: 'month',
        },
      },
      quantity: 1,
    },
  ],
  metadata: {
    fanId: userId,
    creatorId: creator.id,
  },
  success_url: `${process.env.NEXT_PUBLIC_APP_URL}/worlds/${creator.slug}?subscribed=true`,
  cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/worlds/${creator.slug}`,
})

return successResponse({ checkoutUrl: session.url })
```

**Step 2: Handle Webhook Events**

Implement `src/app/api/webhooks/stripe/route.ts`:

```typescript
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import { headers } from 'next/headers'

export async function POST(request: Request) {
  const body = await request.text()
  const signature = headers().get('stripe-signature')!

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err) {
    return new Response(`Webhook Error: ${err.message}`, { status: 400 })
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session

      if (session.mode === 'subscription') {
        const { fanId, creatorId } = session.metadata!

        // Create subscription record
        await prisma.subscription.create({
          data: {
            fanId,
            creatorId,
            status: 'ACTIVE',
            priceInCents: session.amount_total!,
            stripeSubscriptionId: session.subscription as string,
            stripeCustomerId: session.customer as string,
            currentPeriodStart: new Date(),
            currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          },
        })

        // Update creator subscriber count
        await prisma.creatorProfile.update({
          where: { id: creatorId },
          data: { subscriberCount: { increment: 1 } },
        })
      }
      break
    }

    case 'customer.subscription.updated': {
      const subscription = event.data.object as Stripe.Subscription

      await prisma.subscription.update({
        where: { stripeSubscriptionId: subscription.id },
        data: {
          status: subscription.status === 'active' ? 'ACTIVE' : 'PAST_DUE',
          currentPeriodStart: new Date(subscription.current_period_start * 1000),
          currentPeriodEnd: new Date(subscription.current_period_end * 1000),
        },
      })
      break
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription

      await prisma.subscription.update({
        where: { stripeSubscriptionId: subscription.id },
        data: {
          status: 'CANCELED',
          canceledAt: new Date(),
        },
      })
      break
    }
  }

  return new Response(JSON.stringify({ received: true }), { status: 200 })
}
```

**Step 3: Configure Stripe Webhook**

```bash
# In Stripe Dashboard
1. Go to Developers → Webhooks
2. Add endpoint: https://yourdomain.com/api/webhooks/stripe
3. Select events:
   - checkout.session.completed
   - customer.subscription.updated
   - customer.subscription.deleted
   - invoice.payment_succeeded
   - invoice.payment_failed
4. Copy webhook signing secret to .env (STRIPE_WEBHOOK_SECRET)
```

#### One-Time Payments (Tips, PPV Unlocks)

```typescript
// src/app/api/creators/[slug]/tip/route.ts
import { stripe } from '@/lib/stripe'

const paymentIntent = await stripe.paymentIntents.create({
  amount: amountInCents,
  currency: 'usd',
  metadata: {
    type: 'tip',
    fanId: userId,
    creatorId: creator.id,
  },
})

// Return client secret to frontend
return successResponse({ clientSecret: paymentIntent.client_secret })
```

**Frontend (Stripe Elements)**:

```typescript
// Use @stripe/stripe-js and @stripe/react-stripe-js
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

function TipModal({ creatorId }: { creatorId: string }) {
  const [clientSecret, setClientSecret] = useState('')

  // Fetch client secret from your API
  useEffect(() => {
    fetch(`/api/creators/${creatorId}/tip`, {
      method: 'POST',
      body: JSON.stringify({ amountInCents: 500 }),
    })
      .then((res) => res.json())
      .then((data) => setClientSecret(data.clientSecret))
  }, [])

  return (
    <Elements stripe={stripePromise} options={{ clientSecret }}>
      <PaymentForm />
    </Elements>
  )
}
```

---

### 2. AI Music Integration (Suno/Udio)

Replace mock implementation in `src/app/api/ai/generateTrack/route.ts`:

```typescript
// Option A: Suno API
import { Configuration, OpenAIApi } from 'openai' // Suno uses OpenAI-compatible API

const suno = new OpenAIApi(
  new Configuration({
    apiKey: process.env.AI_MUSIC_API_KEY,
    basePath: 'https://api.suno.ai/v1',
  })
)

export async function POST(request: NextRequest) {
  // ... validation ...

  // Create track record
  const track = await prisma.aIMusicTrack.create({
    data: {
      creatorId: userId,
      prompt,
      style,
      duration,
      title: generateTitleFromPrompt(prompt),
      status: 'GENERATING',
    },
  })

  // Call Suno API (async job)
  try {
    const response = await suno.createCompletion({
      model: 'music-generation-v1',
      prompt: `${style} music: ${prompt}`,
      max_tokens: duration * 10, // Rough conversion
    })

    // Suno returns a job ID, poll for completion
    const jobId = response.data.id

    // Option 1: Poll in background worker (recommended)
    await enqueueJob('poll-ai-music', { trackId: track.id, jobId })

    // Option 2: Use webhook if Suno supports it
    // Suno will call /api/webhooks/suno with completion data
  } catch (error) {
    await prisma.aIMusicTrack.update({
      where: { id: track.id },
      data: { status: 'FAILED' },
    })
  }

  return successResponse({ track }, 202)
}
```

**Background Worker (BullMQ + Redis)**:

```typescript
// src/workers/ai-music.worker.ts
import { Queue, Worker } from 'bullmq'
import { prisma } from '@/lib/prisma'

const aiMusicQueue = new Queue('ai-music', {
  connection: {
    host: process.env.REDIS_HOST,
    port: parseInt(process.env.REDIS_PORT || '6379'),
  },
})

new Worker(
  'ai-music',
  async (job) => {
    const { trackId, jobId } = job.data

    // Poll Suno API for completion
    const result = await suno.getJobStatus(jobId)

    if (result.status === 'completed') {
      // Upload audio file to S3
      const audioUrl = await uploadToS3(result.audioData, `tracks/${trackId}.mp3`)

      // Update track record
      await prisma.aIMusicTrack.update({
        where: { id: trackId },
        data: {
          status: 'COMPLETED',
          audioUrl,
          waveformData: JSON.stringify(result.waveform),
        },
      })
    } else if (result.status === 'failed') {
      await prisma.aIMusicTrack.update({
        where: { id: trackId },
        data: { status: 'FAILED' },
      })
    } else {
      // Still processing, retry in 5 seconds
      throw new Error('Still processing')
    }
  },
  {
    connection: {
      host: process.env.REDIS_HOST,
      port: parseInt(process.env.REDIS_PORT || '6379'),
    },
    autorun: true,
  }
)
```

---

### 3. Live Streaming Integration

#### Option A: Embed Third-Party Streams (Twitch, YouTube)

**Already implemented in MVP** - creators provide embed URL.

**Enhancement: Fetch live status from API**:

```typescript
// src/lib/stream.ts
export async function getTwitchStreamStatus(username: string): Promise<boolean> {
  const res = await fetch(
    `https://api.twitch.tv/helix/streams?user_login=${username}`,
    {
      headers: {
        'Client-ID': process.env.TWITCH_CLIENT_ID!,
        Authorization: `Bearer ${process.env.TWITCH_ACCESS_TOKEN!}`,
      },
    }
  )

  const data = await res.json()
  return data.data.length > 0 // Stream is live if data exists
}

// Run this periodically (cron job) to update isLive status
async function updateLiveStatuses() {
  const creators = await prisma.creatorProfile.findMany({
    where: { liveStreamPlatform: 'TWITCH' },
  })

  for (const creator of creators) {
    if (creator.twitterHandle) { // Reuse field or add twitchUsername
      const isLive = await getTwitchStreamStatus(creator.twitterHandle)

      await prisma.creatorProfile.update({
        where: { id: creator.id },
        data: { isLive },
      })
    }
  }
}
```

#### Option B: Native Streaming (WebRTC)

For advanced use case, integrate with:

- **Agora.io** (WebRTC streaming service)
- **Mux** (Video streaming infrastructure)
- **100ms** (Live video SDK)

**Example with Mux**:

```typescript
// src/lib/mux.ts
import Mux from '@mux/mux-node'

const mux = new Mux(process.env.MUX_TOKEN_ID!, process.env.MUX_TOKEN_SECRET!)

export async function createLiveStream(creatorId: string) {
  const stream = await mux.video.liveStreams.create({
    playback_policy: ['public'],
    new_asset_settings: {
      playback_policy: ['public'],
    },
  })

  // Save stream keys to database
  await prisma.creatorProfile.update({
    where: { id: creatorId },
    data: {
      liveStreamUrl: stream.playback_ids![0].id,
      // Store stream_key securely (encrypted)
    },
  })

  return {
    streamKey: stream.stream_key,
    playbackUrl: `https://stream.mux.com/${stream.playback_ids![0].id}.m3u8`,
  }
}
```

**OBS Configuration**:

```
Stream Server: rtmps://global-live.mux.com:443/app
Stream Key: [from createLiveStream]
```

---

### 4. Media Storage (S3)

#### Setup AWS S3

```bash
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
```

```typescript
// src/lib/s3.ts
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

const s3Client = new S3Client({
  region: process.env.S3_REGION!,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID!,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
  },
})

// Generate presigned upload URL (client uploads directly to S3)
export async function generateUploadUrl(
  filename: string,
  contentType: string
): Promise<string> {
  const key = `uploads/${Date.now()}-${filename}`

  const command = new PutObjectCommand({
    Bucket: process.env.S3_BUCKET_NAME!,
    Key: key,
    ContentType: contentType,
  })

  const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 })

  return uploadUrl
}

// Get public URL after upload
export function getPublicUrl(key: string): string {
  return `https://${process.env.S3_BUCKET_NAME}.s3.${process.env.S3_REGION}.amazonaws.com/${key}`
}
```

**API Route for Upload**:

```typescript
// src/app/api/media/upload/route.ts
import { generateUploadUrl } from '@/lib/s3'

export async function POST(request: NextRequest) {
  const { filename, contentType } = await request.json()

  const uploadUrl = await generateUploadUrl(filename, contentType)

  return successResponse({ uploadUrl })
}
```

**Frontend Upload Flow**:

```typescript
async function uploadFile(file: File) {
  // 1. Get presigned URL
  const res = await fetch('/api/media/upload', {
    method: 'POST',
    body: JSON.stringify({
      filename: file.name,
      contentType: file.type,
    }),
  })
  const { uploadUrl } = await res.json()

  // 2. Upload directly to S3
  await fetch(uploadUrl, {
    method: 'PUT',
    body: file,
    headers: {
      'Content-Type': file.type,
    },
  })

  // 3. Extract public URL from presigned URL
  const publicUrl = uploadUrl.split('?')[0]

  // 4. Use public URL in post creation
  return publicUrl
}
```

---

### 5. Email Integration (Resend)

```bash
npm install resend
```

```typescript
// src/lib/email.ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendWelcomeEmail(email: string, displayName: string) {
  await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to: email,
    subject: 'Welcome to Fanora!',
    html: `
      <h1>Welcome, ${displayName}!</h1>
      <p>Thank you for joining Fanora. Start exploring creator worlds today!</p>
    `,
  })
}

export async function sendSubscriptionConfirmation(
  email: string,
  creatorName: string,
  amount: number
) {
  await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to: email,
    subject: `Subscription Confirmed: ${creatorName}`,
    html: `
      <h1>Subscription Confirmed!</h1>
      <p>You're now subscribed to ${creatorName} for ${formatCurrency(amount)}/month.</p>
    `,
  })
}
```

---

### 6. Real-Time Features (WebSockets)

#### Option A: Pusher (Managed Service)

```bash
npm install pusher pusher-js
```

```typescript
// src/lib/pusher.ts
import Pusher from 'pusher'

export const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID!,
  key: process.env.NEXT_PUBLIC_PUSHER_KEY!,
  secret: process.env.PUSHER_SECRET!,
  cluster: process.env.PUSHER_CLUSTER!,
  useTLS: true,
})

// Trigger new message event
export async function broadcastNewMessage(threadId: string, message: any) {
  await pusher.trigger(`thread-${threadId}`, 'new-message', message)
}
```

**Frontend**:

```typescript
// Use Pusher client
import Pusher from 'pusher-js'

const pusher = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
})

const channel = pusher.subscribe(`thread-${threadId}`)
channel.bind('new-message', (data) => {
  // Update UI with new message
  addMessageToThread(data)
})
```

#### Option B: Socket.io (Self-Hosted)

```bash
npm install socket.io socket.io-client
```

```typescript
// src/lib/socket.ts (Next.js custom server required)
import { Server } from 'socket.io'

export function initSocketServer(server) {
  const io = new Server(server)

  io.on('connection', (socket) => {
    socket.on('join-thread', (threadId) => {
      socket.join(`thread-${threadId}`)
    })

    socket.on('send-message', async ({ threadId, content }) => {
      // Save message to DB
      const message = await createMessage(threadId, content)

      // Broadcast to thread
      io.to(`thread-${threadId}`).emit('new-message', message)
    })
  })

  return io
}
```

---

## 🚀 Performance Optimization

### 1. Database Query Optimization

**Add Indexes** (already in schema, verify after deployment):

```sql
-- Check query performance
EXPLAIN ANALYZE SELECT * FROM "Post" WHERE "creatorId" = 'xyz' ORDER BY "createdAt" DESC LIMIT 20;

-- Add missing indexes if needed
CREATE INDEX CONCURRENTLY idx_custom ON "Table"("column");
```

**Use Prisma Query Optimization**:

```typescript
// Bad: N+1 query problem
const posts = await prisma.post.findMany()
for (const post of posts) {
  const creator = await prisma.user.findUnique({ where: { id: post.creatorId } })
}

// Good: Include relation
const posts = await prisma.post.findMany({
  include: {
    creator: {
      select: {
        displayName: true,
        avatar: true,
      },
    },
  },
})
```

### 2. Caching with Redis

```bash
npm install ioredis
```

```typescript
// src/lib/redis.ts
import Redis from 'ioredis'

export const redis = new Redis(process.env.REDIS_URL!)

// Cache creator profile
export async function getCachedCreatorProfile(slug: string) {
  const cached = await redis.get(`creator:${slug}`)

  if (cached) {
    return JSON.parse(cached)
  }

  const creator = await prisma.creatorProfile.findUnique({ where: { slug } })

  if (creator) {
    await redis.setex(`creator:${slug}`, 3600, JSON.stringify(creator)) // Cache 1 hour
  }

  return creator
}
```

### 3. Rate Limiting

```bash
npm install @upstash/ratelimit @upstash/redis
```

```typescript
// src/lib/rate-limit.ts
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '10 s'), // 10 requests per 10 seconds
})

export async function checkRateLimit(identifier: string): Promise<boolean> {
  const { success } = await ratelimit.limit(identifier)
  return success
}
```

---

## 🧪 Testing Extensions

### Unit Tests (Vitest)

```typescript
// src/services/__tests__/content.service.test.ts
import { describe, it, expect } from 'vitest'
import { ContentService } from '@/services/content.service'

describe('ContentService', () => {
  it('should create a post', async () => {
    const post = await ContentService.createPost('creator123', {
      type: 'TEXT',
      content: 'Test post',
      visibility: 'PUBLIC',
    })

    expect(post).toBeDefined()
    expect(post.content).toBe('Test post')
  })
})
```

### E2E Tests (Playwright)

```typescript
// tests/e2e/subscribe.spec.ts
import { test, expect } from '@playwright/test'

test('fan can subscribe to creator', async ({ page }) => {
  await page.goto('/login')
  await page.fill('input[name="email"]', 'fan@test.com')
  await page.fill('input[name="password"]', 'password123')
  await page.click('button[type="submit"]')

  await page.goto('/worlds/luna-dreamscape')
  await page.click('text=Subscribe')

  // Fill payment details (test mode)
  // ...

  await expect(page.locator('text=Subscribed')).toBeVisible()
})
```

---

## 📊 Monitoring & Analytics

### Sentry (Error Tracking)

```bash
npm install @sentry/nextjs
```

```typescript
// sentry.client.config.ts
import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: 1.0,
})
```

### PostHog (Product Analytics)

```bash
npm install posthog-js
```

```typescript
// src/lib/analytics.ts
import posthog from 'posthog-js'

if (typeof window !== 'undefined') {
  posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  })
}

export function trackEvent(event: string, properties?: Record<string, any>) {
  posthog.capture(event, properties)
}
```

---

## 🎯 Summary Checklist

### Immediate (MVP → Production)

- [ ] Integrate Stripe for real payments
- [ ] Set up S3 for media storage
- [ ] Implement email notifications (Resend)
- [ ] Add basic error tracking (Sentry)
- [ ] Set up production database (Vercel Postgres / Railway)
- [ ] Configure environment variables

### Short-Term (Post-Launch)

- [ ] Integrate AI music API (Suno/Udio)
- [ ] Add Redis caching for performance
- [ ] Implement rate limiting
- [ ] Set up monitoring and alerting
- [ ] Add WebSockets for real-time messaging

### Long-Term (Scaling)

- [ ] Split into microservices (Payment, AI, Media)
- [ ] Implement CDN for media delivery
- [ ] Add recommendation algorithm
- [ ] Build mobile apps (React Native)
- [ ] Creator payout system
- [ ] Advanced analytics dashboard

---

**This guide provides clear paths to replace all mocked functionality with production-ready integrations. Start with Stripe and S3, then add AI and real-time features as the platform grows.**
