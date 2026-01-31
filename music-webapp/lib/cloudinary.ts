import { v2 as cloudinary } from 'cloudinary'

// Configure Cloudinary - only if credentials are present
const isConfigured = () => {
    return (
        process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET &&
        process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloud_name'
    )
}

if (isConfigured()) {
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
        secure: true,
    })
}

export const cloudinaryHelper = {
    // Upload file to Cloudinary
    async uploadFile(key: string, buffer: Buffer, contentType: string) {
        if (!isConfigured()) {
            throw new Error('Cloudinary is not configured. Please check your environment variables.')
        }

        const isVideo = contentType.startsWith('video/')
        const isAudio = contentType.startsWith('audio/')

        // Use 'video' resource type for both audio and video files
        const resourceType = isVideo ? 'video' : isAudio ? 'video' : 'auto'

        return new Promise<string>((resolve, reject) => {
            // Create a simpler public_id to avoid signature issues
            const timestamp = Date.now()
            const randomId = Math.random().toString(36).substring(2, 8)
            const publicId = `${timestamp}_${randomId}`

            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    public_id: publicId,
                    resource_type: resourceType as 'video' | 'image' | 'raw' | 'auto',
                    folder: 'music-webapp',
                    // Don't include any unsigned transforms
                },
                (error, result) => {
                    if (error) {
                        console.error('Cloudinary upload error:', {
                            message: error.message,
                            http_code: error.http_code,
                        })
                        reject(error)
                    } else if (result) {
                        resolve(result.secure_url)
                    } else {
                        reject(new Error('Upload failed - no result'))
                    }
                }
            )

            uploadStream.end(buffer)
        })
    },

    // Get download/streaming URL
    async getDownloadUrl(publicId: string, resourceType: 'video' | 'image' | 'raw' = 'video') {
        if (!isConfigured()) {
            throw new Error('Cloudinary is not configured')
        }
        return cloudinary.url(publicId, {
            resource_type: resourceType,
            secure: true,
        })
    },

    // Delete file from Cloudinary
    async deleteFile(publicId: string, resourceType: 'video' | 'image' | 'raw' = 'video') {
        if (!isConfigured()) {
            throw new Error('Cloudinary is not configured')
        }
        await cloudinary.uploader.destroy(publicId, { resource_type: resourceType })
    },

    // Generate unique file key
    generateFileKey(userId: string, filename: string, type: 'audio' | 'video' | 'image') {
        const timestamp = Date.now()
        const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_').substring(0, 50)
        return `${type}_${userId}_${timestamp}-${sanitizedFilename}`
    },

    // Check if configured
    isConfigured,
}

export default cloudinaryHelper
