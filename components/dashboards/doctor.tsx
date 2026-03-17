"use client"

import { useState, useEffect } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, RefreshCw } from "lucide-react"
import { ApiClient } from "@/lib/api"
import { DoctorQueueItem } from "@/lib/types"
import DoctorQueueTable from "@/components/doctor-queue-table"
import { Button } from "@/components/ui/button"

export default function DoctorDashboard() {
    const [items, setItems] = useState<DoctorQueueItem[]>([])
    const [loading, setLoading] = useState(true)
    const [errMsg, setErrMsg] = useState<string | null>(null)

    useEffect(() => {
        fetchQueue()
    }, [])

    const fetchQueue = async () => {
        try {
            setLoading(true)
            const data = await ApiClient.getDoctorQueue()
            setItems(data)
            setErrMsg(null)
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Could not load queue"
            setErrMsg(msg)
        } finally {
            setLoading(false)
        }
    }

    const stats = {
        total: items.length,
        waiting: items.filter((q) => q.status === "waiting").length,
        current: items.filter((q) => q.status === "in_progress").length,
        finished: items.filter((q) => q.status === "done").length,
    }

    return (
        <div className="min-h-svh bg-background">
            <DashboardHeader />
            <div className="container mx-auto p-4 sm:p-6">
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h1 className="text-3xl font-bold">Today&apos;s Queue</h1>
                        <Button onClick={fetchQueue} variant="outline" className="gap-2">
                            <RefreshCw className="h-4 w-4" />
                            Refresh
                        </Button>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-medium text-muted-foreground">
                                    Total
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold">{stats.total}</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-medium text-muted-foreground">
                                    Waiting
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold text-yellow-600">{stats.waiting}</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-medium text-muted-foreground">
                                    In Progress
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold text-blue-600">{stats.current}</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-medium text-muted-foreground">
                                    Completed
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold text-green-600">{stats.finished}</p>
                            </CardContent>
                        </Card>
                    </div>

                    {loading ? (
                        <Card>
                            <CardContent className="p-8">
                                <p className="text-center text-muted-foreground">Loading...</p>
                            </CardContent>
                        </Card>
                    ) : errMsg ? (
                        <Card className="border-destructive/50 bg-destructive/5">
                            <CardContent className="p-8">
                                <div className="flex gap-3">
                                    <AlertCircle className="h-5 w-5 text-destructive shrink-0" />
                                    <p className="text-destructive">{errMsg}</p>
                                </div>
                            </CardContent>
                        </Card>
                    ) : items.length === 0 ? (
                        <Card>
                            <CardContent className="p-8">
                                <p className="text-center text-muted-foreground">
                                    No patients scheduled today
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        <DoctorQueueTable items={items} />
                    )}
                </div>
            </div>
        </div>
    )
}
