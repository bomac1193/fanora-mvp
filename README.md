# Fanora MVP

> **Not Content. Worlds. Step Inside the Magic.**

Fanora is a fan-creator universe platform that combines creator monetization, AI-powered music generation, and immersive fan interactions into a single platform.

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm 9+
- PostgreSQL 15+
- Git

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd fanora-mvp

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Set up database
npm run db:push        # Push schema to DB
npm run db:generate    # Generate Prisma Client
npm run db:seed        # Seed with test data (optional)

# Start development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see the app.

---

## 📚 Documentation

- **[Architecture Plan](./FANORA_ARCHITECTURE.md)** - High-level system design and technical decisions
- **[API Specification](./FANORA_API_SPEC.md)** - Complete REST API documentation
- **[Database Schema](./schema.prisma)** - Prisma schema with all models and relations
- **[Project Structure](./PROJECT_STRUCTURE.md)** - Directory layout and code organization
- **[Extension Guide](./EXTENSION_GUIDE.md)** - How to integrate real services (Stripe, AI, etc.)

---

## 🎯 Features

### For Creators

- ✅ **Creator Worlds** - Customizable profile pages with branding, bio, and social links
- ✅ **Content Monetization** - Three visibility modes: Public, Subscribers-Only, Pay-Per-View
- ✅ **Subscriptions** - Monthly subscription pricing with auto-renewal (Stripe ready)
- ✅ **Tips** - Accept one-time tips from fans
- ✅ **Custom Requests** - Fans can request custom content with pricing
- ✅ **AI Music Lab** - Generate music tracks using AI prompts (mocked, ready for integration)
- ✅ **Live Streaming** - Embed Twitch/YouTube streams or go live natively
- ✅ **Analytics** - Track subscribers, earnings, and engagement (schema ready)

### For Fans

- ✅ **Discover Worlds** - Browse and search creator profiles by tags
- ✅ **Subscribe** - Monthly subscriptions to access exclusive content
- ✅ **Unlock Content** - Pay-per-view unlocks for premium posts
- ✅ **Direct Messaging** - Message creators directly
- ✅ **Comments** - Engage with posts via comments
- ✅ **Dashboard** - View subscriptions, feed, and activity

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | Next.js 14 (App Router) | React framework with server components |
| **Language** | TypeScript | Type safety and better DX |
| **Styling** | Tailwind CSS | Utility-first CSS |
| **UI Components** | Radix UI | Accessible primitives |
| **Database** | PostgreSQL | Relational database |
| **ORM** | Prisma | Type-safe database access |
| **Auth** | JWT + bcrypt | Secure authentication |
| **Payments** | Stripe (stubbed) | Payment processing |
| **Storage** | S3-compatible | Media storage |
| **Deployment** | Vercel | Serverless hosting |

---

## 📂 Project Structure

```
fanora-mvp/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── (auth)/            # Auth routes (login, register)
│   │   ├── (public)/          # Public routes (creator worlds)
│   │   ├── (fan)/             # Fan dashboard
│   │   ├── (creator)/         # Creator dashboard & music lab
│   │   └── api/               # REST API routes
│   ├── components/            # React components
│   │   ├── ui/                # Reusable UI primitives
│   │   ├── creator/           # Creator-specific components
│   │   └── fan/               # Fan-specific components
│   ├── lib/                   # Utilities & helpers
│   │   ├── prisma.ts          # Prisma client
│   │   ├── auth.ts            # JWT & password hashing
│   │   ├── utils.ts           # General utilities
│   │   ├── api-response.ts    # API response helpers
│   │   └── validations.ts     # Zod schemas
│   ├── types/                 # TypeScript types
│   └── middleware.ts          # Next.js middleware (auth)
├── .env.example               # Environment variables template
├── FANORA_ARCHITECTURE.md     # Architecture documentation
├── FANORA_API_SPEC.md         # API documentation
├── EXTENSION_GUIDE.md         # Integration guide
└── README.md                  # This file
```

---

## 🔐 Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
# Database
DATABASE_URL="postgresql://..."

# Authentication
JWT_SECRET="your-secret-key"

# Stripe (for payments)
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."

# S3 Storage
S3_BUCKET_NAME="fanora-media"
S3_ACCESS_KEY_ID="..."
S3_SECRET_ACCESS_KEY="..."

# Optional: AI Music API
AI_MUSIC_API_KEY="..."
```

---

## 🧪 Development

### Available Scripts

```bash
npm run dev          # Start dev server (http://localhost:3000)
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Lint code
npm run type-check   # Check TypeScript types

# Database
npm run db:push      # Push schema to DB (dev)
npm run db:migrate   # Create migration (prod)
npm run db:studio    # Open Prisma Studio (DB GUI)
npm run db:seed      # Seed database

# Testing
npm test             # Run tests
npm run test:ui      # Run tests with UI
```

### Database Migrations

```bash
# Development (prototype mode)
npm run db:push

# Production (with migration history)
npm run db:migrate
```

### Seed Data

```bash
npm run db:seed
# Creates test users, creators, posts, etc.
```

---

## 🚢 Deployment

### Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Environment Variables (Production)

Set these in Vercel dashboard or via CLI:

```bash
vercel env add DATABASE_URL production
vercel env add JWT_SECRET production
vercel env add STRIPE_SECRET_KEY production
# ... etc
```

### Database Setup

1. Create production PostgreSQL database (Vercel Postgres, Railway, Supabase, etc.)
2. Run migrations: `npx prisma migrate deploy`
3. Set `DATABASE_URL` in production environment

---

## 🔌 Integrating Real Services

The MVP has stubbed/mocked implementations for:

- **Stripe Payments** - See [EXTENSION_GUIDE.md](./EXTENSION_GUIDE.md#1-stripe-payment-integration)
- **AI Music** - See [EXTENSION_GUIDE.md](./EXTENSION_GUIDE.md#2-ai-music-integration-sunoudio)
- **Media Storage** - See [EXTENSION_GUIDE.md](./EXTENSION_GUIDE.md#4-media-storage-s3)
- **Email** - See [EXTENSION_GUIDE.md](./EXTENSION_GUIDE.md#5-email-integration-resend)
- **Live Streaming** - See [EXTENSION_GUIDE.md](./EXTENSION_GUIDE.md#3-live-streaming-integration)

Refer to the Extension Guide for step-by-step integration instructions.

---

## 📊 Database Schema Highlights

### Core Models

- **User** - Fan, Creator, or Admin accounts
- **CreatorProfile** - Creator "worlds" with branding and pricing
- **Post** - Content with visibility controls (Public, Subscribers, Paid)
- **Subscription** - Monthly subscriptions with Stripe integration
- **Tip** - One-time payments to creators
- **CustomRequest** - Fan commissions with escrow-style payments
- **AIMusicTrack** - AI-generated music tracks
- **MessageThread** / **Message** - Direct messaging system
- **Transaction** - Audit log for all payments

Full schema: [schema.prisma](./schema.prisma)

---

## 🎨 Design System

### Brand Colors

```css
--brand-primary: #6366f1    /* Indigo */
--brand-secondary: #ec4899  /* Pink */
--brand-accent: #8b5cf6     /* Purple */
--brand-dark: #0f172a       /* Slate 900 */
--brand-light: #f8fafc      /* Slate 50 */
```

### Typography

- **Display Font**: Space Grotesk (headings, brand)
- **Body Font**: Inter (content, UI)

### Components

Based on **Radix UI** + **Tailwind CSS**:

- Button (multiple variants)
- Card (with header, content, footer)
- Input, Textarea
- Dialog, Modal
- Dropdown, Select
- Avatar
- Toast notifications (ready to add)

---

## 🧩 Key API Endpoints

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Creator Worlds
- `GET /api/creators` - List all creators
- `GET /api/creators/:slug` - Get creator world
- `PUT /api/creators/:slug` - Update creator profile

### Content
- `POST /api/posts` - Create post
- `GET /api/posts/:id` - Get post
- `POST /api/posts/:id/unlock` - Unlock paid post

### Monetization
- `POST /api/creators/:slug/subscribe` - Subscribe
- `POST /api/creators/:slug/tip` - Send tip
- `POST /api/creators/:slug/requests` - Submit custom request

### AI Music
- `POST /api/ai/generateTrack` - Generate music
- `GET /api/ai/tracks/:id` - Get track status

Full API docs: [FANORA_API_SPEC.md](./FANORA_API_SPEC.md)

---

## 🤝 Contributing

This is an MVP scaffold. To extend:

1. Read [EXTENSION_GUIDE.md](./EXTENSION_GUIDE.md)
2. Integrate real services (Stripe, AI, etc.)
3. Add missing features (see roadmap below)
4. Test thoroughly
5. Deploy to production

---

## 🗺️ Roadmap

### Phase 1: MVP (Current)
- ✅ Core architecture and database
- ✅ Authentication and user roles
- ✅ Creator profiles and content
- ✅ Stubbed payment flows
- ✅ Mocked AI music generation

### Phase 2: Production Launch
- [ ] Real Stripe integration
- [ ] S3 media storage
- [ ] Email notifications
- [ ] AI music API integration
- [ ] Error tracking and monitoring

### Phase 3: Growth
- [ ] WebSocket real-time features
- [ ] Creator analytics dashboard
- [ ] Fan recommendation engine
- [ ] Mobile apps (React Native)
- [ ] Creator payout system

### Phase 4: Scale
- [ ] Microservices architecture
- [ ] Advanced AI features (companions, chatbots)
- [ ] Short-form story episodes
- [ ] Community features (forums, groups)
- [ ] Multi-currency support

---

## 📄 License

MIT License - Feel free to use for your project.

---

## 💬 Support

For questions or issues:

1. Check [EXTENSION_GUIDE.md](./EXTENSION_GUIDE.md) for integration help
2. Review [FANORA_ARCHITECTURE.md](./FANORA_ARCHITECTURE.md) for design decisions
3. Read API docs: [FANORA_API_SPEC.md](./FANORA_API_SPEC.md)

---

**Built with ❤️ for creators and fans.**

*Fanora - Where Fans Become Part of the Story.*
