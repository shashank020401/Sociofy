import 'dotenv/config'

export function allowedOrigins() {
    return (process.env.FRONTEND_URL || 'http://localhost:5173')
        .split(',').map(value => value.trim().replace(/\/+$/, '')).filter(Boolean)
}

export const corsOptions = {
    origin(origin, callback) {
        if (!origin || allowedOrigins().includes(origin)) return callback(null, true)
        return callback(new Error('Origin not allowed'))
    },
    credentials: true
}

export const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
    path: '/'
}
