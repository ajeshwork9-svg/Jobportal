import React, { createContext, useState, useEffect, useContext } from 'react';
import { getToken, saveToken as setToken, removeToken as clearToken } from '../utils/auth/storage';

interface AuthContextType {
    isAuthenticated: boolean | null;
    login: (token: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

    useEffect(() => {
        const loadToken = async () => {
            try {
                const token = await getToken();
                // console.log("AuthContext: Initial token check:", token ? "Token found" : "No token");
                setIsAuthenticated(!!token);
            } catch (err) {
                console.error("AuthContext: Error loading token:", err);
                setIsAuthenticated(false);
            }
        };
        loadToken();

        const { DeviceEventEmitter } = require('react-native');
        const authErrorListener = DeviceEventEmitter.addListener('auth_error_401', () => {
            setIsAuthenticated(false);
        });

        return () => {
            authErrorListener.remove();
        };
    }, []);

    const login = async (token: string) => {
        await setToken(token);
        setIsAuthenticated(true);
    };

    const logout = async () => {
        await clearToken();
        setIsAuthenticated(false);
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
