'use client'

import { createContext, useContext, useState, useRef, useCallback, ReactNode } from 'react'

export interface Song {
    id: string
    title: string
    artist: string
    audioUrl: string
    coverUrl?: string | null
    duration?: number
}

interface PlayerContextType {
    // Current song
    currentSong: Song | null
    playlist: Song[]
    currentIndex: number

    // Playback state
    isPlaying: boolean
    currentTime: number
    duration: number
    volume: number
    isMuted: boolean
    isRepeat: boolean
    isShuffle: boolean

    // Actions
    playSong: (song: Song, playlist?: Song[]) => void
    togglePlay: () => void
    pause: () => void
    play: () => void
    nextSong: () => void
    prevSong: () => void
    seek: (time: number) => void
    setVolume: (volume: number) => void
    toggleMute: () => void
    toggleRepeat: () => void
    toggleShuffle: () => void

    // Audio ref for Player component
    audioRef: React.RefObject<HTMLAudioElement | null>
    setCurrentTime: (time: number) => void
    setDuration: (duration: number) => void
}

const PlayerContext = createContext<PlayerContextType | null>(null)

export function usePlayer() {
    const context = useContext(PlayerContext)
    if (!context) {
        throw new Error('usePlayer must be used within a PlayerProvider')
    }
    return context
}

export function PlayerProvider({ children }: { children: ReactNode }) {
    const [currentSong, setCurrentSong] = useState<Song | null>(null)
    const [playlist, setPlaylist] = useState<Song[]>([])
    const [currentIndex, setCurrentIndex] = useState(0)

    const [isPlaying, setIsPlaying] = useState(false)
    const [currentTime, setCurrentTime] = useState(0)
    const [duration, setDuration] = useState(0)
    const [volume, setVolumeState] = useState(1)
    const [isMuted, setIsMuted] = useState(false)
    const [isRepeat, setIsRepeat] = useState(false)
    const [isShuffle, setIsShuffle] = useState(false)

    const audioRef = useRef<HTMLAudioElement>(null)

    const playSong = useCallback((song: Song, songPlaylist?: Song[]) => {
        setCurrentSong(song)
        if (songPlaylist) {
            setPlaylist(songPlaylist)
            const index = songPlaylist.findIndex(s => s.id === song.id)
            setCurrentIndex(index >= 0 ? index : 0)
        }

        // Load and play the audio
        if (audioRef.current) {
            audioRef.current.src = song.audioUrl
            audioRef.current.load()
            audioRef.current.play()
                .then(() => setIsPlaying(true))
                .catch(err => console.error('Playback failed:', err))
        }
    }, [])

    const togglePlay = useCallback(() => {
        if (!audioRef.current || !currentSong) return

        if (isPlaying) {
            audioRef.current.pause()
            setIsPlaying(false)
        } else {
            audioRef.current.play()
                .then(() => setIsPlaying(true))
                .catch(err => console.error('Playback failed:', err))
        }
    }, [isPlaying, currentSong])

    const pause = useCallback(() => {
        if (audioRef.current) {
            audioRef.current.pause()
            setIsPlaying(false)
        }
    }, [])

    const play = useCallback(() => {
        if (audioRef.current && currentSong) {
            audioRef.current.play()
                .then(() => setIsPlaying(true))
                .catch(err => console.error('Playback failed:', err))
        }
    }, [currentSong])

    const nextSong = useCallback(() => {
        if (playlist.length === 0) return

        let nextIndex: number
        if (isShuffle) {
            nextIndex = Math.floor(Math.random() * playlist.length)
        } else {
            nextIndex = (currentIndex + 1) % playlist.length
        }

        setCurrentIndex(nextIndex)
        playSong(playlist[nextIndex], playlist)
    }, [playlist, currentIndex, isShuffle, playSong])

    const prevSong = useCallback(() => {
        if (playlist.length === 0) return

        // If more than 3 seconds in, restart current song
        if (currentTime > 3) {
            if (audioRef.current) {
                audioRef.current.currentTime = 0
                setCurrentTime(0)
            }
            return
        }

        const prevIndex = currentIndex === 0 ? playlist.length - 1 : currentIndex - 1
        setCurrentIndex(prevIndex)
        playSong(playlist[prevIndex], playlist)
    }, [playlist, currentIndex, currentTime, playSong])

    const seek = useCallback((time: number) => {
        if (audioRef.current) {
            audioRef.current.currentTime = time
            setCurrentTime(time)
        }
    }, [])

    const setVolume = useCallback((vol: number) => {
        setVolumeState(vol)
        if (audioRef.current) {
            audioRef.current.volume = vol
        }
    }, [])

    const toggleMute = useCallback(() => {
        if (audioRef.current) {
            audioRef.current.muted = !isMuted
            setIsMuted(!isMuted)
        }
    }, [isMuted])

    const toggleRepeat = useCallback(() => {
        setIsRepeat(!isRepeat)
    }, [isRepeat])

    const toggleShuffle = useCallback(() => {
        setIsShuffle(!isShuffle)
    }, [isShuffle])

    return (
        <PlayerContext.Provider
            value={{
                currentSong,
                playlist,
                currentIndex,
                isPlaying,
                currentTime,
                duration,
                volume,
                isMuted,
                isRepeat,
                isShuffle,
                playSong,
                togglePlay,
                pause,
                play,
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
            }}
        >
            {children}
        </PlayerContext.Provider>
    )
}
