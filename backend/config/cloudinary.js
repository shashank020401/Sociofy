import { v2 as cloudinary } from 'cloudinary'
import { unlink } from 'node:fs/promises'

async function uploadOnCloudinary(file) {
    try {
        if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
            const error = new Error('Cloudinary credentials are missing from backend/.env.')
            error.status = 502
            throw error
        }
        cloudinary.config({
            cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
            api_key: process.env.CLOUDINARY_API_KEY,
            api_secret: process.env.CLOUDINARY_API_SECRET
        })
        const result = await cloudinary.uploader.upload(file, { resource_type: 'auto' })
        return result.secure_url
    } catch (cause) {
        if (cause instanceof Error && cause.status === 502) throw cause
        const detail = cause?.error?.message || cause?.message || 'Unknown Cloudinary error'
        console.error('Cloudinary upload failed:', detail)
        let message = 'Media upload failed. Check the backend Cloudinary error log.'
        if (cause?.http_code === 403) {
            message = 'Cloudinary denied the upload. Check that the API key has permission to create assets in this product environment.'
        } else if (/invalid api.?key|invalid signature|unauthorized|authentication/i.test(detail)) {
            message = 'Cloudinary rejected the credentials. Check the cloud name, API key and secret in backend/.env, then restart the backend.'
        } else if (/timeout|ENOTFOUND|ECONN|network/i.test(detail)) {
            message = 'The backend could not reach Cloudinary. Check the network connection and retry.'
        }
        const error = new Error(message)
        error.status = 502
        throw error
    } finally {
        await unlink(file).catch(() => {})
    }
}

export default uploadOnCloudinary
