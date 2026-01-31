# API Documentation

## Authentication

All protected endpoints require authentication via NextAuth session.

### Sign In
```
GET/POST /api/auth/signin
```
Redirects to Google OAuth flow.

### Sign Out
```
GET/POST /api/auth/signout
```
Ends the user session.

---

## Upload Endpoints

### Bulk Upload
Upload multiple audio/video files and create a playlist.

**Endpoint:** `POST /api/upload/bulk`

**Authentication:** Required

**Content-Type:** `multipart/form-data`

**Request Body:**
```typescript
{
  files: File[]           // Array of audio/video files
  playlistName: string    // Name for the playlist
  isPrivate: boolean      // Playlist visibility
}
```

**Response:**
```typescript
{
  success: boolean
  playlist: {
    id: string
    name: string
    userId: string
    isPrivate: boolean
    createdAt: string
  }
  uploadedSongs: Song[]
  errors: Array<{
    file: string
    error: string
  }>
  message: string
}
```

**Example:**
```javascript
const formData = new FormData()
files.forEach(file => formData.append('files', file))
formData.append('playlistName', 'My Awesome Playlist')
formData.append('isPrivate', 'false')

const response = await fetch('/api/upload/bulk', {
  method: 'POST',
  body: formData
})
```

---

## Search Endpoints

### Search Songs
Search for songs with filters and sorting.

**Endpoint:** `GET /api/search`

**Authentication:** Not required (only returns public songs)

**Query Parameters:**
- `q` (string, optional): Search query (searches title, artist, album)
- `genre` (string, optional): Filter by genre
- `artist` (string, optional): Filter by artist
- `sortBy` (string, optional): Sort method
  - `recent` (default): Most recently added
  - `popular`: Most played
  - `title`: Alphabetical by title
  - `artist`: Alphabetical by artist
- `limit` (number, optional): Max results (default: 50)

**Response:**
```typescript
{
  songs: Array<{
    id: string
    title: string
    artist: string
    album: string | null
    duration: number
    genre: string | null
    coverUrl: string | null
    playCount: number
    createdAt: string
    uploader: {
      name: string
      image: string
    }
  }>
  filters: {
    genres: string[]
    artists: string[]
  }
}
```

**Example:**
```javascript
const response = await fetch('/api/search?q=rock&genre=rock&sortBy=popular')
const data = await response.json()
```

---

## Song Endpoints

### Get Stream URL
Get signed URL for streaming a song.

**Endpoint:** `GET /api/songs/[id]/stream`

**Authentication:** Required for private songs

**Path Parameters:**
- `id` (string): Song ID

**Response:**
```typescript
{
  audioUrl: string      // Signed S3 URL for audio
  videoUrl: string | null  // Signed S3 URL for video (if exists)
  song: {
    id: string
    title: string
    artist: string
    album: string | null
    duration: number
    coverUrl: string | null
  }
}
```

**Notes:**
- URLs expire after 1 hour
- Play count is tracked automatically
- Play counts are batched in Redis for performance

**Example:**
```javascript
const response = await fetch(`/api/songs/${songId}/stream`)
const { audioUrl, song } = await response.json()

// Use audioUrl in audio element
audioElement.src = audioUrl
```

---

## Playlist Endpoints

### Get User Playlists
Fetch all playlists for the authenticated user.

**Endpoint:** `GET /api/playlists`

**Authentication:** Required

**Response:**
```typescript
{
  playlists: Array<{
    id: string
    name: string
    description: string | null
    coverUrl: string | null
    isPrivate: boolean
    createdAt: string
    songs: Array<{
      id: string
      order: number
      song: {
        id: string
        title: string
        artist: string
        album: string | null
        duration: number
        coverUrl: string | null
        uploader: {
          name: string
          image: string
        }
      }
    }>
  }>
}
```

### Create Playlist
Create a new empty playlist.

**Endpoint:** `POST /api/playlists`

**Authentication:** Required

**Request Body:**
```typescript
{
  name: string
  description?: string
  isPrivate?: boolean  // default: false
}
```

**Response:**
```typescript
{
  playlist: {
    id: string
    name: string
    description: string | null
    isPrivate: boolean
    userId: string
    createdAt: string
  }
}
```

---

## Favorites Endpoints

### Get Favorites
Fetch all favorite songs for the authenticated user.

**Endpoint:** `GET /api/favorites`

**Authentication:** Required

**Response:**
```typescript
{
  favorites: Array<{
    id: string
    createdAt: string
    song: {
      id: string
      title: string
      artist: string
      album: string | null
      duration: number
      coverUrl: string | null
      uploader: {
        name: string
        image: string
      }
    }
  }>
}
```

### Add Favorite
Add a song to favorites.

**Endpoint:** `POST /api/favorites`

**Authentication:** Required

**Request Body:**
```typescript
{
  songId: string
}
```

**Response:**
```typescript
{
  favorite: {
    id: string
    userId: string
    songId: string
    createdAt: string
  }
}
```

### Remove Favorite
Remove a song from favorites.

**Endpoint:** `DELETE /api/favorites`

**Authentication:** Required

**Query Parameters:**
- `songId` (string): Song ID to remove

**Response:**
```typescript
{
  success: boolean
}
```

---

## Data Models

### Song
```typescript
{
  id: string
  title: string
  artist: string
  album: string | null
  duration: number        // in seconds
  genre: string | null
  coverUrl: string | null
  audioUrl: string        // S3 key
  videoUrl: string | null // S3 key
  fileSize: bigint
  format: string          // mp3, wav, flac, etc.
  uploadedBy: string      // User ID
  isPublic: boolean
  playCount: number
  createdAt: string
  updatedAt: string
}
```

### Playlist
```typescript
{
  id: string
  name: string
  description: string | null
  coverUrl: string | null
  userId: string
  isPrivate: boolean
  createdAt: string
  updatedAt: string
  songs: PlaylistSong[]
}
```

### User
```typescript
{
  id: string
  email: string
  name: string | null
  image: string | null
  googleId: string | null
  createdAt: string
  updatedAt: string
}
```

---

## Error Responses

All endpoints return errors in this format:

```typescript
{
  error: string  // Human-readable error message
}
```

**Common HTTP Status Codes:**
- `200`: Success
- `400`: Bad Request (invalid input)
- `401`: Unauthorized (not signed in)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found
- `500`: Internal Server Error

---

## Rate Limiting

Currently, no rate limiting is implemented. Consider adding rate limiting for production:

**Recommended Limits:**
- Upload: 10 requests/hour per user
- Search: 100 requests/minute per IP
- Stream: 1000 requests/hour per user

---

## Caching Strategy

### Redis Caching
- **Song Metadata**: 1 hour TTL
- **Playlist Data**: 30 minutes TTL
- **Search Results**: 10 minutes TTL
- **Play Counts**: Aggregated every 10 plays

### Cache Invalidation
Caches are automatically invalidated on:
- Song upload
- Playlist modification
- Favorite addition/removal
- Song deletion

---

## WebSocket Support (Future)

Not currently implemented, but recommended for:
- Real-time play counts
- Live playlist updates
- User presence indicators
- Collaborative playlists

---

## Best Practices

### File Uploads
1. Validate file types on client and server
2. Limit file sizes (recommended: 50MB max)
3. Use presigned URLs for direct S3 uploads when possible
4. Implement chunked uploads for large files

### Audio Streaming
1. Use signed URLs with short expiration
2. Implement progressive streaming
3. Cache frequently accessed songs
4. Use CDN for better performance

### Search
1. Implement debouncing on client side
2. Use full-text search for better results
3. Cache popular searches
4. Implement pagination for large result sets

---

## Example Integration

### Complete Upload Flow
```javascript
// 1. Select files
const files = document.getElementById('fileInput').files

// 2. Create FormData
const formData = new FormData()
Array.from(files).forEach(file => {
  formData.append('files', file)
})
formData.append('playlistName', 'Summer Vibes 2024')
formData.append('isPrivate', 'false')

// 3. Upload with progress
const xhr = new XMLHttpRequest()
xhr.upload.addEventListener('progress', (e) => {
  const percent = (e.loaded / e.total) * 100
  console.log(`Upload progress: ${percent}%`)
})

xhr.addEventListener('load', () => {
  const response = JSON.parse(xhr.responseText)
  console.log('Upload complete:', response)
})

xhr.open('POST', '/api/upload/bulk')
xhr.send(formData)
```

### Complete Search Flow
```javascript
// 1. Debounced search function
let searchTimeout
function handleSearch(query) {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(async () => {
    const params = new URLSearchParams({
      q: query,
      sortBy: 'popular',
      limit: '20'
    })
    
    const response = await fetch(`/api/search?${params}`)
    const data = await response.json()
    
    displayResults(data.songs)
  }, 300)
}

// 2. Apply filters
async function applyFilters(genre, artist) {
  const params = new URLSearchParams({
    genre: genre,
    artist: artist,
    sortBy: 'recent'
  })
  
  const response = await fetch(`/api/search?${params}`)
  const data = await response.json()
  
  displayResults(data.songs)
  updateFilterOptions(data.filters)
}
```

---

For more examples and implementation details, see the source code in `/app/api/`.
