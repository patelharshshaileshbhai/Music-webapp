import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { storageHelper } from '@/lib/storage'
import { cacheHelper } from '@/lib/redis'
import { serializeData } from '@/lib/serialize'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const files = formData.getAll('files') as File[]
    const playlistName = formData.get('playlistName') as string || 'My Playlist'
    const isPrivate = formData.get('isPrivate') === 'true'

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 })
    }

    // Create playlist first
    const playlist = await prisma.playlist.create({
      data: {
        name: playlistName,
        userId: session.user.id,
        isPrivate,
      },
    })

    const uploadedSongs = []
    const errors = []

    // Process each file
    for (let i = 0; i < files.length; i++) {
      const file = files[i]

      try {
        // Validate file type
        const validAudioTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/flac', 'audio/ogg']
        const validVideoTypes = ['video/mp4', 'video/webm']

        if (!validAudioTypes.includes(file.type) && !validVideoTypes.includes(file.type)) {
          errors.push({ file: file.name, error: 'Invalid file type' })
          continue
        }

        // Read file buffer
        const buffer = Buffer.from(await file.arrayBuffer())

        // Generate storage key
        const fileType = validVideoTypes.includes(file.type) ? 'video' : 'audio'
        const storageKey = storageHelper.generateFileKey(session.user.id, file.name, fileType)

        // Upload to storage (AWS S3 or Cloudinary based on STORAGE_PROVIDER)
        const uploadedUrl = await storageHelper.uploadFile(storageKey, buffer, file.type)

        // Extract metadata from filename (basic parsing)
        const filename = file.name.replace(/\.[^/.]+$/, '')
        const parts = filename.split('-')
        const artist = parts[0]?.trim() || 'Unknown Artist'
        const title = parts[1]?.trim() || filename

        // Create song record
        const song = await prisma.song.create({
          data: {
            title,
            artist,
            duration: 0, // Will be updated client-side
            audioUrl: uploadedUrl,
            videoUrl: fileType === 'video' ? uploadedUrl : null,
            fileSize: BigInt(file.size),
            format: file.type.split('/')[1],
            uploadedBy: session.user.id,
            isPublic: !isPrivate,
          },
        })

        // Add to playlist
        await prisma.playlistSong.create({
          data: {
            playlistId: playlist.id,
            songId: song.id,
            order: i,
          },
        })

        // Add to favorites automatically
        await prisma.favorite.create({
          data: {
            userId: session.user.id,
            songId: song.id,
          },
        })

        uploadedSongs.push(song)

      } catch (error) {
        console.error(`Error processing file ${file.name}:`, error)
        errors.push({ file: file.name, error: 'Upload failed' })
      }
    }

    // Invalidate user cache
    await cacheHelper.invalidateUserCache(session.user.id)

    return NextResponse.json(serializeData({
      success: true,
      playlist,
      uploadedSongs,
      errors,
      message: `Successfully uploaded ${uploadedSongs.length} out of ${files.length} files`,
    }))

  } catch (error) {
    console.error('Bulk upload error:', error)
    return NextResponse.json(
      { error: 'Failed to process upload' },
      { status: 500 }
    )
  }
}
