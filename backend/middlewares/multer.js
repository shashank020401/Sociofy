import multer from 'multer'
import { randomUUID } from 'node:crypto'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { unlink } from 'node:fs/promises'

const directory = fileURLToPath(new URL('../public/', import.meta.url))
const allowed = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'video/quicktime'])
const storage = multer.diskStorage({
    destination: directory,
    filename: (req, file, cb) => cb(null, randomUUID() + extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, ''))
})
export const upload = multer({
    storage,
    limits: { fileSize: 50 * 1024 * 1024, files: 1 },
    fileFilter: (req, file, cb) => {
        if (!allowed.has(file.mimetype)) {
            const error = new Error('Unsupported media format')
            error.status = 400
            return cb(error)
        }
        cb(null, true)
    }
})

export function validateMedia(videoOnly = false) {
    return async (req, res, next) => {
        if (!req.file) return res.status(400).json({ message: 'Media is required' })
        const mediaType = req.file.mimetype.startsWith('video/') ? 'video' : 'image'
        if (videoOnly && mediaType !== 'video') {
            await unlink(req.file.path).catch(() => {})
            return res.status(400).json({ message: 'Reels require a video file' })
        }
        req.body.mediaType = mediaType
        next()
    }
}
