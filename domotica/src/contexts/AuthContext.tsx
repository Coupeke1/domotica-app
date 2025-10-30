import {createContext, type ReactNode, useContext, useEffect, useState} from 'react';
import apiService from "@/services/api.ts";

interface User {
    id: number;
    username: string;
    role: 'admin' | 'gebruiker';
}

interface AuthContextType {
    user: User | null;
    login: (user: User) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider = ({children}: AuthProviderProps) => {
    const [user, setUser] = useState<User | null>(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try {
                return JSON.parse(storedUser) as User;
            } catch (e) {
                console.error('Kon opgeslagen gebruiker niet parsen:', e);
                localStorage.removeItem('user');
            }
        }
        return null;
    });

    useEffect(() => {
        apiService.setCurrentUser(user);
    }, [user]);

    const login = (u: User) => {
        setUser(u);
        localStorage.setItem('user', JSON.stringify(u));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
    };

    return (
        <AuthContext.Provider value={{user, login, logout}}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};