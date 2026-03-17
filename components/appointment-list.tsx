"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Appointment } from "@/lib/types"
import AppointmentDetails from "@/components/appointment-details"
import { Calendar, Clock } from "lucide-react"

interface AppointmentListProps {
    appointments: Appointment[]
}

export default function AppointmentList({ appointments }: AppointmentListProps) {
    const [selected, setSelected] = useState<Appointment | null>(null)

    const statusStyle = (status: string) => {
        const colors: Record<string, string> = {
            scheduled: "bg-yellow-100 text-yellow-800",
            queued: "bg-yellow-100 text-yellow-800",
            in_progress: "bg-blue-100 text-blue-800",
            done: "bg-green-100 text-green-800",
            skipped: "bg-gray-100 text-gray-800",
        }
        return colors[status] || "bg-gray-100 text-gray-800"
    }

    return (
        <>
            <div className="space-y-4">
                {appointments.map((apt) => (
                    <Card
                        key={apt.id}
                        className="hover:border-primary/50 cursor-pointer transition"
                    >
                        <CardContent className="pt-6">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="space-y-2">
                                    <p className="font-medium">Appointment #{apt.id}</p>
                                    <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                                        <div className="flex items-center gap-1">
                                            <Calendar className="h-4 w-4" />
                                            {new Date(apt.appointmentDate).toLocaleDateString()}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Clock className="h-4 w-4" />
                                            {apt.timeSlot}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Badge className={statusStyle(apt.status)}>
                                        {apt.status}
                                    </Badge>
                                    {apt.queueEntry?.tokenNumber && (
                                        <div className="text-right">
                                            <p className="text-xs text-muted-foreground">Token</p>
                                            <p className="text-2xl font-bold">{apt.queueEntry.tokenNumber}</p>
                                        </div>
                                    )}
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setSelected(apt)}
                                    >
                                        View Details
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {selected && (
                <AppointmentDetails
                    appointment={selected}
                    onClose={() => setSelected(null)}
                />
            )}
        </>
    )
}
