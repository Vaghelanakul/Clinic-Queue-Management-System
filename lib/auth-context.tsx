"use client"

import React, {
    createContext,
    useContext,
    useState,
    useCallback,
    useEffect,
} from "react"
import { User, AuthState } from "./types"
import { ApiClient } from "./api"

interface AuthContextType extends AuthState {
    login: (email: string, password: string) => Promise<void>
    logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const TOKEN_KEY = "auth_token"
const USER_KEY = "auth_user"

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [authState, setAuthState] = useState<AuthState>({
        token: null,
        user: null,
        isLoading: true,
        error: null,
    })

    useEffect(() => {
        const restoreSession = () => {
            try {
                const storedToken = localStorage.getItem(TOKEN_KEY)
                const userJson = localStorage.getItem(USER_KEY)

                if (storedToken && userJson) {
                    const user = JSON.parse(userJson) as User
                    ApiClient.setToken(storedToken)

                    setAuthState({
                        token: storedToken,
                        user,
                        isLoading: false,
                        error: null,
                    })
                } else {
                    setAuthState((prev) => ({ ...prev, isLoading: false }))
                }
            } catch {
                localStorage.removeItem(TOKEN_KEY)
                localStorage.removeItem(USER_KEY)
                setAuthState({
                    token: null,
                    user: null,
                    isLoading: false,
                    error: null,
                })
            }
        }

        restoreSession()
    }, [])

    const login = useCallback(async (email: string, password: string) => {
        setAuthState((prev) => ({ ...prev, isLoading: true, error: null }))

        try {
            const normalizedEmail = email.trim().toLowerCase()
            const response = await ApiClient.login({ email: normalizedEmail, password })

            ApiClient.setToken(response.token)
            localStorage.setItem(TOKEN_KEY, response.token)
            localStorage.setItem(USER_KEY, JSON.stringify(response.user))

            setAuthState({
                token: response.token,
                user: response.user,
                isLoading: false,
                error: null,
            })
        } catch (error) {
            let msg = error instanceof Error ? error.message : "Authentication failed"
            if (msg.includes("401") || msg.toLowerCase().includes("unauthorized")) {
                msg = "Invalid email or password"
            }
            setAuthState({
                token: null,
                user: null,
                isLoading: false,
                error: msg,
            })
            throw error
        }
    }, [])

    const logout = useCallback(() => {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(USER_KEY)
        ApiClient.setToken(null)

        setAuthState({
            token: null,
            user: null,
            isLoading: false,
            error: null,
        })
    }, [])

    return (
        <AuthContext.Provider
            value={{
                ...authState,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}
export function useAuth() {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error("useAuth must be called within AuthProvider")
    }
    return context
}
