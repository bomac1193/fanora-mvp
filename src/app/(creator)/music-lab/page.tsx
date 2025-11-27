// Music Lab Page - /music-lab
// Creator-only page for generating AI music tracks
'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function MusicLabPage() {
  const [prompt, setPrompt] = useState('')
  const [style, setStyle] = useState('ambient')
  const [duration, setDuration] = useState(180)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedTracks, setGeneratedTracks] = useState<any[]>([])

  const handleGenerate = async () => {
    setIsGenerating(true)

    try {
      // In production, this would call the actual API
      // const res = await fetch('/api/ai/generateTrack', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ prompt, style, duration }),
      // })
      // const data = await res.json()

      // Mock response for demo
      await new Promise((resolve) => setTimeout(resolve, 2000))

      const mockTrack = {
        id: `track_${Date.now()}`,
        title: prompt.split(' ').slice(0, 3).join(' '),
        status: 'GENERATING',
        prompt,
        style,
        duration,
        createdAt: new Date().toISOString(),
      }

      setGeneratedTracks([mockTrack, ...generatedTracks])

      // Simulate completion after 5 seconds
      setTimeout(() => {
        setGeneratedTracks((tracks) =>
          tracks.map((t) =>
            t.id === mockTrack.id
              ? {
                  ...t,
                  status: 'COMPLETED',
                  audioUrl: `https://cdn.fanora.com/ai-tracks/${mockTrack.id}.mp3`,
                }
              : t
          )
        )
      }, 5000)

      setPrompt('')
    } catch (error) {
      console.error('Generation error:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold font-display mb-2">Music Lab</h1>
        <p className="text-muted-foreground">
          Generate AI-powered music tracks using text prompts
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Generation Form */}
        <Card>
          <CardHeader>
            <CardTitle>Create New Track</CardTitle>
            <CardDescription>
              Describe the music you want to create and let AI generate it for you
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Prompt Input */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Prompt <span className="text-red-500">*</span>
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ethereal ambient soundscape with soft piano and nature sounds..."
                className="w-full p-3 border rounded-lg resize-none focus:ring-2 focus:ring-primary focus:border-transparent"
                rows={4}
              />
              <p className="text-xs text-muted-foreground mt-1">
                {prompt.length}/500 characters
              </p>
            </div>

            {/* Style Select */}
            <div>
              <label className="block text-sm font-medium mb-2">Style</label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="ambient">Ambient</option>
                <option value="electronic">Electronic</option>
                <option value="classical">Classical</option>
                <option value="jazz">Jazz</option>
                <option value="lo-fi">Lo-Fi</option>
                <option value="cinematic">Cinematic</option>
              </select>
            </div>

            {/* Duration Slider */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Duration: {Math.floor(duration / 60)}:{(duration % 60).toString().padStart(2, '0')}
              </label>
              <input
                type="range"
                min="30"
                max="600"
                step="10"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>30s</span>
                <span>10min</span>
              </div>
            </div>

            {/* Generate Button */}
            <Button
              onClick={handleGenerate}
              disabled={isGenerating || prompt.length < 10}
              className="w-full"
              size="lg"
            >
              {isGenerating ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Generating...
                </>
              ) : (
                'Generate Track'
              )}
            </Button>

            <p className="text-xs text-muted-foreground text-center">
              Generation typically takes 10-30 seconds
            </p>
          </CardContent>
        </Card>

        {/* Generation History */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Recent Generations</h2>

          {generatedTracks.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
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
                    d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
                  />
                </svg>
                <p>No tracks generated yet</p>
                <p className="text-sm mt-2">
                  Use the form to create your first AI-generated track
                </p>
              </CardContent>
            </Card>
          ) : (
            generatedTracks.map((track) => (
              <Card key={track.id}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-12 h-12 rounded flex items-center justify-center flex-shrink-0 ${
                        track.status === 'COMPLETED'
                          ? 'bg-green-100 text-green-600'
                          : track.status === 'GENERATING'
                          ? 'bg-blue-100 text-blue-600'
                          : 'bg-red-100 text-red-600'
                      }`}
                    >
                      {track.status === 'COMPLETED' ? '✓' : '⟳'}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{track.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                        {track.prompt}
                      </p>
                      <div className="flex gap-2 text-xs text-muted-foreground">
                        <span>{track.style}</span>
                        <span>•</span>
                        <span>
                          {Math.floor(track.duration / 60)}:
                          {(track.duration % 60).toString().padStart(2, '0')}
                        </span>
                        <span>•</span>
                        <span
                          className={
                            track.status === 'COMPLETED'
                              ? 'text-green-600'
                              : track.status === 'GENERATING'
                              ? 'text-blue-600'
                              : 'text-red-600'
                          }
                        >
                          {track.status}
                        </span>
                      </div>
                      {track.status === 'COMPLETED' && (
                        <div className="mt-3 flex gap-2">
                          <Button size="sm" variant="outline">
                            Play
                          </Button>
                          <Button size="sm" variant="outline">
                            Post to World
                          </Button>
                          <Button size="sm" variant="outline">
                            Download
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
