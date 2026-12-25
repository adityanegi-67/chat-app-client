import axios from 'axios'
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5001"

const axiosInstance = axios.create({
    baseURL: `${BACKEND_URL}/api`
})

axiosInstance.interceptors.request.use((config) => {
    const token = localStorage.getItem('token')
    if(token){
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

export default axiosInstance