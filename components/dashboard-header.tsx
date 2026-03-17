"use client"

import { LogOut } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

export function DashboardHeader() {
    const { user, logout } = useAuth()
    const router = useRouter()

    const doLogout = () => {
        logout()
        router.push("/login")
    }

    return (
        <header className="sticky top-0 z-50 border-b border-border bg-background">
            <div className="flex h-16 items-center justify-between px-4 sm:px-6">
                <div className="flex items-center gap-2">
                    <div className="font-semibold">{user?.clinicName}</div>
                    <span className="text-xs text-muted-foreground">({user?.role})</span>
                </div>

                <div className="flex items-center gap-4">
                    <div className="hidden text-right sm:block">
                        <p className="text-sm font-medium">{user?.name}</p>
                        <p className="text-xs text-muted-foreground">{user?.email}</p>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={doLogout}
                        className="gap-2"
                    >
                        <LogOut className="h-4 w-4" />
                        <span className="hidden sm:inline">Logout</span>
                    </Button>
                </div>
            </div>
        </header>
    )
}
