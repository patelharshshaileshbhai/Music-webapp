import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions)

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Get user stats
        const [playlistsCount, favoritesCount, uploadedSongsCount] = await Promise.all([
            prisma.playlist.count({
                where: { userId: session.user.id },
            }),
            prisma.favorite.count({
                where: { userId: session.user.id },
            }),
            prisma.song.count({
                where: { uploadedBy: session.user.id },
            }),
        ])

        return NextResponse.json({
            playlistsCount,
            favoritesCount,
            uploadedSongsCount,
        })

    } catch (error) {
        console.error('Profile stats error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch profile stats' },
            { status: 500 }
        )
    }
}
