#!/bin/bash

# SoundWave Setup Script
# This script helps you set up the music webapp quickly

echo "🎵 Welcome to SoundWave Setup!"
echo "================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js $(node -v) detected"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install
echo "✅ Dependencies installed"
echo ""

# Check if .env exists
if [ -f .env ]; then
    echo "⚠️  .env file already exists. Skipping creation."
else
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "✅ .env file created"
    echo ""
    echo "⚠️  IMPORTANT: Edit .env file with your actual credentials"
    echo "   - Database URL (Supabase or Neon)"
    echo "   - Redis URL (Upstash)"
    echo "   - AWS S3 credentials"
    echo "   - Google OAuth credentials"
    echo "   - Generate NEXTAUTH_SECRET with: openssl rand -base64 32"
fi

echo ""
echo "🔑 Generating NEXTAUTH_SECRET..."
if command -v openssl &> /dev/null; then
    SECRET=$(openssl rand -base64 32)
    echo "Your NEXTAUTH_SECRET: $SECRET"
    echo ""
    echo "Add this to your .env file:"
    echo "NEXTAUTH_SECRET=$SECRET"
else
    echo "⚠️  OpenSSL not found. Generate secret manually:"
    echo "   node -e \"console.log(require('crypto').randomBytes(32).toString('base64'))\""
fi

echo ""
echo "📚 Next Steps:"
echo "================================"
echo "1. Edit .env file with your credentials"
echo "2. Set up your database (Supabase or Neon)"
echo "3. Set up Redis (Upstash recommended)"
echo "4. Configure AWS S3 bucket"
echo "5. Set up Google OAuth"
echo ""
echo "Then run:"
echo "  npx prisma generate"
echo "  npx prisma db push"
echo "  npm run dev"
echo ""
echo "📖 See README.md for detailed setup instructions"
echo "🚀 See DEPLOYMENT.md for deployment guide"
echo ""
echo "✨ Setup complete! Happy coding!"
