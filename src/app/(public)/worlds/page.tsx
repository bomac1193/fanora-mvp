// Worlds Discovery Page - /worlds
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'

// Mock data - would fetch from API in production
const mockCreators = [
  {
    id: 'prof_1',
    worldName: "Luna's Dreamscape",
    slug: 'luna-dreamscape',
    tagline: 'Ethereal music and AI-generated soundscapes',
    avatar: null,
    tags: ['music', 'ai', 'ambient'],
    subscriptionPrice: 999,
    subscriberCount: 342,
    isLive: false,
  },
  {
    id: 'prof_2',
    worldName: 'Nova Beats',
    slug: 'nova-beats',
    tagline: 'Electronic music producer and live streamer',
    avatar: null,
    tags: ['electronic', 'edm', 'live'],
    subscriptionPrice: 1499,
    subscriberCount: 567,
    isLive: true,
  },
  {
    id: 'prof_3',
    worldName: 'Cosmic Tales',
    slug: 'cosmic-tales',
    tagline: 'Sci-fi stories and ambient soundtracks',
    avatar: null,
    tags: ['stories', 'sci-fi', 'ambient'],
    subscriptionPrice: 799,
    subscriberCount: 201,
    isLive: false,
  },
]

export default function WorldsPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-brand-primary via-brand-accent to-brand-secondary text-white py-16">
        <div className="container mx-auto px-4">
          <h1 className="text-5xl font-bold font-display mb-4">Discover Worlds</h1>
          <p className="text-xl opacity-90">
            Explore creator universes and step inside the magic
          </p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <input
            type="text"
            placeholder="Search creators..."
            className="flex-1 px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          />
          <select className="px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent">
            <option value="popular">Most Popular</option>
            <option value="newest">Newest</option>
            <option value="subscribers">Most Subscribers</option>
          </select>
        </div>

        {/* Creators Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockCreators.map((creator) => (
            <Card key={creator.id} className="hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="flex items-start gap-4 mb-4">
                  {/* Avatar */}
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-primary to-brand-accent flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
                    {creator.worldName.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-xl truncate">{creator.worldName}</CardTitle>
                    <CardDescription className="line-clamp-2">{creator.tagline}</CardDescription>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-3">
                  {creator.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-1 bg-primary/10 text-primary rounded-full text-xs"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                {/* Stats */}
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                  <span>
                    <strong>{creator.subscriberCount}</strong> subscribers
                  </span>
                  {creator.isLive && (
                    <span className="flex items-center gap-1 text-red-500 font-medium">
                      <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                      LIVE
                    </span>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-3">
                {creator.subscriptionPrice && (
                  <p className="text-sm text-muted-foreground">
                    {formatCurrency(creator.subscriptionPrice)}/month
                  </p>
                )}
                <Button className="w-full" asChild>
                  <Link href={`/worlds/${creator.slug}`}>Visit World</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State (if no results) */}
        {mockCreators.length === 0 && (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground mb-4">No creators found</p>
            <Button variant="outline">Clear Filters</Button>
          </Card>
        )}
      </div>
    </div>
  )
}
