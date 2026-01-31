'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Music, Play, Plus, Lock, Globe } from 'lucide-react'

export default function LibraryPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [playlists, setPlaylists] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!session) {
      router.push('/api/auth/signin')
      return
    }
    fetchPlaylists()
  }, [session])

  const fetchPlaylists = async () => {
    try {
      const response = await fetch('/api/playlists')
      const data = await response.json()
      setPlaylists(data.playlists || [])
    } catch (error) {
      console.error('Error fetching playlists:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!session) return null

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display gradient-text mb-1 sm:mb-2">Your Library</h1>
          <p className="text-sm sm:text-base text-lightgray">
            All your playlists and uploaded music in one place
          </p>
        </div>
        <button
          onClick={() => router.push('/upload')}
          className="flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-primary to-green-600 rounded-full text-white font-semibold hover:shadow-lg hover:shadow-primary/50 transition-all text-sm sm:text-base"
        >
          <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
          <span>Upload Music</span>
        </button>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      ) : playlists.length === 0 ? (
        /* Empty State */
        <div className="text-center py-20">
          <Music className="w-20 h-20 text-lightgray/50 mx-auto mb-6" />
          <h2 className="text-2xl font-semibold text-white mb-3">No playlists yet</h2>
          <p className="text-lightgray mb-8">Start building your music library by uploading songs</p>
          <button
            onClick={() => router.push('/upload')}
            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-primary to-green-600 rounded-full text-white font-semibold hover:shadow-lg hover:shadow-primary/50 transition-all"
          >
            <Plus className="w-5 h-5" />
            <span>Upload Your First Songs</span>
          </button>
        </div>
      ) : (
        /* Playlists Grid */
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {playlists.map((playlist) => (
            <div
              key={playlist.id}
              className="song-card p-6 rounded-2xl bg-gradient-to-br from-white/5 to-white/0 border border-white/10 hover:bg-white/10 cursor-pointer group"
            >
              {/* Playlist Cover */}
              <div className="aspect-square rounded-xl bg-gradient-to-br from-primary/30 to-purple-500/30 mb-4 flex items-center justify-center relative overflow-hidden">
                {playlist.coverUrl ? (
                  <img src={playlist.coverUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <Music className="w-16 h-16 text-white/50" />
                )}
                <button className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                  <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center shadow-lg">
                    <Play className="w-8 h-8 text-white ml-1" />
                  </div>
                </button>
              </div>

              {/* Playlist Info */}
              <div className="mb-3">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold text-white text-lg truncate flex-1">
                    {playlist.name}
                  </h3>
                  {playlist.isPrivate ? (
                    <Lock className="w-4 h-4 text-lightgray flex-shrink-0" />
                  ) : (
                    <Globe className="w-4 h-4 text-lightgray flex-shrink-0" />
                  )}
                </div>
                {playlist.description && (
                  <p className="text-sm text-lightgray line-clamp-2">{playlist.description}</p>
                )}
              </div>

              {/* Song Count */}
              <div className="flex items-center justify-between text-sm">
                <span className="text-lightgray">
                  {playlist.songs?.length || 0} song{playlist.songs?.length !== 1 ? 's' : ''}
                </span>
                <span className="text-lightgray">
                  {new Date(playlist.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </span>
              </div>

              {/* First few songs preview */}
              {playlist.songs && playlist.songs.length > 0 && (
                <div className="mt-4 pt-4 border-t border-white/10">
                  <div className="space-y-2">
                    {playlist.songs.slice(0, 3).map((ps: any) => (
                      <div key={ps.id} className="flex items-center gap-2 text-xs">
                        <Music className="w-3 h-3 text-lightgray flex-shrink-0" />
                        <span className="text-lightgray truncate">
                          {ps.song.title} - {ps.song.artist}
                        </span>
                      </div>
                    ))}
                    {playlist.songs.length > 3 && (
                      <p className="text-xs text-lightgray">
                        +{playlist.songs.length - 3} more
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
