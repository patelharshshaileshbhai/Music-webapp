'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { Play, TrendingUp, Clock, Heart, Music } from 'lucide-react'

export default function HomePage() {
  const { data: session } = useSession()
  const [recentSongs, setRecentSongs] = useState([])
  const [popularSongs, setPopularSongs] = useState([])

  useEffect(() => {
    // Fetch recent and popular songs
    // This is a placeholder - implement actual API calls
  }, [])

  return (
    <div className="min-h-screen p-8">
      {/* Hero Section */}
      <div className="relative mb-12 overflow-hidden rounded-3xl bg-gradient-to-br from-purple-900/40 via-pink-900/40 to-primary/40 p-12 border border-white/10">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <Music className="w-8 h-8 text-primary animate-pulse" />
            <span className="text-primary font-semibold">Welcome to SoundWave</span>
          </div>
          <h1 className="text-6xl font-display mb-4 gradient-purple">
            Your Music,
            <br />
            Your Way
          </h1>
          <p className="text-xl text-lightgray mb-8 max-w-2xl">
            Discover, stream, and share your favorite tracks. Upload your own music and create the perfect playlist.
          </p>
          {!session && (
            <Link
              href="/api/auth/signin"
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-primary to-green-600 rounded-full text-white font-semibold text-lg hover:shadow-2xl hover:shadow-primary/50 transition-all hover:scale-105"
            >
              Get Started Free
            </Link>
          )}
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-10 right-10 w-64 h-64 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl" />
      </div>

      {/* Featured Playlists */}
      {session && (
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-display gradient-text">Your Playlists</h2>
            <Link
              href="/library"
              className="text-lightgray hover:text-white transition-colors"
            >
              View All
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="song-card p-4 rounded-xl bg-gradient-to-br from-white/5 to-white/0 border border-white/10 hover:bg-white/10 cursor-pointer"
              >
                <div className="aspect-square rounded-lg bg-gradient-to-br from-primary/30 to-purple-500/30 mb-4 flex items-center justify-center relative group">
                  <Music className="w-12 h-12 text-white/50" />
                  <button className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center shadow-lg">
                      <Play className="w-6 h-6 text-white ml-1" />
                    </div>
                  </button>
                </div>
                <h3 className="font-semibold text-white mb-1 truncate">Playlist {i}</h3>
                <p className="text-sm text-lightgray truncate">Your collection</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Popular Now */}
      <section className="mb-12">
        <div className="flex items-center gap-3 mb-6">
          <TrendingUp className="w-6 h-6 text-primary" />
          <h2 className="text-3xl font-display gradient-text">Trending Now</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="song-card flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 cursor-pointer group"
            >
              <div className="relative">
                <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-primary/30 to-purple-500/30 flex items-center justify-center">
                  <Music className="w-8 h-8 text-white/50" />
                </div>
                <button className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shadow-lg">
                    <Play className="w-5 h-5 text-white ml-0.5" />
                  </div>
                </button>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-white truncate">Song Title {i}</h3>
                <p className="text-sm text-lightgray truncate">Artist Name</p>
              </div>
              <div className="flex items-center gap-2 text-lightgray">
                <Clock className="w-4 h-4" />
                <span className="text-sm">3:45</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recently Added */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <Clock className="w-6 h-6 text-primary" />
          <h2 className="text-3xl font-display gradient-text">Recently Added</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="song-card rounded-xl bg-gradient-to-br from-white/5 to-white/0 border border-white/10 hover:bg-white/10 cursor-pointer overflow-hidden"
            >
              <div className="aspect-square bg-gradient-to-br from-primary/30 to-purple-500/30 flex items-center justify-center relative group">
                <Music className="w-12 h-12 text-white/50" />
                <button className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                  <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center shadow-lg">
                    <Play className="w-6 h-6 text-white ml-1" />
                  </div>
                </button>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-white mb-1 truncate">Track {i}</h3>
                <p className="text-sm text-lightgray truncate">Various Artists</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
