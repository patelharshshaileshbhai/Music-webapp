'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { User, Mail, Calendar, Music, Heart, ListMusic, ArrowLeft, Shield } from 'lucide-react'
import Link from 'next/link'

interface UserStats {
    playlistsCount: number
    favoritesCount: number
    uploadedSongsCount: number
}

export default function ProfilePage() {
    const { data: session, status } = useSession()
    const router = useRouter()
    const [stats, setStats] = useState<UserStats>({
        playlistsCount: 0,
        favoritesCount: 0,
        uploadedSongsCount: 0,
    })
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/api/auth/signin')
        }
    }, [status, router])

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await fetch('/api/profile/stats')
                if (response.ok) {
                    const data = await response.json()
                    setStats(data)
                }
            } catch (error) {
                console.error('Failed to fetch stats:', error)
            } finally {
                setLoading(false)
            }
        }

        if (session) {
            fetchStats()
        }
    }, [session])

    if (status === 'loading') {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    if (!session) {
        return null
    }

    const memberSince = session.user?.email ? new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
    }) : 'Unknown'

    return (
        <div className="min-h-screen p-4 sm:p-6 lg:p-8">
            <div className="max-w-4xl mx-auto">
                {/* Back Button */}
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-lightgray hover:text-white transition-colors mb-6 sm:mb-8"
                >
                    <ArrowLeft className="w-5 h-5" />
                    <span>Back to Home</span>
                </Link>

                {/* Profile Header */}
                <div className="relative mb-8">
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-purple-500/20 to-pink-500/20 rounded-3xl blur-xl" />
                    <div className="relative bg-white/5 border border-white/10 rounded-3xl p-8">
                        <div className="flex flex-col md:flex-row items-center gap-8">
                            {/* Profile Image */}
                            <div className="relative">
                                <div className="w-32 h-32 rounded-full bg-gradient-to-r from-primary to-purple-500 p-1">
                                    {session.user?.image ? (
                                        <img
                                            src={session.user.image}
                                            alt={session.user.name || 'Profile'}
                                            className="w-full h-full rounded-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full rounded-full bg-darkgray flex items-center justify-center">
                                            <User className="w-16 h-16 text-lightgray" />
                                        </div>
                                    )}
                                </div>
                                <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-primary rounded-full flex items-center justify-center border-4 border-darkgray">
                                    <Shield className="w-5 h-5 text-white" />
                                </div>
                            </div>

                            {/* User Info */}
                            <div className="flex-1 text-center md:text-left">
                                <h1 className="text-4xl font-display gradient-text mb-2">
                                    {session.user?.name || 'Music Lover'}
                                </h1>
                                <div className="flex flex-col md:flex-row md:items-center gap-4 text-lightgray">
                                    <div className="flex items-center justify-center md:justify-start gap-2">
                                        <Mail className="w-4 h-4" />
                                        <span>{session.user?.email}</span>
                                    </div>
                                    <div className="hidden md:block w-1 h-1 bg-lightgray rounded-full" />
                                    <div className="flex items-center justify-center md:justify-start gap-2">
                                        <Calendar className="w-4 h-4" />
                                        <span>Member since {memberSince}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                                <ListMusic className="w-6 h-6 text-primary" />
                            </div>
                            <div>
                                <p className="text-lightgray text-sm">Playlists</p>
                                <p className="text-3xl font-bold text-white">
                                    {loading ? '...' : stats.playlistsCount}
                                </p>
                            </div>
                        </div>
                        <Link
                            href="/library"
                            className="text-sm text-primary hover:underline"
                        >
                            View all playlists →
                        </Link>
                    </div>

                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-12 h-12 rounded-xl bg-pink-500/20 flex items-center justify-center">
                                <Heart className="w-6 h-6 text-pink-500" />
                            </div>
                            <div>
                                <p className="text-lightgray text-sm">Favorites</p>
                                <p className="text-3xl font-bold text-white">
                                    {loading ? '...' : stats.favoritesCount}
                                </p>
                            </div>
                        </div>
                        <Link
                            href="/favorites"
                            className="text-sm text-pink-500 hover:underline"
                        >
                            View favorites →
                        </Link>
                    </div>

                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                                <Music className="w-6 h-6 text-purple-500" />
                            </div>
                            <div>
                                <p className="text-lightgray text-sm">Uploaded Songs</p>
                                <p className="text-3xl font-bold text-white">
                                    {loading ? '...' : stats.uploadedSongsCount}
                                </p>
                            </div>
                        </div>
                        <Link
                            href="/upload"
                            className="text-sm text-purple-500 hover:underline"
                        >
                            Upload more →
                        </Link>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                    <h3 className="text-xl font-semibold text-white mb-4">Quick Actions</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Link
                            href="/upload"
                            className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white/5 hover:bg-primary/20 border border-white/10 hover:border-primary/30 transition-all"
                        >
                            <Music className="w-8 h-8 text-primary" />
                            <span className="text-sm text-lightgray">Upload Music</span>
                        </Link>
                        <Link
                            href="/library"
                            className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white/5 hover:bg-primary/20 border border-white/10 hover:border-primary/30 transition-all"
                        >
                            <ListMusic className="w-8 h-8 text-primary" />
                            <span className="text-sm text-lightgray">My Library</span>
                        </Link>
                        <Link
                            href="/favorites"
                            className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white/5 hover:bg-primary/20 border border-white/10 hover:border-primary/30 transition-all"
                        >
                            <Heart className="w-8 h-8 text-primary" />
                            <span className="text-sm text-lightgray">Favorites</span>
                        </Link>
                        <Link
                            href="/search"
                            className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white/5 hover:bg-primary/20 border border-white/10 hover:border-primary/30 transition-all"
                        >
                            <User className="w-8 h-8 text-primary" />
                            <span className="text-sm text-lightgray">Discover</span>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
