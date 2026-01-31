#!/usr/bin/env node

/**
 * Database Migration Deployment Script
 * 
 * This script automatically deploys Prisma migrations based on the selected
 * DATABASE_PROVIDER environment variable (supabase or neon).
 * 
 * It runs before `npm run dev` and `npm run build` to ensure the database
 * is always up-to-date with the latest migrations.
 */

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

// Load environment variables from .env file with override
require('dotenv').config({
  path: path.join(__dirname, '..', '.env'),
  override: true  // Override existing env vars
});

function getDatabaseUrl() {
  const provider = (process.env.DATABASE_PROVIDER || 'supabase').toLowerCase().trim();

  console.log(`\n🗄️  Database Provider: ${provider.toUpperCase()}`);

  let databaseUrl;

  if (provider === 'neon') {
    databaseUrl = process.env.NEON_DATABASE_URL;
    if (!databaseUrl) {
      console.error('❌ Error: NEON_DATABASE_URL is not set in .env file');
      process.exit(1);
    }
  } else if (provider === 'supabase') {
    databaseUrl = process.env.SUPABASE_DATABASE_URL;
    if (!databaseUrl) {
      console.error('❌ Error: SUPABASE_DATABASE_URL is not set in .env file');
      process.exit(1);
    }
  } else {
    console.error(`❌ Error: Invalid DATABASE_PROVIDER "${provider}". Must be "supabase" or "neon"`);
    process.exit(1);
  }

  return databaseUrl;
}

function deployMigrations() {
  const databaseUrl = getDatabaseUrl();

  // Set DATABASE_URL for Prisma
  process.env.DATABASE_URL = databaseUrl;

  console.log('🚀 Deploying database migrations...\n');

  try {
    // Run prisma migrate deploy
    execSync('npx prisma migrate deploy', {
      stdio: 'inherit',
      env: { ...process.env, DATABASE_URL: databaseUrl },
      cwd: path.join(__dirname, '..')
    });

    console.log('\n✅ Migrations deployed successfully!\n');
  } catch (error) {
    console.error('\n❌ Migration deployment failed!');
    console.error('   This might happen if:');
    console.error('   - Database connection failed');
    console.error('   - Database credentials are incorrect');
    console.error('   - Network issues\n');
    process.exit(1);
  }
}

// Run the migration deployment
deployMigrations();
