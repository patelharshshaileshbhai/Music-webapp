'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Heart, Play, Music, Clock } from 'lucide-react'

export default function FavoritesPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [favorites, setFavorites] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!session) {
      router.push('/api/auth/signin')
      return
    }
    fetchFavorites()
  }, [session])

  const fetchFavorites = async () => {
    try {
      const response = await fetch('/api/favorites')
      const data = await response.json()
      setFavorites(data.favorites || [])
    } catch (error) {
      console.error('Error fetching favorites:', error)
    } finally {
      setLoading(false)
    }
  }

  const removeFavorite = async (songId: string) => {
    try {
      await fetch(`/api/favorites?songId=${songId}`, {
        method: 'DELETE',
      })
      setFavorites(prev => prev.filter(f => f.songId !== songId))
    } catch (error) {
      console.error('Error removing favorite:', error)
    }
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  if (!session) return null

  return (
    <div className="min-h-screen p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500 to-red-500 flex items-center justify-center">
            <Heart className="w-8 h-8 text-white fill-current" />
          </div>
          <div>
            <h1 className="text-4xl font-display gradient-purple">Liked Songs</h1>
            <p className="text-lightgray mt-1">
              {favorites.length} song{favorites.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      ) : favorites.length === 0 ? (
        /* Empty State */
        <div className="text-center py-20">
          <Heart className="w-20 h-20 text-lightgray/50 mx-auto mb-6" />
          <h2 className="text-2xl font-semibold text-white mb-3">No favorites yet</h2>
          <p className="text-lightgray mb-8">Start liking songs to see them here</p>
          <button
            onClick={() => router.push('/search')}
            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-primary to-green-600 rounded-full text-white font-semibold hover:shadow-lg hover:shadow-primary/50 transition-all"
          >
            Discover Music
          </button>
        </div>
      ) : (
        /* Songs List */
        <div className="space-y-2">
          {favorites.map((favorite, index) => (
            <div
              key={favorite.id}
              className="song-card flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 cursor-pointer group"
            >
              {/* Index */}
              <div className="w-8 text-center">
                <span className="text-lightgray group-hover:hidden">{index + 1}</span>
                <button className="hidden group-hover:block text-white">
                  <Play className="w-5 h-5" />
                </button>
              </div>

              {/* Song Info */}
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/30 to-purple-500/30 flex items-center justify-center flex-shrink-0">
                  {favorite.song.coverUrl ? (
                    <img src={favorite.song.coverUrl} alt="" className="w-full h-full object-cover rounded-lg" />
                  ) : (
                    <Music className="w-6 h-6 text-white/50" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-medium truncate">{favorite.song.title}</h3>
                  <p className="text-sm text-lightgray truncate">{favorite.song.artist}</p>
                </div>
              </div>

              {/* Album */}
              {favorite.song.album && (
                <div className="hidden md:block w-1/4 min-w-0">
                  <p className="text-sm text-lightgray truncate">{favorite.song.album}</p>
                </div>
              )}

              {/* Duration */}
              <div className="flex items-center gap-4">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    removeFavorite(favorite.songId)
                  }}
                  className="text-primary hover:text-pink-500 transition-colors"
                >
                  <Heart className="w-5 h-5 fill-current" />
                </button>
                <div className="flex items-center gap-2 text-lightgray w-16">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">{formatDuration(favorite.song.duration)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
