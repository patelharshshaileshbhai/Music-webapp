# 🎵 SoundWave - Modern Music Streaming Platform

A feature-rich, Spotify-inspired music streaming web application built with Next.js 15, featuring cloud database support (Supabase/Neon), Redis caching, and AWS S3 storage.

## ✨ Features

### Core Functionality
- 🎧 **Music Streaming** - Stream audio and video files with smooth playback
- 📤 **Bulk Upload** - Upload multiple audio/video files at once
- 🎵 **Playlist Management** - Create, manage, and organize playlists
- ❤️ **Favorites System** - Save and access your favorite tracks
- 🔍 **Advanced Search** - Filter by genre, artist, title with multiple sorting options
- 🔐 **Google OAuth** - Secure authentication with Google Sign-In
- ⚡ **Redis Caching** - Fast content delivery with intelligent caching
- ☁️ **Multi-Database Support** - Choose between Supabase or Neon PostgreSQL

### Technical Features
- **Signed URLs** - Secure audio/video streaming via AWS S3
- **Private/Public Playlists** - Control visibility of your music
- **Automatic Favorites** - Uploaded songs auto-added to favorites
- **Play Count Tracking** - Analytics on song popularity
- **Responsive Design** - Beautiful UI that works on all devices
- **Real-time Updates** - Dynamic content with server-side rendering

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Database**: PostgreSQL (Supabase or Neon)
- **ORM**: Prisma
- **Caching**: Redis (Upstash recommended)
- **Storage**: AWS S3
- **Authentication**: NextAuth.js with Google OAuth
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI
- **Icons**: Lucide React

## 📋 Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- PostgreSQL database (Supabase or Neon account)
- Redis instance (Upstash free tier recommended)
- AWS account with S3 bucket
- Google Cloud Console project (for OAuth)

## 🚀 Setup Instructions

### 1. Clone and Install

```bash
# Install dependencies
npm install
# or
yarn install
# or
pnpm install
```

### 2. Database Setup

#### Option A: Supabase (Recommended for beginners)
1. Create account at [supabase.com](https://supabase.com)
2. Create a new project
3. Go to Project Settings > Database
4. Copy the connection string (ensure it includes password)

#### Option B: Neon (Recommended for production)
1. Create account at [neon.tech](https://neon.tech)
2. Create a new project
3. Copy the connection string from the dashboard

### 3. Redis Setup (Upstash - Free Tier)
1. Create account at [upstash.com](https://upstash.com)
2. Create a new Redis database
3. Select region closest to your users
4. Copy the Redis URL from dashboard

### 4. AWS S3 Setup
1. Create an AWS account
2. Create an S3 bucket:
   - Choose a unique bucket name
   - Select your preferred region
   - Disable "Block all public access" (we'll use signed URLs)
3. Create IAM user with S3 access:
   - Go to IAM > Users > Add User
   - Attach policy: `AmazonS3FullAccess`
   - Save Access Key ID and Secret Access Key

### 5. Google OAuth Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable Google+ API
4. Go to Credentials > Create Credentials > OAuth 2.0 Client ID
5. Configure OAuth consent screen
6. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://yourdomain.com/api/auth/callback/google` (production)
7. Copy Client ID and Client Secret

### 6. Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Fill in your credentials:

```env
# Database Provider (supabase or neon)
DATABASE_PROVIDER=supabase

# Supabase
SUPABASE_DATABASE_URL="postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres"

# Neon (if using Neon instead)
NEON_DATABASE_URL="postgresql://[user]:[password]@[endpoint].neon.tech/[dbname]"

# Redis (Upstash)
REDIS_URL="redis://default:[password]@[endpoint].upstash.io:6379"

# AWS S3
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key_here
AWS_SECRET_ACCESS_KEY=your_secret_key_here
AWS_BUCKET_NAME=your-music-bucket-name

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-random-secret-key-min-32-chars

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

### 7. Generate NEXTAUTH_SECRET

```bash
# Using OpenSSL
openssl rand -base64 32

# Or using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 8. Database Migration

```bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma db push

# (Optional) View database in Prisma Studio
npx prisma studio
```

### 9. Run Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Visit [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
music-webapp/
├── app/
│   ├── api/              # API routes
│   │   ├── auth/         # NextAuth configuration
│   │   ├── upload/       # File upload endpoints
│   │   ├── search/       # Search functionality
│   │   ├── songs/        # Song management
│   │   ├── playlists/    # Playlist CRUD
│   │   └── favorites/    # Favorites management
│   ├── upload/           # Upload page
│   ├── search/           # Search page
│   ├── library/          # User library
│   ├── favorites/        # Favorites page
│   ├── settings/         # Settings page
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Home page
│   └── globals.css       # Global styles
├── components/
│   ├── Sidebar.tsx       # Navigation sidebar
│   └── Player.tsx        # Audio player
├── lib/
│   ├── db.ts            # Database client
│   ├── redis.ts         # Redis client & helpers
│   ├── s3.ts            # AWS S3 utilities
│   └── auth.ts          # NextAuth config
├── prisma/
│   └── schema.prisma    # Database schema
└── public/              # Static assets
```

## 🎨 Features Breakdown

### Upload System
- Drag & drop interface
- Bulk file upload (multiple files at once)
- Automatic metadata extraction from filenames
- Format: "Artist - Title.mp3"
- Supported formats: MP3, WAV, FLAC, OGG, MP4, WEBM
- Auto-creation of playlists
- Automatic favorite addition
- Private/public visibility control

### Search & Discovery
- Real-time search across title, artist, album
- Genre filtering
- Artist filtering
- Multiple sort options (recent, popular, alphabetical)
- Cached results for performance

### Player (TODO: Integrate with actual songs)
- Play/pause controls
- Volume control with mute
- Seek/progress bar
- Shuffle mode
- Repeat mode
- Now playing display
- Like/unlike from player

### Caching Strategy
- Song metadata cached for 1 hour
- Playlist data cached for 30 minutes
- Search results cached for 10 minutes
- Play counts aggregated in Redis before DB write
- Automatic cache invalidation on updates

## 🔧 Configuration Options

### Database Provider Selection
Switch between Supabase and Neon by changing `DATABASE_PROVIDER` in `.env`:

```env
DATABASE_PROVIDER=supabase  # or 'neon'
```

### Redis Configuration
Using Upstash (free tier):
- 10,000 commands/day
- 256 MB storage
- Perfect for development and small-scale production

### AWS S3 Best Practices
1. Enable versioning for backup
2. Set lifecycle policies to archive old files
3. Use CloudFront CDN for better performance (optional)
4. Monitor costs with AWS Budgets

## 🎯 Free Tier Resources

### Recommended Free Services
1. **Database**: Supabase (500 MB, 2GB bandwidth)
2. **Redis**: Upstash (10K commands/day)
3. **Auth**: Google OAuth (free)
4. **Hosting**: Vercel (100GB bandwidth/month)
5. **Storage**: AWS S3 (5GB free for 12 months)

### Free Music APIs (Optional)
- **Jamendo API**: Free music library
- **Free Music Archive**: Public domain music
- **Musixmatch**: Lyrics API

## 🚢 Deployment

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
```

### Docker (Alternative)
```bash
# Build image
docker build -t music-webapp .

# Run container
docker run -p 3000:3000 --env-file .env music-webapp
```

## 🔒 Security Best Practices

1. **Never commit `.env` file** - Already in `.gitignore`
2. **Rotate secrets regularly** - Especially AWS keys
3. **Use signed URLs** - All S3 files use presigned URLs
4. **Validate uploads** - File type checking implemented
5. **Rate limiting** - Consider adding rate limits to API routes
6. **CORS configuration** - Properly configure S3 bucket CORS

## 🐛 Troubleshooting

### Database Connection Issues
```bash
# Test database connection
npx prisma db pull
```

### Redis Connection Issues
```bash
# Verify Redis URL format
redis://default:[password]@[host]:[port]
```

### S3 Upload Failures
- Check IAM permissions
- Verify bucket region matches `AWS_REGION`
- Ensure bucket CORS is configured

### OAuth Redirect Error
- Verify redirect URIs in Google Console
- Check `NEXTAUTH_URL` matches your domain

## 📚 API Documentation

### Upload Endpoint
```typescript
POST /api/upload/bulk
Content-Type: multipart/form-data

Body:
- files: File[] (audio/video files)
- playlistName: string
- isPrivate: boolean
```

### Search Endpoint
```typescript
GET /api/search?q=query&genre=rock&artist=artist&sortBy=popular
```

### Stream Endpoint
```typescript
GET /api/songs/[id]/stream
Returns: { audioUrl, videoUrl, song }
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Design inspiration from Spotify
- Icons by Lucide
- UI components by Radix UI
- Fonts: Outfit & Righteous (Google Fonts)

## 📧 Support

For issues and questions:
- Open an issue on GitHub
- Check existing documentation
- Review environment setup

---

Built with ❤️ using Next.js, Prisma, and modern web technologies.
