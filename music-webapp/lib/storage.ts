import { s3Helper } from './s3'
import { cloudinaryHelper } from './cloudinary'

// Get storage provider from environment variable
const STORAGE_PROVIDER = process.env.STORAGE_PROVIDER || 'cloudinary'

// Storage interface for consistency
interface StorageHelper {
    uploadFile: (key: string, buffer: Buffer, contentType: string) => Promise<string>
    getDownloadUrl: (key: string, expiresIn?: number) => Promise<string>
    deleteFile: (key: string) => Promise<void>
    generateFileKey: (userId: string, filename: string, type: 'audio' | 'video' | 'image') => string
}

// AWS S3 adapter
const s3Adapter: StorageHelper = {
    async uploadFile(key, buffer, contentType) {
        return s3Helper.uploadFile(key, buffer, contentType)
    },
    async getDownloadUrl(key, expiresIn = 3600) {
        return s3Helper.getDownloadUrl(key, expiresIn)
    },
    async deleteFile(key) {
        return s3Helper.deleteFile(key)
    },
    generateFileKey(userId, filename, type) {
        return s3Helper.generateFileKey(userId, filename, type)
    },
}

// Cloudinary adapter
const cloudinaryAdapter: StorageHelper = {
    async uploadFile(key, buffer, contentType) {
        return cloudinaryHelper.uploadFile(key, buffer, contentType)
    },
    async getDownloadUrl(key) {
        // For Cloudinary, the key is already a URL if stored properly
        // Or we can reconstruct it
        return cloudinaryHelper.getDownloadUrl(key)
    },
    async deleteFile(key) {
        return cloudinaryHelper.deleteFile(key)
    },
    generateFileKey(userId, filename, type) {
        return cloudinaryHelper.generateFileKey(userId, filename, type)
    },
}

// Mock/Local adapter (fallback when no provider configured)
const mockAdapter: StorageHelper = {
    async uploadFile(key, buffer, contentType) {
        console.warn('Mock storage: File upload simulated for', key)
        return `/mock-storage/${key}`
    },
    async getDownloadUrl(key) {
        return key.startsWith('http') ? key : `/mock-storage/${key}`
    },
    async deleteFile(key) {
        console.warn('Mock storage: File delete simulated for', key)
    },
    generateFileKey(userId, filename, type) {
        const timestamp = Date.now()
        const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_')
        return `${type}/${userId}/${timestamp}-${sanitizedFilename}`
    },
}

// Select storage provider based on environment
function getStorageProvider(): StorageHelper {
    switch (STORAGE_PROVIDER.toLowerCase()) {
        case 'aws':
        case 's3':
            if (!process.env.AWS_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID === 'your_access_key') {
                console.warn('AWS credentials not configured, falling back to mock storage')
                return mockAdapter
            }
            return s3Adapter

        case 'cloudinary':
            if (!process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME === 'your_cloud_name') {
                console.warn('Cloudinary credentials not configured, falling back to mock storage')
                return mockAdapter
            }
            return cloudinaryAdapter

        default:
            console.warn(`Unknown storage provider: ${STORAGE_PROVIDER}, using mock storage`)
            return mockAdapter
    }
}

// Export the selected storage helper
export const storageHelper = getStorageProvider()

export default storageHelper
