# Deployment Guide for SoundWave

## Quick Deploy to Vercel (Recommended)

### Prerequisites
- GitHub account
- Vercel account (free tier available)
- All environment variables ready

### Steps

1. **Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/music-webapp.git
git push -u origin main
```

2. **Import to Vercel**
- Go to [vercel.com](https://vercel.com)
- Click "New Project"
- Import your GitHub repository
- Vercel will auto-detect Next.js

3. **Configure Environment Variables**
Add all variables from `.env.example`:
```
DATABASE_PROVIDER=supabase
SUPABASE_DATABASE_URL=your_url_here
REDIS_URL=your_redis_url
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_BUCKET_NAME=your_bucket
NEXTAUTH_URL=https://yourapp.vercel.app
NEXTAUTH_SECRET=your_secret
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
```

4. **Deploy**
- Click "Deploy"
- Wait for build to complete
- Your app will be live at `https://yourapp.vercel.app`

5. **Post-Deployment**
- Update Google OAuth redirect URIs with your Vercel URL
- Test all functionality
- Monitor usage in Vercel dashboard

## Database Migration on Vercel

Vercel will automatically run `prisma generate` during build.

To manually run migrations:
```bash
# Install Vercel CLI
npm i -g vercel

# Link project
vercel link

# Run command
vercel env pull .env.production.local
npx prisma db push
```

## Alternative: Docker Deployment

### Create Dockerfile
```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npx prisma generate
RUN npm run build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

### Deploy with Docker
```bash
# Build
docker build -t music-webapp .

# Run
docker run -p 3000:3000 --env-file .env music-webapp
```

## AWS Elastic Beanstalk

1. **Install EB CLI**
```bash
pip install awsebcli
```

2. **Initialize**
```bash
eb init -p node.js music-webapp
```

3. **Create Environment**
```bash
eb create music-webapp-env
```

4. **Set Environment Variables**
```bash
eb setenv DATABASE_PROVIDER=supabase \
  SUPABASE_DATABASE_URL=your_url \
  REDIS_URL=your_redis_url \
  # ... add all vars
```

5. **Deploy**
```bash
eb deploy
```

## Monitoring & Performance

### Recommended Tools
- **Vercel Analytics** - Built-in performance monitoring
- **Sentry** - Error tracking
- **LogRocket** - Session replay
- **AWS CloudWatch** - S3 monitoring

### Environment-Specific Settings

#### Production
```env
NODE_ENV=production
NEXTAUTH_URL=https://yourdomain.com
```

#### Staging
```env
NODE_ENV=staging
NEXTAUTH_URL=https://staging.yourdomain.com
```

## Cost Optimization

### Free Tier Usage
- **Vercel**: 100GB bandwidth/month
- **Supabase**: 500MB database, 2GB bandwidth
- **Upstash Redis**: 10K commands/day
- **AWS S3**: 5GB storage (first 12 months)

### Scaling Considerations
1. **Database**: Upgrade to paid Supabase/Neon when >500MB
2. **Redis**: Upstash paid tier at 10K+ commands/day
3. **Storage**: Monitor S3 costs, implement lifecycle policies
4. **CDN**: Add CloudFront for global distribution

## Security Checklist

- [ ] All environment variables set securely
- [ ] HTTPS enforced (Vercel does this automatically)
- [ ] Google OAuth redirect URIs updated
- [ ] S3 bucket permissions reviewed
- [ ] Rate limiting implemented (optional)
- [ ] Error logging configured
- [ ] CORS properly configured

## Troubleshooting Deployment

### Build Fails
```bash
# Clear cache and rebuild
vercel --force

# Check build logs
vercel logs
```

### Database Connection Issues
- Verify DATABASE_URL is accessible from Vercel IPs
- Supabase: Check connection pooling settings
- Neon: Ensure project is not paused

### S3 Access Denied
- Verify IAM user has correct permissions
- Check bucket region matches AWS_REGION
- Review CORS configuration

## Post-Deployment Testing

1. **Sign In Flow**: Test Google OAuth
2. **Upload**: Try uploading audio files
3. **Search**: Test search functionality
4. **Playlists**: Create and manage playlists
5. **Favorites**: Add/remove favorites
6. **Player**: Test audio playback

## Rollback

### Vercel
```bash
# List deployments
vercel ls

# Rollback to previous
vercel rollback [deployment-url]
```

### Git
```bash
git revert HEAD
git push
```

## Support

If you encounter issues:
1. Check Vercel deployment logs
2. Review environment variables
3. Test database connectivity
4. Verify AWS S3 permissions
5. Check Redis connection

---

Happy deploying! 🚀
