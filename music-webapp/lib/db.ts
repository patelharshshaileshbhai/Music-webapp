import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Determine which database URL to use based on provider
const getDatabaseUrl = () => {
  // Force read from process.env and normalize
  const provider = (process.env.DATABASE_PROVIDER || 'supabase').toLowerCase().trim()

  console.log(`[db.ts] Using database provider: ${provider}`)

  if (provider === 'neon') {
    const url = process.env.NEON_DATABASE_URL
    if (!url) {
      throw new Error('NEON_DATABASE_URL is not set in .env file')
    }
    console.log(`[db.ts] Connecting to Neon database`)
    return url
  } else if (provider === 'supabase') {
    const url = process.env.SUPABASE_DATABASE_URL
    if (!url) {
      throw new Error('SUPABASE_DATABASE_URL is not set in .env file')
    }
    console.log(`[db.ts] Connecting to Supabase database`)
    return url
  }

  throw new Error('Invalid DATABASE_PROVIDER. Must be either "supabase" or "neon"')
}

// Set the DATABASE_URL for Prisma
const databaseUrl = getDatabaseUrl()
process.env.DATABASE_URL = databaseUrl

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    datasources: {
      db: {
        url: databaseUrl,
      },
    },
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
