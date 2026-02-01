'use client'

import { useState, useEffect } from 'react'
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Repeat,
  Shuffle,
  Heart,
  MoreHorizontal,
  X,
  ChevronUp,
  Music
} from 'lucide-react'
import { usePlayer } from '@/lib/PlayerContext'

export default function Player() {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    isRepeat,
    isShuffle,
    togglePlay,
    nextSong,
    prevSong,
    seek,
    setVolume,
    toggleMute,
    toggleRepeat,
    toggleShuffle,
    audioRef,
    setCurrentTime,
    setDuration,
  } = usePlayer()

  const [isVisible, setIsVisible] = useState(true)
  const [isExpanded, setIsExpanded] = useState(false)
  const [isLiked, setIsLiked] = useState(false)

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime)
    }
  }

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration)
    }
  }

  const handleEnded = () => {
    if (isRepeat) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0
        audioRef.current.play()
      }
    } else {
      nextSong()
    }
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value)
    seek(time)
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value)
    setVolume(vol)
  }

  const formatTime = (time: number) => {
    if (!time || isNaN(time)) return '0:00'
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  // Show minimized player button when hidden
  if (!isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="fixed bottom-20 lg:bottom-4 right-4 z-50 p-4 rounded-full bg-gradient-to-r from-primary to-green-600 text-white shadow-lg shadow-primary/50 hover:scale-110 transition-all animate-pulse"
        title="Show Player"
      >
        <ChevronUp className="w-6 h-6" />
      </button>
    )
  }

  return (
    <>
      {/* Hidden Audio Element */}
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
      />

      {/* Mobile Mini Player */}
      <div className="lg:hidden fixed bottom-16 left-0 right-0 bg-black/95 backdrop-blur-xl border-t border-white/10 z-40">
        {/* Progress Bar */}
        <div className="h-1 bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-primary to-green-500"
            style={{ width: duration ? `${(currentTime / duration) * 100}%` : '0%' }}
          />
        </div>

        <div className="px-4 py-2">
          <div className="flex items-center gap-3">
            {/* Album Art */}
            <div
              onClick={() => setIsExpanded(true)}
              className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center border border-white/10 flex-shrink-0"
            >
              {currentSong?.coverUrl ? (
                <img src={currentSong.coverUrl} alt="" className="w-full h-full rounded-lg object-cover" />
              ) : (
                <Music className="w-6 h-6 text-white/50" />
              )}
            </div>

            {/* Song Info */}
            <div className="flex-1 min-w-0" onClick={() => setIsExpanded(true)}>
              <p className="text-white font-medium text-sm truncate">
                {currentSong?.title || 'Select a song to play'}
              </p>
              <p className="text-lightgray text-xs truncate">
                {currentSong?.artist || 'No song playing'}
              </p>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsLiked(!isLiked)}
                className={`p-2 ${isLiked ? 'text-primary' : 'text-lightgray'}`}
              >
                <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
              </button>
              <button
                onClick={togglePlay}
                className="p-2 rounded-full bg-primary text-white"
                disabled={!currentSong}
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5" />
                ) : (
                  <Play className="w-5 h-5 ml-0.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full Screen Mobile Player */}
      {isExpanded && (
        <div className="lg:hidden fixed inset-0 bg-gradient-to-b from-gray-900 to-black z-50 flex flex-col animate-slide-in-up">
          {/* Header */}
          <div className="flex items-center justify-between p-4">
            <button
              onClick={() => setIsExpanded(false)}
              className="p-2 -ml-2"
            >
              <ChevronUp className="w-6 h-6 text-white rotate-180" />
            </button>
            <span className="text-sm text-lightgray">Now Playing</span>
            <button className="p-2 -mr-2">
              <MoreHorizontal className="w-6 h-6 text-white" />
            </button>
          </div>

          {/* Album Art */}
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="w-full max-w-sm aspect-square rounded-2xl bg-gradient-to-br from-primary/30 to-purple-500/30 flex items-center justify-center border border-white/10 shadow-2xl">
              {currentSong?.coverUrl ? (
                <img src={currentSong.coverUrl} alt="" className="w-full h-full rounded-2xl object-cover" />
              ) : (
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="music-bar w-2 bg-primary rounded-full h-16" />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Song Info */}
          <div className="px-8 mb-4">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-white font-bold text-xl truncate">
                  {currentSong?.title || 'Select a song'}
                </p>
                <p className="text-lightgray text-base truncate">
                  {currentSong?.artist || 'No artist'}
                </p>
              </div>
              <button
                onClick={() => setIsLiked(!isLiked)}
                className={`p-2 ${isLiked ? 'text-primary' : 'text-lightgray'}`}
              >
                <Heart className={`w-6 h-6 ${isLiked ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="px-8 mb-6">
            <input
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              onChange={handleSeek}
              className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary"
            />
            <div className="flex justify-between mt-2">
              <span className="text-xs text-lightgray">{formatTime(currentTime)}</span>
              <span className="text-xs text-lightgray">{formatTime(duration)}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="px-8 pb-12">
            <div className="flex items-center justify-between">
              <button
                onClick={toggleShuffle}
                className={`p-3 ${isShuffle ? 'text-primary' : 'text-lightgray'}`}
              >
                <Shuffle className="w-6 h-6" />
              </button>
              <button onClick={prevSong} className="p-3 text-white">
                <SkipBack className="w-8 h-8" />
              </button>
              <button
                onClick={togglePlay}
                className="p-5 rounded-full bg-white text-black"
                disabled={!currentSong}
              >
                {isPlaying ? (
                  <Pause className="w-8 h-8" />
                ) : (
                  <Play className="w-8 h-8 ml-1" />
                )}
              </button>
              <button onClick={nextSong} className="p-3 text-white">
                <SkipForward className="w-8 h-8" />
              </button>
              <button
                onClick={toggleRepeat}
                className={`p-3 ${isRepeat ? 'text-primary' : 'text-lightgray'}`}
              >
                <Repeat className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Player */}
      <div className="hidden lg:block fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-xl border-t border-white/10 player-shadow z-50">
        {/* Close Button */}
        <button
          onClick={() => setIsVisible(false)}
          className="absolute top-2 right-2 p-2 rounded-full text-lightgray hover:text-white hover:bg-white/10 transition-all z-10"
          title="Hide Player"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="px-4 py-3">
          {/* Progress Bar */}
          <div className="flex items-center gap-3 mb-3">
            <span className="text-xs text-lightgray w-12 text-right">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              onChange={handleSeek}
              className="flex-1 h-1 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary hover:[&::-webkit-slider-thumb]:scale-110 transition-all"
            />
            <span className="text-xs text-lightgray w-12">
              {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            {/* Now Playing Info */}
            <div className="flex items-center gap-4 w-1/3">
              <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center border border-white/10">
                {currentSong?.coverUrl ? (
                  <img src={currentSong.coverUrl} alt="" className="w-full h-full rounded-lg object-cover" />
                ) : (
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className={`music-bar w-1 bg-primary rounded-full h-8`} />
                    ))}
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-white font-medium truncate">
                  {currentSong?.title || 'Select a song to play'}
                </p>
                <p className="text-lightgray text-sm truncate">
                  {currentSong?.artist || 'No song playing'}
                </p>
              </div>
              <button
                onClick={() => setIsLiked(!isLiked)}
                className={`p-2 hover:scale-110 transition-transform ${isLiked ? 'text-primary' : 'text-lightgray hover:text-white'
                  }`}
              >
                <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Playback Controls */}
            <div className="flex flex-col items-center gap-2 w-1/3">
              <div className="flex items-center gap-4">
                <button
                  onClick={toggleShuffle}
                  className={`p-2 rounded-full transition-all ${isShuffle ? 'text-primary bg-primary/20' : 'text-lightgray hover:text-white hover:bg-white/10'
                    }`}
                >
                  <Shuffle className="w-4 h-4" />
                </button>

                <button
                  onClick={prevSong}
                  className="p-2 text-lightgray hover:text-white hover:bg-white/10 rounded-full transition-all"
                >
                  <SkipBack className="w-5 h-5" />
                </button>

                <button
                  onClick={togglePlay}
                  className="p-4 rounded-full bg-gradient-to-r from-primary to-green-600 text-white hover:scale-110 transition-transform glow-primary disabled:opacity-50"
                  disabled={!currentSong}
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6" />
                  ) : (
                    <Play className="w-6 h-6 ml-0.5" />
                  )}
                </button>

                <button
                  onClick={nextSong}
                  className="p-2 text-lightgray hover:text-white hover:bg-white/10 rounded-full transition-all"
                >
                  <SkipForward className="w-5 h-5" />
                </button>

                <button
                  onClick={toggleRepeat}
                  className={`p-2 rounded-full transition-all ${isRepeat ? 'text-primary bg-primary/20' : 'text-lightgray hover:text-white hover:bg-white/10'
                    }`}
                >
                  <Repeat className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Volume Controls */}
            <div className="flex items-center justify-end gap-3 w-1/3 pr-8">
              <button
                onClick={toggleMute}
                className="p-2 text-lightgray hover:text-white transition-colors"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-5 h-5" />
                ) : (
                  <Volume2 className="w-5 h-5" />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-24 h-1 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white hover:[&::-webkit-slider-thumb]:scale-110 transition-all"
              />
              <button className="p-2 text-lightgray hover:text-white transition-colors">
                <MoreHorizontal className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
