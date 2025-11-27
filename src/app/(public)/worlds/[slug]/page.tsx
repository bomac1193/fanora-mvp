// Creator World Page - /worlds/[slug]
// Shows creator profile, posts, AI tracks, and subscribe/tip actions
import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatCurrency } from '@/lib/utils'

// This would normally fetch from API
async function getCreatorWorld(slug: string) {
  // In production: const res = await fetch(`${API_URL}/api/creators/${slug}`)
  // For now, return mock data
  return {
    id: 'prof_123',
    worldName: "Luna's Dreamscape",
    slug: 'luna-dreamscape',
    tagline: 'Ethereal music and AI-generated soundscapes',
    bio: 'Welcome to my world of AI-generated ambient music. I create immersive soundscapes that transport you to otherworldly realms. Subscribe to get exclusive tracks and behind-the-scenes content!',
    avatar: 'https://cdn.fanora.com/avatars/luna.jpg',
    banner: 'https://cdn.fanora.com/banners/luna.jpg',
    tags: ['music', 'ai', 'ambient', 'electronic'],
    subscriptionPrice: 999, // $9.99
    subscriberCount: 342,
    postCount: 87,
    isLive: false,
    viewerIsSubscribed: false,
  }
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string }
}): Promise<Metadata> {
  const creator = await getCreatorWorld(params.slug)

  if (!creator) {
    return {
      title: 'Creator Not Found',
    }
  }

  return {
    title: `${creator.worldName} | Fanora`,
    description: creator.tagline || `Explore ${creator.worldName}'s world on Fanora`,
  }
}

export default async function CreatorWorldPage({ params }: { params: { slug: string } }) {
  const creator = await getCreatorWorld(params.slug)

  if (!creator) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Banner */}
      <div className="relative h-64 bg-gradient-to-r from-brand-primary to-brand-accent">
        {creator.banner && (
          <Image
            src={creator.banner}
            alt={`${creator.worldName} banner`}
            fill
            className="object-cover"
            priority
          />
        )}
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 -mt-20 pb-16">
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row gap-6 mb-8">
          {/* Avatar */}
          <div className="relative w-40 h-40 rounded-full border-4 border-background shadow-xl overflow-hidden bg-white flex-shrink-0">
            {creator.avatar ? (
              <Image src={creator.avatar} alt={creator.worldName} fill className="object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-brand-primary text-white text-4xl font-bold">
                {creator.worldName.charAt(0)}
              </div>
            )}
          </div>

          {/* Info & Actions */}
          <div className="flex-1 bg-card rounded-lg shadow-lg p-6">
            <div className="flex flex-col md:flex-row justify-between items-start gap-4">
              <div className="flex-1">
                <h1 className="text-3xl font-bold font-display mb-2">{creator.worldName}</h1>
                {creator.tagline && (
                  <p className="text-muted-foreground mb-4">{creator.tagline}</p>
                )}
                <div className="flex gap-4 text-sm text-muted-foreground mb-4">
                  <span>
                    <strong>{creator.subscriberCount}</strong> subscribers
                  </span>
                  <span>
                    <strong>{creator.postCount}</strong> posts
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {creator.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3 min-w-[200px]">
                {creator.subscriptionPrice && !creator.viewerIsSubscribed && (
                  <Button size="lg" className="w-full">
                    Subscribe for {formatCurrency(creator.subscriptionPrice)}/month
                  </Button>
                )}
                {creator.viewerIsSubscribed && (
                  <div className="px-4 py-3 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100 rounded-lg text-center font-medium">
                    ✓ Subscribed
                  </div>
                )}
                <Button variant="outline" size="lg" className="w-full">
                  Send Tip
                </Button>
                <Button variant="outline" size="lg" className="w-full">
                  Message
                </Button>
              </div>
            </div>

            {/* Bio */}
            {creator.bio && (
              <div className="mt-6 pt-6 border-t">
                <p className="text-foreground/80 whitespace-pre-wrap">{creator.bio}</p>
              </div>
            )}
          </div>
        </div>

        {/* Tabs: Posts, Music, About */}
        <div className="grid gap-8">
          {/* Posts Section */}
          <section>
            <h2 className="text-2xl font-bold mb-4">Recent Posts</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Example Post Cards */}
              <PostCard
                title="New Ambient Track"
                content="Just finished this ethereal soundscape..."
                isLocked={false}
                publishedAt={new Date('2025-01-15')}
              />
              <PostCard
                title="Exclusive Subscriber Track"
                content="This one is for my subscribers only!"
                isLocked={!creator.viewerIsSubscribed}
                price={null}
                publishedAt={new Date('2025-01-14')}
              />
              <PostCard
                title="Premium Track - $4.99"
                content="My best work yet. Unlock to listen!"
                isLocked={true}
                price={499}
                publishedAt={new Date('2025-01-13')}
              />
            </div>
          </section>

          {/* AI Music Library */}
          <section>
            <h2 className="text-2xl font-bold mb-4">AI Music Library</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              <MusicTrackCard title="Ethereal Dreams" duration={180} />
              <MusicTrackCard title="Cosmic Voyage" duration={240} isExclusive />
              <MusicTrackCard title="Midnight Thoughts" duration={200} />
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

// Example Post Card Component
function PostCard({
  title,
  content,
  isLocked,
  price,
  publishedAt,
}: {
  title: string
  content: string
  isLocked: boolean
  price?: number | null
  publishedAt: Date
}) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
        <CardDescription>{publishedAt.toLocaleDateString()}</CardDescription>
      </CardHeader>
      <CardContent>
        {isLocked ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground blur-sm select-none">
              {content.substring(0, 50)}...
            </p>
            <Button className="w-full">
              {price ? `Unlock for ${formatCurrency(price)}` : 'Subscribe to View'}
            </Button>
          </div>
        ) : (
          <p className="text-sm">{content}</p>
        )}
      </CardContent>
    </Card>
  )
}

// Example Music Track Card Component
function MusicTrackCard({
  title,
  duration,
  isExclusive,
}: {
  title: string
  duration: number
  isExclusive?: boolean
}) {
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-brand-primary to-brand-accent rounded flex items-center justify-center text-white">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div className="flex-1">
            <p className="font-medium text-sm">{title}</p>
            <p className="text-xs text-muted-foreground">
              {formatDuration(duration)}
              {isExclusive && ' • Exclusive'}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
