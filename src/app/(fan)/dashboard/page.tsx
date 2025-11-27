// Fan Dashboard Page - /dashboard
// Shows fan's subscriptions, feed, and activity
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatRelativeTime } from '@/lib/utils'
import Image from 'next/image'
import Link from 'next/link'

// Mock data - would fetch from API in production
const mockSubscriptions = [
  {
    id: 'sub_1',
    creator: {
      worldName: "Luna's Dreamscape",
      slug: 'luna-dreamscape',
      avatar: null,
    },
    priceInCents: 999,
    currentPeriodEnd: new Date('2025-02-15'),
    status: 'ACTIVE',
  },
  {
    id: 'sub_2',
    creator: {
      worldName: 'Nova Beats',
      slug: 'nova-beats',
      avatar: null,
    },
    priceInCents: 1499,
    currentPeriodEnd: new Date('2025-02-10'),
    status: 'ACTIVE',
  },
]

const mockFeed = [
  {
    id: 'post_1',
    creator: {
      worldName: "Luna's Dreamscape",
      slug: 'luna-dreamscape',
      avatar: null,
    },
    title: 'New Exclusive Track for Subscribers',
    content: 'Just finished this ambient piece inspired by deep space...',
    publishedAt: new Date('2025-01-15T14:30:00'),
    type: 'AUDIO',
  },
  {
    id: 'post_2',
    creator: {
      worldName: 'Nova Beats',
      slug: 'nova-beats',
      avatar: null,
    },
    title: 'Behind the Scenes: My Creative Process',
    content: "Here's how I use AI to create unique soundscapes...",
    publishedAt: new Date('2025-01-14T10:00:00'),
    type: 'TEXT',
  },
]

export default function FanDashboardPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold font-display mb-2">Your Dashboard</h1>
        <p className="text-muted-foreground">
          Manage your subscriptions and explore content from creators you support
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Feed */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-2xl font-bold">Your Feed</h2>

          {mockFeed.map((post) => (
            <Card key={post.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                {/* Creator Info */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary font-semibold">
                    {post.creator.worldName.charAt(0)}
                  </div>
                  <div>
                    <Link
                      href={`/worlds/${post.creator.slug}`}
                      className="font-semibold hover:underline"
                    >
                      {post.creator.worldName}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {formatRelativeTime(post.publishedAt)}
                    </p>
                  </div>
                </div>

                {/* Post Content */}
                <h3 className="text-xl font-semibold mb-2">{post.title}</h3>
                <p className="text-muted-foreground mb-4">{post.content}</p>

                {/* Post Actions */}
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    View Full Post
                  </Button>
                  <Button variant="ghost" size="sm">
                    Comment
                  </Button>
                  <Button variant="ghost" size="sm">
                    Share
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Empty State */}
          {mockFeed.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center text-muted-foreground">
                <svg
                  className="w-16 h-16 mx-auto mb-4 opacity-50"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
                  />
                </svg>
                <p className="mb-2">No posts yet</p>
                <p className="text-sm">
                  Subscribe to creators to see their content here
                </p>
                <Button className="mt-4" asChild>
                  <Link href="/worlds">Discover Creators</Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Active Subscriptions */}
          <Card>
            <CardHeader>
              <CardTitle>Your Subscriptions</CardTitle>
              <CardDescription>{mockSubscriptions.length} active</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {mockSubscriptions.map((sub) => (
                <div key={sub.id} className="flex items-start gap-3 pb-4 border-b last:border-0 last:pb-0">
                  <div className="w-12 h-12 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary font-semibold flex-shrink-0">
                    {sub.creator.worldName.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/worlds/${sub.creator.slug}`}
                      className="font-medium hover:underline block truncate"
                    >
                      {sub.creator.worldName}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {formatCurrency(sub.priceInCents)}/month
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Renews {sub.currentPeriodEnd.toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}

              {mockSubscriptions.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <p className="mb-2">No active subscriptions</p>
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/worlds">Browse Creators</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Your Activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Subscriptions</span>
                <span className="font-semibold">{mockSubscriptions.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Posts Unlocked</span>
                <span className="font-semibold">12</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Tips Sent</span>
                <span className="font-semibold">5</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Total Spent</span>
                <span className="font-semibold">{formatCurrency(4587)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Discover More */}
          <Card className="bg-gradient-to-br from-brand-primary to-brand-accent text-white">
            <CardContent className="p-6">
              <h3 className="font-bold mb-2">Discover More Creators</h3>
              <p className="text-sm opacity-90 mb-4">
                Explore new worlds and support amazing creators
              </p>
              <Button variant="secondary" className="w-full" asChild>
                <Link href="/worlds">Browse Worlds</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
