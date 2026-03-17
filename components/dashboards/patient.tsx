"use client"

import { useState, useEffect } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle, Plus } from "lucide-react"
import { ApiClient } from "@/lib/api"
import { Appointment } from "@/lib/types"
import AppointmentList from "@/components/appointment-list"

export default function PatientDashboard() {
    const [appointments, setAppointments] = useState<Appointment[]>([])
    const [loading, setLoading] = useState(true)
    const [errMsg, setErrMsg] = useState<string | null>(null)
    const [formOpen, setFormOpen] = useState(false)
    const [formDate, setFormDate] = useState("")
    const [formTime, setFormTime] = useState("")
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        fetchAppointments()
    }, [])

    const fetchAppointments = async () => {
        try {
            setLoading(true)
            const result = await ApiClient.getMyAppointments()
            setAppointments(result)
            setErrMsg(null)
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Could not load appointments"
            setErrMsg(msg)
        } finally {
            setLoading(false)
        }
    }

    const toTimeSlot = (time: string) => {
        const [h, m] = time.split(":").map(Number)
        const start = new Date()
        start.setHours(h, m, 0, 0)
        const end = new Date(start)
        end.setMinutes(end.getMinutes() + 15)
        const format = (d: Date) => d.toTimeString().slice(0, 5)
        return `${format(start)}-${format(end)}`
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!formDate || !formTime) {
            setErrMsg("All fields are required")
            return
        }

        try {
            setSubmitting(true)
            await ApiClient.bookAppointment({
                appointmentDate: formDate,
                timeSlot: toTimeSlot(formTime),
            })

            setFormOpen(false)
            setFormDate("")
            setFormTime("")
            setErrMsg(null)
            await fetchAppointments()
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Booking failed"
            setErrMsg(msg)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="min-h-svh bg-background">
            <DashboardHeader />
            <div className="container mx-auto p-4 sm:p-6">
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h1 className="text-3xl font-bold">My Appointments</h1>
                        <Button
                            onClick={() => setFormOpen(!formOpen)}
                            className="gap-2"
                        >
                            <Plus className="h-4 w-4" />
                            Book Appointment
                        </Button>
                    </div>

                    {formOpen && (
                        <Card>
                            <CardHeader>
                                <CardTitle>New Appointment</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    {errMsg && (
                                        <div className="flex gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                                            <AlertCircle className="h-5 w-5 shrink-0" />
                                            <p>{errMsg}</p>
                                        </div>
                                    )}

                                    <div className="space-y-2">
                                        <Label htmlFor="date">Date</Label>
                                        <Input
                                            id="date"
                                            type="date"
                                            value={formDate}
                                            onChange={(e) => setFormDate(e.target.value)}
                                            disabled={submitting}
                                            min={new Date().toISOString().split("T")[0]}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="time">Time</Label>
                                        <Input
                                            id="time"
                                            type="time"
                                            value={formTime}
                                            onChange={(e) => setFormTime(e.target.value)}
                                            disabled={submitting}
                                        />
                                    </div>

                                    <div className="flex gap-2">
                                        <Button type="submit" disabled={submitting}>
                                            {submitting ? "Booking..." : "Confirm"}
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => setFormOpen(false)}
                                        >
                                            Cancel
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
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
                    ) : appointments.length === 0 ? (
                        <Card>
                            <CardContent className="p-8">
                                <p className="text-center text-muted-foreground">
                                    No appointments yet. Book one!
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        <AppointmentList appointments={appointments} />
                    )}
                </div>
            </div>
        </div>
    )
}
