import http from "http"
import express from "express"
import { Server } from "socket.io"
import { corsOptions } from "./config/origins.js"
import jwt from "jsonwebtoken"
const app=express()
const server=http.createServer(app)

const io=new Server(server,{
    cors: { ...corsOptions, methods:["GET","POST"] }
})

const userSocketMap={}

io.use((socket, next) => {
    try {
        const token = (socket.handshake.headers.cookie || '').split(';')
            .map(part => part.trim()).find(part => part.startsWith('token='))?.slice(6)
        const payload = jwt.verify(decodeURIComponent(token || ''), process.env.JWT_SECRET)
        if (!payload.userId) return next(new Error('Unauthorized'))
        socket.userId = String(payload.userId)
        next()
    } catch {
        next(new Error('Unauthorized'))
    }
})

export const getSocketId=(receiverId)=>{
return userSocketMap[receiverId]
}

io.on("connection",(socket)=>{
   const userId=socket.userId
   if(userId!=undefined){
    userSocketMap[userId]=socket.id
   }

 io.emit('getOnlineUsers',Object.keys(userSocketMap))  


socket.on('disconnect',()=>{
    if (userSocketMap[userId] === socket.id) delete userSocketMap[userId]
     io.emit('getOnlineUsers',Object.keys(userSocketMap))  
})

})


export {app,io, server}
