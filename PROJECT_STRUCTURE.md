# Fanora MVP - Project Structure

## 📁 Directory Overview

```
fanora-mvp/
├── prisma/
│   ├── schema.prisma          # Database schema (see ../schema.prisma)
│   ├── migrations/            # Database migrations
│   └── seed.ts                # Seed data for development
│
├── public/                    # Static assets
│   ├── images/
│   └── icons/
│
├── src/
│   ├── app/                   # Next.js 14 App Router
│   │   ├── (auth)/            # Auth routes (grouped)
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   └── register/
│   │   │       └── page.tsx
│   │   │
│   │   ├── (public)/          # Public routes
│   │   │   ├── worlds/        # Creator discovery
│   │   │   │   ├── page.tsx   # List all creators
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx  # Individual creator world
│   │   │   └── live/
│   │   │       └── page.tsx   # Live creators directory
│   │   │
│   │   ├── (fan)/             # Fan-only routes
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx   # Fan's subscriptions & feed
│   │   │   └── messages/
│   │   │       └── page.tsx   # Fan's DMs
│   │   │
│   │   ├── (creator)/         # Creator-only routes
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx   # Creator analytics
│   │   │   ├── music-lab/
│   │   │   │   └── page.tsx   # AI music generation
│   │   │   └── settings/
│   │   │       └── page.tsx   # World customization
│   │   │
│   │   ├── api/               # API routes (REST endpoints)
│   │   │   ├── auth/
│   │   │   │   ├── register/
│   │   │   │   │   └── route.ts
│   │   │   │   ├── login/
│   │   │   │   │   └── route.ts
│   │   │   │   ├── logout/
│   │   │   │   │   └── route.ts
│   │   │   │   └── me/
│   │   │   │       └── route.ts
│   │   │   │
│   │   │   ├── creators/
│   │   │   │   ├── route.ts         # GET /api/creators (list)
│   │   │   │   ├── [id]/
│   │   │   │   │   ├── route.ts     # GET/PUT /api/creators/:id
│   │   │   │   │   ├── posts/
│   │   │   │   │   │   └── route.ts
│   │   │   │   │   ├── tip/
│   │   │   │   │   │   └── route.ts
│   │   │   │   │   ├── subscribe/
│   │   │   │   │   │   └── route.ts
│   │   │   │   │   ├── requests/
│   │   │   │   │   │   └── route.ts
│   │   │   │   │   └── tracks/
│   │   │   │   │       └── route.ts
│   │   │   │
│   │   │   ├── posts/
│   │   │   │   ├── route.ts         # POST /api/posts
│   │   │   │   └── [id]/
│   │   │   │       ├── route.ts     # GET/DELETE /api/posts/:id
│   │   │   │       ├── unlock/
│   │   │   │       │   └── route.ts
│   │   │   │       └── comments/
│   │   │   │           └── route.ts
│   │   │   │
│   │   │   ├── subscriptions/
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts     # DELETE /api/subscriptions/:id
│   │   │   │
│   │   │   ├── me/
│   │   │   │   ├── subscriptions/
│   │   │   │   │   └── route.ts
│   │   │   │   └── requests/
│   │   │   │       └── route.ts
│   │   │   │
│   │   │   ├── ai/
│   │   │   │   ├── generateTrack/
│   │   │   │   │   └── route.ts
│   │   │   │   └── tracks/
│   │   │   │       └── [id]/
│   │   │   │           └── route.ts
│   │   │   │
│   │   │   ├── messages/
│   │   │   │   ├── threads/
│   │   │   │   │   └── route.ts     # GET/POST message threads
│   │   │   │   └── [threadId]/
│   │   │   │       ├── route.ts     # GET messages, POST new message
│   │   │   │       └── read/
│   │   │   │           └── route.ts
│   │   │   │
│   │   │   ├── requests/
│   │   │   │   └── [id]/
│   │   │   │       ├── accept/
│   │   │   │       │   └── route.ts
│   │   │   │       ├── decline/
│   │   │   │       │   └── route.ts
│   │   │   │       └── complete/
│   │   │   │           └── route.ts
│   │   │   │
│   │   │   └── webhooks/
│   │   │       └── stripe/
│   │   │           └── route.ts
│   │   │
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Homepage
│   │   └── globals.css        # Global styles
│   │
│   ├── components/            # React components
│   │   ├── ui/                # Reusable UI primitives (Radix-based)
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── input.tsx
│   │   │   ├── avatar.tsx
│   │   │   └── ...
│   │   │
│   │   ├── creator/           # Creator-specific components
│   │   │   ├── WorldHeader.tsx
│   │   │   ├── PostCard.tsx
│   │   │   ├── SubscribeButton.tsx
│   │   │   └── TipModal.tsx
│   │   │
│   │   ├── fan/               # Fan-specific components
│   │   │   ├── FeedItem.tsx
│   │   │   └── SubscriptionCard.tsx
│   │   │
│   │   └── shared/            # Shared components
│   │       ├── Header.tsx
│   │       ├── Footer.tsx
│   │       └── Navbar.tsx
│   │
│   ├── services/              # Business logic layer
│   │   ├── auth.service.ts    # AuthService
│   │   ├── creator.service.ts # CreatorWorldService
│   │   ├── content.service.ts # ContentService
│   │   ├── payment.service.ts # PaymentService
│   │   ├── ai.service.ts      # AIService
│   │   ├── stream.service.ts  # StreamService
│   │   └── message.service.ts # MessageService
│   │
│   ├── lib/                   # Utilities & helpers
│   │   ├── prisma.ts          # Prisma client singleton
│   │   ├── auth.ts            # Auth utilities (JWT, bcrypt)
│   │   ├── utils.ts           # General utilities
│   │   ├── api-response.ts    # API response helpers
│   │   └── validations.ts     # Zod schemas
│   │
│   ├── types/                 # TypeScript types
│   │   └── index.ts           # Shared types
│   │
│   └── middleware.ts          # Next.js middleware (auth)
│
├── .env.example               # Environment variables template
├── .gitignore
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

---

## 🎯 Key Architectural Patterns

### 1. **App Router (Next.js 14)**
- Server Components by default (better performance, SEO)
- Client Components only when needed (interactivity)
- Route groups `(auth)`, `(public)`, `(fan)`, `(creator)` for organization

### 2. **Service Layer Pattern**
All business logic lives in `src/services/`:
```typescript
// Example: ContentService
class ContentService {
  async createPost(creatorId, data) { /* ... */ }
  async getPostById(postId, viewerId?) { /* ... */ }
  async canUserAccessPost(postId, userId) { /* ... */ }
}
```

API routes are thin controllers that:
1. Validate input (Zod schemas)
2. Call service methods
3. Return formatted responses

### 3. **Data Access via Prisma**
- Single Prisma client instance (`src/lib/prisma.ts`)
- Services use Prisma for all database operations
- Type-safe queries

### 4. **Middleware-Based Authentication**
- `src/middleware.ts` intercepts all `/api/*` requests
- Verifies JWT tokens
- Attaches user info to request headers
- API routes access user via headers

---

## 🔄 Data Flow Example

### Creating a Post (Creator)

```
1. Creator fills out form on /creator/dashboard
   ↓
2. Client: POST /api/posts
   {
     type: "IMAGE",
     visibility: "SUBSCRIBERS_ONLY",
     content: "Check this out!",
     mediaUrls: ["https://..."]
   }
   ↓
3. Middleware:
   - Verifies JWT token
   - Confirms user.role === "CREATOR"
   - Attaches user ID to headers
   ↓
4. API Route Handler: /api/posts/route.ts
   - Validates request body (Zod schema)
   - Calls ContentService.createPost(userId, data)
   ↓
5. ContentService:
   - Creates Post record in DB
   - Creates Media records
   - Updates creator's postCount
   - Returns post data
   ↓
6. API Route:
   - Returns JSON response (201 Created)
   ↓
7. Client:
   - Updates UI with new post
   - Shows success toast
```

### Viewing a Locked Post (Fan)

```
1. Fan visits /worlds/luna-dreamscape
   ↓
2. Page loads creator's posts via: GET /api/creators/luna-dreamscape/posts
   ↓
3. ContentService.getCreatorPosts(creatorId, viewerId):
   - Fetches all posts
   - For each post:
     * If PUBLIC: return full content
     * If SUBSCRIBERS_ONLY:
       - Check if viewer has active subscription
       - If yes: return full content
       - If no: return preview only
     * If PAID_UNLOCK:
       - Check if viewer has purchased unlock
       - If yes: return full content
       - If no: return preview + price
   ↓
4. UI renders:
   - Unlocked posts: full content
   - Locked posts: blurred preview + "Unlock for $4.99" button
```

---

## 🛠️ Development Workflow

### Setup
```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database URL and secrets

# Set up database
npm run db:push        # Push schema to DB (dev)
npm run db:generate    # Generate Prisma Client
npm run db:seed        # Seed with test data

# Start dev server
npm run dev            # Runs on http://localhost:3000
```

### Common Commands
```bash
npm run dev            # Start development server
npm run build          # Build for production
npm run start          # Start production server
npm run lint           # Lint code
npm run type-check     # Check TypeScript types

npm run db:migrate     # Create migration (production)
npm run db:studio      # Open Prisma Studio (DB GUI)

npm test               # Run tests
npm run test:ui        # Run tests with UI
```

---

## 📦 Key Dependencies

| Package | Purpose |
|---------|---------|
| `next` | React framework with App Router |
| `react` | UI library |
| `@prisma/client` | Database ORM |
| `@tanstack/react-query` | Data fetching & caching |
| `zod` | Schema validation |
| `jsonwebtoken` | JWT authentication |
| `bcrypt` | Password hashing |
| `stripe` | Payment processing |
| `tailwindcss` | Utility-first CSS |
| `@radix-ui/*` | Accessible UI primitives |
| `lucide-react` | Icon library |

---

## 🚀 Deployment Checklist

### Environment Variables (Production)
- [ ] `DATABASE_URL` (PostgreSQL connection string)
- [ ] `NEXTAUTH_SECRET` (random secure string)
- [ ] `JWT_SECRET` (random secure string)
- [ ] `STRIPE_SECRET_KEY` (live key)
- [ ] `STRIPE_WEBHOOK_SECRET` (webhook signing secret)
- [ ] `S3_*` variables (storage credentials)
- [ ] `RESEND_API_KEY` (email)
- [ ] `NODE_ENV=production`

### Database
- [ ] Run migrations: `npm run db:migrate`
- [ ] Set up connection pooling (PgBouncer)
- [ ] Enable automated backups

### Vercel Deployment
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

---

## 🧪 Testing Strategy

### Unit Tests (`src/services/*.test.ts`)
Test business logic in services:
- `ContentService.canUserAccessPost()`
- `PaymentService.processTip()`
- Utility functions in `src/lib/`

### Integration Tests
Test API routes end-to-end:
- POST /api/posts → creates post in DB
- POST /api/creators/:id/subscribe → creates subscription

### E2E Tests (Playwright)
Critical user flows:
- Sign up → Become creator → Create post
- Sign up as fan → Subscribe → View locked content

---

## 📝 Code Style Guide

### Naming Conventions
- **Files**: `kebab-case.tsx`
- **Components**: `PascalCase`
- **Functions/variables**: `camelCase`
- **Constants**: `UPPER_SNAKE_CASE`
- **Types/Interfaces**: `PascalCase`

### Component Structure
```typescript
// Imports
import { ... } from '...'

// Types
interface ComponentProps {
  ...
}

// Component
export function ComponentName({ props }: ComponentProps) {
  // Hooks
  const [state, setState] = useState()

  // Handlers
  const handleClick = () => { ... }

  // Render
  return (
    <div>...</div>
  )
}
```

### Service Structure
```typescript
// src/services/example.service.ts
import { prisma } from '@/lib/prisma'

export class ExampleService {
  // Public methods
  static async publicMethod() {
    return this.privateMethod()
  }

  // Private helpers
  private static async privateMethod() {
    // Implementation
  }
}
```

---

## 🔒 Security Notes

### Authentication
- Passwords hashed with bcrypt (12 rounds)
- JWT tokens in httpOnly cookies (prevents XSS)
- Middleware validates all protected routes

### Authorization
- Row-level checks in services (user can only access own data)
- Role-based access control (CREATOR, FAN, ADMIN)

### Input Validation
- All API inputs validated with Zod schemas
- Sanitize user-generated content before rendering

### Payment Security
- Never store credit card numbers
- Use Stripe Elements for PCI compliance
- Verify webhook signatures
- Idempotency keys for all payment operations

---

**This structure provides a solid foundation for building the Fanora MVP while maintaining clean separation of concerns and scalability for future growth.**
