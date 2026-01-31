'use client'

import { useState, useEffect } from 'react'
import { Search as SearchIcon, Filter, X, Play, Music } from 'lucide-react'

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedGenre, setSelectedGenre] = useState('')
  const [selectedArtist, setSelectedArtist] = useState('')
  const [sortBy, setSortBy] = useState('recent')
  const [results, setResults] = useState<any[]>([])
  const [filters, setFilters] = useState<any>({ genres: [], artists: [] })
  const [showFilters, setShowFilters] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (searchQuery || selectedGenre || selectedArtist) {
      performSearch()
    }
  }, [searchQuery, selectedGenre, selectedArtist, sortBy])

  const performSearch = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (searchQuery) params.append('q', searchQuery)
      if (selectedGenre) params.append('genre', selectedGenre)
      if (selectedArtist) params.append('artist', selectedArtist)
      params.append('sortBy', sortBy)

      const response = await fetch(`/api/search?${params}`)
      const data = await response.json()

      setResults(data.songs || [])
      setFilters(data.filters || { genres: [], artists: [] })
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setLoading(false)
    }
  }

  const clearFilters = () => {
    setSelectedGenre('')
    setSelectedArtist('')
    setSortBy('recent')
  }

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      {/* Search Header */}
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display gradient-text mb-4 sm:mb-6">Search Music</h1>

        {/* Search Bar */}
        <div className="relative mb-4">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-lightgray" />
          <input
            type="text"
            placeholder="Search for songs, artists, albums..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-14 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-lightgray focus:outline-none focus:border-primary focus:bg-white/10 transition-all"
          />
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-lightgray hover:text-white hover:bg-white/10 transition-all"
          >
            <Filter className="w-4 h-4" />
            <span>Filters</span>
          </button>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-full text-white focus:outline-none focus:border-primary cursor-pointer"
          >
            <option value="recent">Recent</option>
            <option value="popular">Most Popular</option>
            <option value="title">Title A-Z</option>
            <option value="artist">Artist A-Z</option>
          </select>

          {/* Active Filters */}
          {(selectedGenre || selectedArtist) && (
            <>
              {selectedGenre && (
                <div className="flex items-center gap-2 px-3 py-2 bg-primary/20 border border-primary/30 rounded-full text-primary">
                  <span className="text-sm">Genre: {selectedGenre}</span>
                  <button onClick={() => setSelectedGenre('')}>
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
              {selectedArtist && (
                <div className="flex items-center gap-2 px-3 py-2 bg-primary/20 border border-primary/30 rounded-full text-primary">
                  <span className="text-sm">Artist: {selectedArtist}</span>
                  <button onClick={() => setSelectedArtist('')}>
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
              <button
                onClick={clearFilters}
                className="text-sm text-lightgray hover:text-white underline"
              >
                Clear all
              </button>
            </>
          )}
        </div>

        {/* Expandable Filters */}
        {showFilters && (
          <div className="mt-4 p-6 bg-white/5 border border-white/10 rounded-2xl animate-fade-in">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Genre Filter */}
              <div>
                <h3 className="text-sm font-semibold text-lightgray mb-3">GENRE</h3>
                <div className="flex flex-wrap gap-2">
                  {filters.genres.slice(0, 10).map((genre: string) => (
                    <button
                      key={genre}
                      onClick={() => setSelectedGenre(genre === selectedGenre ? '' : genre)}
                      className={`px-4 py-2 rounded-full text-sm transition-all ${selectedGenre === genre
                          ? 'bg-primary text-white'
                          : 'bg-white/5 text-lightgray hover:bg-white/10 hover:text-white'
                        }`}
                    >
                      {genre}
                    </button>
                  ))}
                </div>
              </div>

              {/* Artist Filter */}
              <div>
                <h3 className="text-sm font-semibold text-lightgray mb-3">ARTIST</h3>
                <div className="flex flex-wrap gap-2">
                  {filters.artists.slice(0, 10).map((artist: string) => (
                    <button
                      key={artist}
                      onClick={() => setSelectedArtist(artist === selectedArtist ? '' : artist)}
                      className={`px-4 py-2 rounded-full text-sm transition-all ${selectedArtist === artist
                          ? 'bg-primary text-white'
                          : 'bg-white/5 text-lightgray hover:bg-white/10 hover:text-white'
                        }`}
                    >
                      {artist}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      <div>
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
          </div>
        ) : results.length > 0 ? (
          <>
            <p className="text-sm sm:text-base text-lightgray mb-4 sm:mb-6">{results.length} results found</p>
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {results.map((song) => (
                <div
                  key={song.id}
                  className="song-card p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 cursor-pointer group"
                >
                  <div className="aspect-square rounded-lg bg-gradient-to-br from-primary/30 to-purple-500/30 mb-4 flex items-center justify-center relative">
                    {song.coverUrl ? (
                      <img src={song.coverUrl} alt="" className="w-full h-full object-cover rounded-lg" />
                    ) : (
                      <Music className="w-12 h-12 text-white/50" />
                    )}
                    <button className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 rounded-lg">
                      <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center shadow-lg">
                        <Play className="w-6 h-6 text-white ml-1" />
                      </div>
                    </button>
                  </div>
                  <h3 className="font-semibold text-white mb-1 truncate">{song.title}</h3>
                  <p className="text-sm text-lightgray truncate">{song.artist}</p>
                  {song.genre && (
                    <span className="inline-block mt-2 px-2 py-1 text-xs bg-primary/20 text-primary rounded-full">
                      {song.genre}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </>
        ) : searchQuery || selectedGenre || selectedArtist ? (
          <div className="text-center py-12">
            <p className="text-lightgray text-lg">No results found. Try different keywords.</p>
          </div>
        ) : (
          <div className="text-center py-12">
            <SearchIcon className="w-16 h-16 text-lightgray/50 mx-auto mb-4" />
            <p className="text-lightgray text-lg">Start searching to discover music</p>
          </div>
        )}
      </div>
    </div>
  )
}
