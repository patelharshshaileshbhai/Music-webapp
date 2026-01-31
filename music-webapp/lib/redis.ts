import Redis from 'ioredis'

const globalForRedis = globalThis as unknown as {
  redis: Redis | undefined
}

export const redis =
  globalForRedis.redis ??
  new Redis(process.env.REDIS_URL!, {
    maxRetriesPerRequest: 3,
    enableReadyCheck: false,
    lazyConnect: true,
  })

if (process.env.NODE_ENV !== 'production') globalForRedis.redis = redis

// Cache helper functions
export const cacheHelper = {
  // Cache song data
  async cacheSong(songId: string, data: any, ttl: number = 3600) {
    await redis.setex(`song:${songId}`, ttl, JSON.stringify(data))
  },

  async getCachedSong(songId: string) {
    const cached = await redis.get(`song:${songId}`)
    return cached ? JSON.parse(cached) : null
  },

  // Cache playlist data
  async cachePlaylist(playlistId: string, data: any, ttl: number = 1800) {
    await redis.setex(`playlist:${playlistId}`, ttl, JSON.stringify(data))
  },

  async getCachedPlaylist(playlistId: string) {
    const cached = await redis.get(`playlist:${playlistId}`)
    return cached ? JSON.parse(cached) : null
  },

  // Cache search results
  async cacheSearchResults(query: string, data: any, ttl: number = 600) {
    await redis.setex(`search:${query}`, ttl, JSON.stringify(data))
  },

  async getCachedSearchResults(query: string) {
    const cached = await redis.get(`search:${query}`)
    return cached ? JSON.parse(cached) : null
  },

  // Increment play count
  async incrementPlayCount(songId: string) {
    await redis.incr(`plays:${songId}`)
  },

  async getPlayCount(songId: string) {
    const count = await redis.get(`plays:${songId}`)
    return count ? parseInt(count) : 0
  },

  // Invalidate cache
  async invalidateSong(songId: string) {
    await redis.del(`song:${songId}`)
  },

  async invalidatePlaylist(playlistId: string) {
    await redis.del(`playlist:${playlistId}`)
  },

  async invalidateUserCache(userId: string) {
    const keys = await redis.keys(`user:${userId}:*`)
    if (keys.length > 0) {
      await redis.del(...keys)
    }
  },
}
