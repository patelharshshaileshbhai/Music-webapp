'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Music, Play, Plus, Lock, Globe, Pause } from 'lucide-react'
import { usePlayer, Song } from '@/lib/PlayerContext'

export default function LibraryPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [playlists, setPlaylists] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const { playSong, currentSong, isPlaying, togglePlay } = usePlayer()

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

  // Convert playlist songs to player format and play
  const handlePlayPlaylist = (playlist: any) => {
    if (!playlist.songs || playlist.songs.length === 0) return

    const songs: Song[] = playlist.songs.map((ps: any) => ({
      id: ps.song.id,
      title: ps.song.title,
      artist: ps.song.artist || 'Unknown Artist',
      audioUrl: ps.song.audioUrl,
      coverUrl: ps.song.coverUrl,
      duration: ps.song.duration,
    }))

    playSong(songs[0], songs)
  }

  // Play a specific song from playlist
  const handlePlaySong = (playlist: any, songIndex: number) => {
    if (!playlist.songs || playlist.songs.length === 0) return

    const songs: Song[] = playlist.songs.map((ps: any) => ({
      id: ps.song.id,
      title: ps.song.title,
      artist: ps.song.artist || 'Unknown Artist',
      audioUrl: ps.song.audioUrl,
      coverUrl: ps.song.coverUrl,
      duration: ps.song.duration,
    }))

    playSong(songs[songIndex], songs)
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
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {playlists.map((playlist) => (
            <div
              key={playlist.id}
              className="song-card p-4 sm:p-6 rounded-2xl bg-gradient-to-br from-white/5 to-white/0 border border-white/10 hover:bg-white/10 cursor-pointer group"
            >
              {/* Playlist Cover */}
              <div className="aspect-square rounded-xl bg-gradient-to-br from-primary/30 to-purple-500/30 mb-4 flex items-center justify-center relative overflow-hidden">
                {playlist.coverUrl ? (
                  <img src={playlist.coverUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <Music className="w-12 h-12 sm:w-16 sm:h-16 text-white/50" />
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handlePlayPlaylist(playlist)
                  }}
                  className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40"
                >
                  <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-primary flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
                    <Play className="w-6 h-6 sm:w-8 sm:h-8 text-white ml-1" />
                  </div>
                </button>
              </div>

              {/* Playlist Info */}
              <div className="mb-3">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold text-white text-base sm:text-lg truncate flex-1">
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
                <span className="text-lightgray text-xs sm:text-sm">
                  {new Date(playlist.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </span>
              </div>

              {/* Songs list with play buttons */}
              {playlist.songs && playlist.songs.length > 0 && (
                <div className="mt-4 pt-4 border-t border-white/10">
                  <div className="space-y-2">
                    {playlist.songs.slice(0, 3).map((ps: any, index: number) => {
                      const isCurrentSong = currentSong?.id === ps.song.id
                      return (
                        <div
                          key={ps.id}
                          onClick={(e) => {
                            e.stopPropagation()
                            if (isCurrentSong) {
                              togglePlay()
                            } else {
                              handlePlaySong(playlist, index)
                            }
                          }}
                          className={`flex items-center gap-2 text-xs p-2 -mx-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer ${isCurrentSong ? 'bg-primary/20' : ''}`}
                        >
                          <div className="w-6 h-6 flex items-center justify-center flex-shrink-0">
                            {isCurrentSong && isPlaying ? (
                              <Pause className="w-4 h-4 text-primary" />
                            ) : (
                              <Play className="w-4 h-4 text-lightgray group-hover:text-white" />
                            )}
                          </div>
                          <span className={`truncate ${isCurrentSong ? 'text-primary' : 'text-lightgray'}`}>
                            {ps.song.title} - {ps.song.artist || 'Unknown'}
                          </span>
                        </div>
                      )
                    })}
                    {playlist.songs.length > 3 && (
                      <p className="text-xs text-lightgray pl-8">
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
