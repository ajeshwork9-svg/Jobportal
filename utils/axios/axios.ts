import axios from "axios";
import { getToken, removeToken } from "../auth/storage";

const api = axios.create({
    baseURL: "https://jobportall-xi.vercel.app/api",
    timeout: 10000,
    headers: {
        "Content-Type": "application/json"
    }
})

api.interceptors.request.use(async (config) => {
    const token = await getToken()
    if (token) {
        config.headers["token"] = `${token}`
    }
    return config
}, (error) => {
    return Promise.reject(error)
})



api.interceptors.response.use((response) => {
    return response
}, async (error) => {
    if (error.response?.status === 401) {
        // Skip auto-logout for background polling requests
        if (error.config && error.config.url && error.config.url.includes('/notification')) {
            return Promise.reject(error);
        }

        await removeToken()
        try {
            // Avoid circular dependency by requiring dynamically
            const { store } = require('../../redux/store');
            const { logout } = require('../../redux/slices/userSlice');
            store.dispatch(logout());

            // Dispatch global event so AuthContext can sync state
            const { DeviceEventEmitter } = require('react-native');
            DeviceEventEmitter.emit('auth_error_401');
        } catch (e) {
            console.error('Failed to dispatch logout on 401', e);
        }
    }
    return Promise.reject(error)
})



export default api
