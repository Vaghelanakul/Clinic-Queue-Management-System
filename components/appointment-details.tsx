"use client"

import { useCallback, useEffect, useState } from "react"
import { Appointment, Prescription, Report } from "@/lib/types"
import { ApiClient } from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface AppointmentDetailsProps {
    appointment: Appointment
    onClose: () => void
}

export default function AppointmentDetails({
    appointment,
    onClose,
}: AppointmentDetailsProps) {
    const [rx, setRx] = useState<Prescription | null>(null)
    const [report, setReport] = useState<Report | null>(null)
    const [loading, setLoading] = useState(true)
    const [errMsg, setErrMsg] = useState<string | null>(null)

    const fetchDetails = useCallback(async () => {
        try {
            setLoading(true)
            const data = await ApiClient.getAppointmentDetails(appointment.id)
            setRx(data.prescription ?? null)
            setReport(data.report ?? null)
            setErrMsg(null)
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Could not load details"
            setErrMsg(msg)
        } finally {
            setLoading(false)
        }
    }, [appointment.id])

    useEffect(() => {
        fetchDetails()
    }, [fetchDetails])

    return (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                    <CardTitle>Appointment Details</CardTitle>
                    <Button variant="ghost" size="sm" onClick={onClose}>
                        <X className="h-4 w-4" />
                    </Button>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <h3 className="font-semibold">Details</h3>
                        <div className="grid gap-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Appointment:</span>
                                <span>#{appointment.id}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Date:</span>
                                <span>{new Date(appointment.appointmentDate).toLocaleDateString()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Time:</span>
                                <span>{appointment.timeSlot}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Status:</span>
                                <span className="capitalize">{appointment.status}</span>
                            </div>
                            {appointment.queueEntry?.tokenNumber && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Token:</span>
                                    <span className="font-semibold">{appointment.queueEntry.tokenNumber}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {loading ? (
                        <p className="text-center text-muted-foreground text-sm">Loading...</p>
                    ) : errMsg ? (
                        <div className="flex gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            <p>{errMsg}</p>
                        </div>
                    ) : (
                        <>
                            {rx && (
                                <div className="space-y-2 border-t pt-4">
                                    <h3 className="font-semibold">Prescription</h3>
                                    <div className="space-y-2 text-sm">
                                        <div>
                                            <p className="font-medium">Medicines:</p>
                                            <ul className="ml-4 space-y-1 list-disc">
                                                {rx.medicines.map((med, idx) => (
                                                    <li key={idx}>
                                                        {med.name} - {med.dosage} - {med.duration}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                        {rx.notes && (
                                            <div>
                                                <p className="font-medium">Notes:</p>
                                                <p className="text-muted-foreground">{rx.notes}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {report && (
                                <div className="space-y-2 border-t pt-4">
                                    <h3 className="font-semibold">Report</h3>
                                    <div className="space-y-2 text-sm">
                                        <div>
                                            <p className="font-medium">Diagnosis:</p>
                                            <p className="text-muted-foreground">{report.diagnosis}</p>
                                        </div>
                                        <div>
                                            <p className="font-medium">Tests:</p>
                                            <p className="text-muted-foreground">{report.testRecommended}</p>
                                        </div>
                                        <div>
                                            <p className="font-medium">Remarks:</p>
                                            <p className="text-muted-foreground">{report.remarks}</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {!rx && !report && (
                                <p className="text-center text-muted-foreground text-sm">
                                    Nothing added yet
                                </p>
                            )}
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
