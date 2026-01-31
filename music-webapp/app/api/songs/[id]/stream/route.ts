import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { s3Helper } from '@/lib/s3'
import { cacheHelper } from '@/lib/redis'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    const songId = params.id

    const song = await prisma.song.findUnique({
      where: { id: songId },
    })

    if (!song) {
      return NextResponse.json({ error: 'Song not found' }, { status: 404 })
    }

    // Check if song is public or user owns it
    if (!song.isPublic && song.uploadedBy !== session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Generate signed URL for streaming
    const audioUrl = await s3Helper.getDownloadUrl(song.audioUrl, 3600) // 1 hour expiry
    
    let videoUrl = null
    if (song.videoUrl) {
      videoUrl = await s3Helper.getDownloadUrl(song.videoUrl, 3600)
    }

    // Increment play count
    await cacheHelper.incrementPlayCount(songId)
    
    // Update play count in DB periodically (every 10 plays from cache)
    const playCount = await cacheHelper.getPlayCount(songId)
    if (playCount % 10 === 0) {
      await prisma.song.update({
        where: { id: songId },
        data: { playCount: { increment: 10 } },
      })
    }

    return NextResponse.json({
      audioUrl,
      videoUrl,
      song: {
        id: song.id,
        title: song.title,
        artist: song.artist,
        album: song.album,
        duration: song.duration,
        coverUrl: song.coverUrl,
      },
    })

  } catch (error) {
    console.error('Stream URL error:', error)
    return NextResponse.json(
      { error: 'Failed to get stream URL' },
      { status: 500 }
    )
  }
}
