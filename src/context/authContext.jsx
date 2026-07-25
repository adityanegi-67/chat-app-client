import { createContext, useContext, useState } from "react"
import { getSocket, connectSocket, disconnectSocket } from "../socket/socket.js"

const AuthContext = createContext()

export function AuthProvider({children}){
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem("user")
        return saved? JSON.parse(saved): null
    })

    const login = (token, userData) => {
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(userData))
        setUser(userData)
        connectSocket()
    }

    const logout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setUser(null)
        disconnectSocket()
    }

    return (
        <AuthContext.Provider value={{user, login, logout}}>{children}</AuthContext.Provider>
    )
}

export function useAuth(){
    return useContext(AuthContext)
}