"use client"

import { useState, useEffect } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AlertCircle, RefreshCw } from "lucide-react"
import { ApiClient } from "@/lib/api"
import { AdminClinicInfo, User } from "@/lib/types"
import UserManagement from "@/components/user-management"

export default function AdminDashboard() {
    const [clinic, setClinic] = useState<AdminClinicInfo | null>(null)
    const [userList, setUserList] = useState<User[]>([])
    const [loading, setLoading] = useState(true)
    const [errMsg, setErrMsg] = useState<string | null>(null)

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            setLoading(true)
            const [clinicData, usersData] = await Promise.all([
                ApiClient.getClinicInfo(),
                ApiClient.listUsers(),
            ])
            setClinic(clinicData)
            setUserList(usersData)
            setErrMsg(null)
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Could not load data"
            setErrMsg(msg)
        } finally {
            setLoading(false)
        }
    }

    const onUserAdded = async () => {
        await fetchData()
    }

    return (
        <div className="min-h-svh bg-background">
            <DashboardHeader />
            <div className="container mx-auto p-4 sm:p-6">
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
                            {clinic && (
                                <p className="text-sm text-muted-foreground mt-2">
                                    {clinic.name} · {clinic.code}
                                </p>
                            )}
                        </div>
                        <Button onClick={fetchData} variant="outline" className="gap-2">
                            <RefreshCw className="h-4 w-4" />
                            Refresh
                        </Button>
                    </div>

                    {clinic && (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-sm font-medium text-muted-foreground">
                                        Appointments
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-3xl font-bold">{clinic.appointmentCount}</p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-sm font-medium text-muted-foreground">
                                        Queue
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-3xl font-bold">{clinic.queueCount}</p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-sm font-medium text-muted-foreground">
                                        Users
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-3xl font-bold">{clinic.userCount}</p>
                                </CardContent>
                            </Card>
                        </div>
                    )}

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
                    ) : (
                        <Tabs defaultValue="users" className="w-full">
                            <TabsList>
                                <TabsTrigger value="users">Users ({userList.length})</TabsTrigger>
                                <TabsTrigger value="create">Create User</TabsTrigger>
                            </TabsList>
                            <TabsContent value="users" className="space-y-4">
                                <UserManagement users={userList} />
                            </TabsContent>
                            <TabsContent value="create" className="space-y-4">
                                <UserManagement.CreateForm onUserCreated={onUserAdded} />
                            </TabsContent>
                        </Tabs>
                    )}
                </div>
            </div>
        </div>
    )
}
