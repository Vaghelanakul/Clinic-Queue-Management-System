"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { AlertCircle, Plus, X } from "lucide-react"
import { ApiClient } from "@/lib/api"

interface PrescriptionFormProps {
    appointmentId: string
    onClose: () => void
}

export default function PrescriptionForm({
    appointmentId,
    onClose,
}: PrescriptionFormProps) {
    const [meds, setMeds] = useState([
        { name: "", dosage: "", duration: "" },
    ])
    const [notes, setNotes] = useState("")
    const [submitting, setSubmitting] = useState(false)
    const [errMsg, setErrMsg] = useState<string | null>(null)

    const addMed = () => {
        setMeds([
            ...meds,
            { name: "", dosage: "", duration: "" },
        ])
    }

    const removeMed = (idx: number) => {
        setMeds(meds.filter((_, i) => i !== idx))
    }

    const changeMed = (idx: number, field: string, value: string) => {
        const copy = [...meds]
        copy[idx] = { ...copy[idx], [field]: value }
        setMeds(copy)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (meds.some((m) => !m.name || !m.dosage || !m.duration)) {
            setErrMsg("All medicine fields are required")
            return
        }

        try {
            setSubmitting(true)
            await ApiClient.addPrescription(appointmentId, {
                medicines: meds,
                notes,
            })
            onClose()
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Could not save prescription"
            setErrMsg(msg)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                    <CardTitle>Add Prescription</CardTitle>
                    <Button variant="ghost" size="sm" onClick={onClose}>
                        <X className="h-4 w-4" />
                    </Button>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {errMsg && (
                            <div className="flex gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                                <AlertCircle className="h-4 w-4 shrink-0" />
                                <p>{errMsg}</p>
                            </div>
                        )}

                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <Label className="text-base font-semibold">Medicines</Label>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={addMed}
                                    className="gap-1"
                                >
                                    <Plus className="h-4 w-4" />
                                    Add
                                </Button>
                            </div>

                            {meds.map((med, idx) => (
                                <div key={idx} className="space-y-3 p-4 border border-border rounded-lg">
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <div className="space-y-1">
                                            <Label className="text-sm">Name</Label>
                                            <Input
                                                value={med.name}
                                                onChange={(e) => changeMed(idx, "name", e.target.value)}
                                                placeholder="e.g., Aspirin"
                                                disabled={submitting}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-sm">Dosage</Label>
                                            <Input
                                                value={med.dosage}
                                                onChange={(e) =>
                                                    changeMed(idx, "dosage", e.target.value)
                                                }
                                                placeholder="e.g., 500mg"
                                                disabled={submitting}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-sm">Duration</Label>
                                            <Input
                                                value={med.duration}
                                                onChange={(e) =>
                                                    changeMed(idx, "duration", e.target.value)
                                                }
                                                placeholder="e.g., 7 days"
                                                disabled={submitting}
                                            />
                                        </div>
                                    </div>
                                    {meds.length > 1 && (
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => removeMed(idx)}
                                            className="w-full gap-1"
                                        >
                                            <X className="h-4 w-4" />
                                            Remove
                                        </Button>
                                    )}
                                </div>
                            ))}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="notes">Notes</Label>
                            <Textarea
                                id="notes"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Additional notes..."
                                disabled={submitting}
                                rows={4}
                            />
                        </div>

                        <div className="flex gap-2">
                            <Button type="submit" disabled={submitting}>
                                {submitting ? "Saving..." : "Save"}
                            </Button>
                            <Button type="button" variant="outline" onClick={onClose}>
                                Cancel
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
