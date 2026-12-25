import { io } from 'socket.io-client'

let socket = null //all files that import getSocket has access to this same socket varaible
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5001"

const connectSocket = () => {
    const token = localStorage.getItem('token')

    socket = io(BACKEND_URL, {
        auth: {token}, //web sockets doesnt have http headers
        reconnectionAttempts: 5,
        reconnectionDelay: 1000
    })
    socket.on('connect', () => {
        console.log("Socket connected : ", socket.id)
    })

    socket.on("connect_error", (err) => {
        console.log("Socket connection error : ", err.message)
    })

    return socket
}

const getSocket = () => socket
const disconnectSocket = () => {
    if(socket){
        socket.disconnect()
        socket=null
    }
}

export{
    connectSocket,
    getSocket,
    disconnectSocket
}