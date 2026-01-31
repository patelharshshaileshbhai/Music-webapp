import Redis from 'ioredis'

const globalForRedis = globalThis as unknown as {
  redis: Redis | undefined
}

// Check if Redis URL is configured properly
const isRedisConfigured = () => {
  const url = process.env.REDIS_URL
  // Check for common placeholder patterns
  return url &&
    !url.includes('redis-12345') &&
    !url.includes('password@redis') &&
    !url.includes('your-redis')
}

// Create Redis instance only if properly configured
const createRedisClient = (): Redis | null => {
  if (!isRedisConfigured()) {
    console.warn('Redis not configured, caching disabled')
    return null
  }

  try {
    return new Redis(process.env.REDIS_URL!, {
      maxRetriesPerRequest: 3,
      enableReadyCheck: false,
      lazyConnect: true,
    })
  } catch (error) {
    console.warn('Failed to create Redis client:', error)
    return null
  }
}

export const redis = globalForRedis.redis ?? createRedisClient()

if (process.env.NODE_ENV !== 'production' && redis) {
  globalForRedis.redis = redis
}

// Cache helper functions with fallback for when Redis is not available
export const cacheHelper = {
  // Cache song data
  async cacheSong(songId: string, data: any, ttl: number = 3600) {
    if (!redis) return
    try {
      await redis.setex(`song:${songId}`, ttl, JSON.stringify(data))
    } catch (error) {
      console.warn('Redis cache error:', error)
    }
  },

  async getCachedSong(songId: string) {
    if (!redis) return null
    try {
      const cached = await redis.get(`song:${songId}`)
      return cached ? JSON.parse(cached) : null
    } catch (error) {
      console.warn('Redis get error:', error)
      return null
    }
  },

  // Cache playlist data
  async cachePlaylist(playlistId: string, data: any, ttl: number = 1800) {
    if (!redis) return
    try {
      await redis.setex(`playlist:${playlistId}`, ttl, JSON.stringify(data))
    } catch (error) {
      console.warn('Redis cache error:', error)
    }
  },

  async getCachedPlaylist(playlistId: string) {
    if (!redis) return null
    try {
      const cached = await redis.get(`playlist:${playlistId}`)
      return cached ? JSON.parse(cached) : null
    } catch (error) {
      console.warn('Redis get error:', error)
      return null
    }
  },

  // Cache search results
  async cacheSearchResults(query: string, data: any, ttl: number = 600) {
    if (!redis) return
    try {
      await redis.setex(`search:${query}`, ttl, JSON.stringify(data))
    } catch (error) {
      console.warn('Redis cache error:', error)
    }
  },

  async getCachedSearchResults(query: string) {
    if (!redis) return null
    try {
      const cached = await redis.get(`search:${query}`)
      return cached ? JSON.parse(cached) : null
    } catch (error) {
      console.warn('Redis get error:', error)
      return null
    }
  },

  // Increment play count
  async incrementPlayCount(songId: string) {
    if (!redis) return
    try {
      await redis.incr(`plays:${songId}`)
    } catch (error) {
      console.warn('Redis incr error:', error)
    }
  },

  async getPlayCount(songId: string) {
    if (!redis) return 0
    try {
      const count = await redis.get(`plays:${songId}`)
      return count ? parseInt(count) : 0
    } catch (error) {
      console.warn('Redis get error:', error)
      return 0
    }
  },

  // Invalidate cache
  async invalidateSong(songId: string) {
    if (!redis) return
    try {
      await redis.del(`song:${songId}`)
    } catch (error) {
      console.warn('Redis del error:', error)
    }
  },

  async invalidatePlaylist(playlistId: string) {
    if (!redis) return
    try {
      await redis.del(`playlist:${playlistId}`)
    } catch (error) {
      console.warn('Redis del error:', error)
    }
  },

  async invalidateUserCache(userId: string) {
    if (!redis) return
    try {
      const keys = await redis.keys(`user:${userId}:*`)
      if (keys.length > 0) {
        await redis.del(...keys)
      }
    } catch (error) {
      console.warn('Redis invalidate error:', error)
    }
  },
}
