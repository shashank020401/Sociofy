import express from "express"
import dotenv from "dotenv"
import connectDb from "./config/db.js"
import cookieParser from "cookie-parser"
import cors from "cors"
import { corsOptions, allowedOrigins } from "./config/origins.js"
import authRouter from "./routes/auth.routes.js"
import userRouter from "./routes/user.routes.js"
import postRouter from "./routes/post.routes.js"
import loopRouter from "./routes/loop.routes.js"
import storyRouter from "./routes/story.routes.js"
import messageRouter from "./routes/message.routes.js"
import { app, server } from "./socket.js"
dotenv.config()

const port=process.env.PORT || 5000
app.use(cors(corsOptions))
app.use("/api", (req, res, next) => {
    // Reject cross-site browser requests without an allowed Origin.
    if (req.get("sec-fetch-site") === "cross-site" && !allowedOrigins().includes(req.get("origin"))) {
        return res.status(403).json({ message: "Origin not allowed" })
    }
    next()
})
app.use(express.json())
app.use(cookieParser())

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" })
})

app.use("/api/auth",authRouter)
app.use("/api/user",userRouter)
app.use("/api/post",postRouter)
app.use("/api/loop",loopRouter)
app.use("/api/story",storyRouter)
app.use("/api/message",messageRouter)

app.use((error, req, res, next) => {
    if (error.code === "LIMIT_FILE_SIZE") return res.status(413).json({ message: "File must be 50 MB or smaller." })
    if (error.status === 400 || error.name === "MulterError") {
        return res.status(400).json({ message: error.message })
    }
    return res.status(500).json({ message: "Request failed. Please try again." })
})


try {
    await connectDb()
    server.listen(port, "0.0.0.0", ()=>{
        console.log("server started")
    })
} catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error("Server startup failed:", message.replace(/mongodb(?:\+srv)?:\/\/\S+/gi, "[redacted MongoDB URI]"))
    process.exitCode = 1
}

