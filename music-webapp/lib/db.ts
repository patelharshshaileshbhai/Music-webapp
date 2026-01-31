import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Determine which database URL to use based on provider
const getDatabaseUrl = () => {
  const provider = process.env.DATABASE_PROVIDER || 'supabase'
  
  if (provider === 'neon') {
    return process.env.NEON_DATABASE_URL
  } else if (provider === 'supabase') {
    return process.env.SUPABASE_DATABASE_URL
  }
  
  throw new Error('Invalid DATABASE_PROVIDER. Must be either "supabase" or "neon"')
}

// Set the DATABASE_URL for Prisma
process.env.DATABASE_URL = getDatabaseUrl()

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
