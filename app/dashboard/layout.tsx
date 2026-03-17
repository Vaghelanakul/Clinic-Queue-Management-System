"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"

export default function ProtectedLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const { token, isLoading } = useAuth()
    const router = useRouter()

    useEffect(() => {
        if (!isLoading && !token) {
            router.push("/login")
        }
    }, [token, isLoading, router])

    if (isLoading) {
        return (
            <div className="flex min-h-svh items-center justify-center">
                <p className="text-muted-foreground">Loading...</p>
            </div>
        )
    }

    if (!token) {
        return null
    }

    return <>{children}</>
}
