"use client"

import { useState, useEffect, useCallback } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle, RefreshCw } from "lucide-react"
import { ApiClient } from "@/lib/api"
import { QueueEntry, QueueUpdateRequest } from "@/lib/types"
import QueueTable from "@/components/queue-table"
import { Button } from "@/components/ui/button"

export default function ReceptionistDashboard() {
    const [queue, setQueue] = useState<QueueEntry[]>([])
    const [loading, setLoading] = useState(true)
    const [errMsg, setErrMsg] = useState<string | null>(null)
    const [currentDate, setCurrentDate] = useState(
        new Date().toISOString().split("T")[0]
    )

    const fetchQueue = useCallback(async () => {
        try {
            setLoading(true)
            const data = await ApiClient.getQueueByDate(currentDate)
            setQueue(data)
            setErrMsg(null)
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Could not load queue"
            setErrMsg(msg)
        } finally {
            setLoading(false)
        }
    }, [currentDate])

    useEffect(() => {
        fetchQueue()
    }, [fetchQueue])

    const updateStatus = async (id: string, status: QueueUpdateRequest["status"]) => {
        try {
            await ApiClient.updateQueueStatus(id, {
                status,
            })
            await fetchQueue()
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Status update failed"
            setErrMsg(msg)
        }
    }

    const stats = {
        total: queue.length,
        waiting: queue.filter((q) => q.status === "waiting").length,
        inProgress: queue.filter((q) => q.status === "in_progress").length,
        completed: queue.filter((q) => q.status === "done").length,
    }

    return (
        <div className="min-h-svh bg-background">
            <DashboardHeader />
            <div className="container mx-auto p-4 sm:p-6">
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h1 className="text-3xl font-bold">Daily Queue</h1>
                        <Button onClick={fetchQueue} variant="outline" className="gap-2">
                            <RefreshCw className="h-4 w-4" />
                            Refresh
                        </Button>
                    </div>

                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-end gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="date">Date</Label>
                                    <Input
                                        id="date"
                                        type="date"
                                        value={currentDate}
                                        onChange={(e) => setCurrentDate(e.target.value)}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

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
                                <p className="text-3xl font-bold text-blue-600">{stats.inProgress}</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-medium text-muted-foreground">
                                    Done
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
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
                    ) : queue.length === 0 ? (
                        <Card>
                            <CardContent className="p-8">
                                <p className="text-center text-muted-foreground">
                                    No entries for this date
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        <QueueTable entries={queue} onStatusUpdate={updateStatus} />
                    )}
                </div>
            </div>
        </div>
    )
}
