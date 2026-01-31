'use client'

import { useState, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Upload, X, Music, Check, AlertCircle, Loader } from 'lucide-react'
import { useToast } from '@/components/Toast'

export default function UploadPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const toast = useToast()

  const [files, setFiles] = useState<File[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<any>({})
  const [playlistName, setPlaylistName] = useState('My Playlist')
  const [isPrivate, setIsPrivate] = useState(false)
  const [uploadResults, setUploadResults] = useState<any>(null)

  if (!session) {
    router.push('/api/auth/signin')
    return null
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const droppedFiles = Array.from(e.dataTransfer.files).filter(file =>
      file.type.startsWith('audio/') || file.type.startsWith('video/')
    )
    setFiles(prev => [...prev, ...droppedFiles])
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files)
      setFiles(prev => [...prev, ...selectedFiles])
    }
  }

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleUpload = async () => {
    if (files.length === 0) {
      toast.warning('No files selected', 'Please add some files to upload')
      return
    }

    setUploading(true)
    toast.info('Uploading...', `Processing ${files.length} file(s)`)

    const formData = new FormData()

    files.forEach(file => formData.append('files', file))
    formData.append('playlistName', playlistName)
    formData.append('isPrivate', String(isPrivate))

    try {
      const response = await fetch('/api/upload/bulk', {
        method: 'POST',
        body: formData,
      })

      const result = await response.json()
      setUploadResults(result)

      if (result.success) {
        toast.success('Upload complete!', result.message)
        setTimeout(() => {
          router.push('/library')
        }, 2000)
      } else {
        toast.error('Upload failed', result.error || 'Please try again')
      }
    } catch (error) {
      console.error('Upload error:', error)
      toast.error('Upload failed', 'Network error occurred')
      setUploadResults({ error: 'Upload failed' })
    } finally {
      setUploading(false)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display gradient-text mb-2">Upload Music</h1>
          <p className="text-sm sm:text-base text-lightgray">
            Upload your audio and video files to create your personal music library
          </p>
        </div>

        {/* Upload Settings */}
        <div className="mb-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-lightgray mb-2">
              Playlist Name
            </label>
            <input
              type="text"
              value={playlistName}
              onChange={(e) => setPlaylistName(e.target.value)}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary transition-all"
              placeholder="Enter playlist name"
            />
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
              className="w-5 h-5 rounded bg-white/5 border-white/10 text-primary focus:ring-primary"
            />
            <span className="text-white">Make this playlist private</span>
          </label>
        </div>

        {/* Drag and Drop Zone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-3xl p-12 text-center transition-all ${isDragging
            ? 'border-primary bg-primary/10'
            : 'border-white/20 bg-white/5 hover:bg-white/10'
            }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="audio/*,video/*"
            onChange={handleFileSelect}
            className="hidden"
          />

          <Upload className="w-16 h-16 text-lightgray mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">
            {isDragging ? 'Drop your files here' : 'Drag & drop your music files'}
          </h3>
          <p className="text-lightgray mb-6">
            Support for MP3, WAV, FLAC, OGG, MP4, WEBM
          </p>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-8 py-3 bg-gradient-to-r from-primary to-green-600 rounded-full text-white font-semibold hover:shadow-lg hover:shadow-primary/50 transition-all"
          >
            Browse Files
          </button>
        </div>

        {/* File List */}
        {files.length > 0 && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-white">
                Selected Files ({files.length})
              </h3>
              <button
                onClick={() => setFiles([])}
                className="text-sm text-lightgray hover:text-white transition-colors"
              >
                Clear All
              </button>
            </div>

            <div className="space-y-2 mb-6">
              {files.map((file, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all"
                >
                  <Music className="w-10 h-10 text-primary" />
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium truncate">{file.name}</p>
                    <p className="text-sm text-lightgray">
                      {formatFileSize(file.size)} • {file.type.split('/')[1].toUpperCase()}
                    </p>
                  </div>
                  <button
                    onClick={() => removeFile(index)}
                    className="p-2 text-lightgray hover:text-red-400 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={handleUpload}
              disabled={uploading}
              className="w-full py-4 bg-gradient-to-r from-primary to-green-600 rounded-xl text-white font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-primary/50 transition-all flex items-center justify-center gap-3"
            >
              {uploading ? (
                <>
                  <Loader className="w-6 h-6 animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload className="w-6 h-6" />
                  <span>Upload {files.length} File{files.length > 1 ? 's' : ''}</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Upload Results */}
        {uploadResults && (
          <div className={`mt-6 p-6 rounded-xl border ${uploadResults.success
            ? 'bg-green-500/10 border-green-500/30'
            : 'bg-red-500/10 border-red-500/30'
            }`}>
            <div className="flex items-start gap-3">
              {uploadResults.success ? (
                <Check className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <p className={`font-semibold mb-2 ${uploadResults.success ? 'text-green-500' : 'text-red-500'
                  }`}>
                  {uploadResults.message || uploadResults.error}
                </p>
                {uploadResults.uploadedSongs && uploadResults.uploadedSongs.length > 0 && (
                  <p className="text-lightgray text-sm">
                    Successfully uploaded {uploadResults.uploadedSongs.length} song(s) to "{uploadResults.playlist?.name}"
                  </p>
                )}
                {uploadResults.errors && uploadResults.errors.length > 0 && (
                  <div className="mt-2">
                    <p className="text-sm text-lightgray mb-1">Errors:</p>
                    <ul className="text-sm text-red-400 space-y-1">
                      {uploadResults.errors.map((err: any, i: number) => (
                        <li key={i}>• {err.file}: {err.error}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Info Box */}
        <div className="mt-8 p-6 bg-blue-500/10 border border-blue-500/30 rounded-xl">
          <h4 className="text-blue-400 font-semibold mb-2">Tips for better uploads:</h4>
          <ul className="text-lightgray text-sm space-y-1">
            <li>• Name your files: "Artist - Song Title.mp3" for better organization</li>
            <li>• Supported formats: MP3, WAV, FLAC, OGG (audio) and MP4, WEBM (video)</li>
            <li>• Files will be automatically added to your favorites</li>
            <li>• Private playlists are only visible to you</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
