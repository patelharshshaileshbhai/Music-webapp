import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { cacheHelper } from '@/lib/redis'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q') || ''
    const genre = searchParams.get('genre')
    const artist = searchParams.get('artist')
    const sortBy = searchParams.get('sortBy') || 'recent'
    const limit = parseInt(searchParams.get('limit') || '50')

    // Check cache first
    const cacheKey = `${query}-${genre}-${artist}-${sortBy}`
    const cached = await cacheHelper.getCachedSearchResults(cacheKey)
    
    if (cached) {
      return NextResponse.json(cached)
    }

    // Build where clause
    const where: any = {
      isPublic: true,
    }

    if (query) {
      where.OR = [
        { title: { contains: query, mode: 'insensitive' } },
        { artist: { contains: query, mode: 'insensitive' } },
        { album: { contains: query, mode: 'insensitive' } },
      ]
    }

    if (genre) {
      where.genre = { contains: genre, mode: 'insensitive' }
    }

    if (artist) {
      where.artist = { contains: artist, mode: 'insensitive' }
    }

    // Build order by clause
    let orderBy: any = {}
    switch (sortBy) {
      case 'popular':
        orderBy = { playCount: 'desc' }
        break
      case 'recent':
        orderBy = { createdAt: 'desc' }
        break
      case 'title':
        orderBy = { title: 'asc' }
        break
      case 'artist':
        orderBy = { artist: 'asc' }
        break
      default:
        orderBy = { createdAt: 'desc' }
    }

    const songs = await prisma.song.findMany({
      where,
      orderBy,
      take: limit,
      include: {
        uploader: {
          select: {
            name: true,
            image: true,
          },
        },
      },
    })

    // Get unique genres and artists for filters
    const genres = await prisma.song.findMany({
      where: { isPublic: true, genre: { not: null } },
      select: { genre: true },
      distinct: ['genre'],
    })

    const artists = await prisma.song.findMany({
      where: { isPublic: true },
      select: { artist: true },
      distinct: ['artist'],
      take: 100,
    })

    const result = {
      songs,
      filters: {
        genres: genres.map(g => g.genre).filter(Boolean),
        artists: artists.map(a => a.artist),
      },
    }

    // Cache results
    await cacheHelper.cacheSearchResults(cacheKey, result, 600)

    return NextResponse.json(result)

  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json(
      { error: 'Search failed' },
      { status: 500 }
    )
  }
}
