"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle } from "lucide-react"

export default function LoginPage() {
    const router = useRouter()
    const { login, isLoading: authLoading, error: authErr } = useAuth()

    const [email, setEmail] = useState("enrollment@darshan.ac.in")
    const [password, setPassword] = useState("password123")
    const [submitErr, setSubmitErr] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSubmitErr(null)

        const normalizedEmail = email.trim().toLowerCase()
        const normalizedPassword = password.trim()

        if (!normalizedEmail || !normalizedPassword) {
            setSubmitErr("Please enter your credentials")
            return
        }

        try {
            setIsLoading(true)
            await login(normalizedEmail, normalizedPassword)
            router.push("/dashboard")
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Login failed. Please check your email and password."
            setSubmitErr(msg)
        } finally {
            setIsLoading(false)
        }
    }

    const displayErr = authErr || submitErr

    return (
        <div className="flex min-h-svh items-center justify-center bg-background p-4">
            <Card className="w-full max-w-sm">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-2xl">Clinic Management System</CardTitle>
                    <CardDescription>Enter your clinic credentials</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {displayErr && (
                            <div className="flex gap-2 rounded-md bg-red-50 p-3 text-sm text-red-700 border border-red-200">
                                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                                <p>{displayErr}</p>
                            </div>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="doctor@clinic.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={isLoading || authLoading}
                                autoFocus
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={isLoading || authLoading}
                            />
                        </div>

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={isLoading || authLoading}
                        >
                            {isLoading || authLoading ? "Signing in..." : "Sign In"}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
