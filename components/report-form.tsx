"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { AlertCircle, X } from "lucide-react"
import { ApiClient } from "@/lib/api"

interface ReportFormProps {
    appointmentId: string
    onClose: () => void
}

export default function ReportForm({
    appointmentId,
    onClose,
}: ReportFormProps) {
    const [diagnosis, setDiagnosis] = useState("")
    const [testRecommended, setTestRecommended] = useState("")
    const [remarks, setRemarks] = useState("")
    const [submitting, setSubmitting] = useState(false)
    const [errMsg, setErrMsg] = useState<string | null>(null)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!diagnosis || !testRecommended) {
            setErrMsg("Diagnosis and tests are required")
            return
        }

        try {
            setSubmitting(true)
            await ApiClient.addReport(appointmentId, {
                diagnosis,
                testRecommended,
                remarks,
            })
            onClose()
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Could not save report"
            setErrMsg(msg)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                    <CardTitle>Add Report</CardTitle>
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

                        <div className="space-y-2">
                            <Label htmlFor="diagnosis">Diagnosis *</Label>
                            <Textarea
                                id="diagnosis"
                                value={diagnosis}
                                onChange={(e) => setDiagnosis(e.target.value)}
                                placeholder="What's your diagnosis..."
                                disabled={submitting}
                                rows={4}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="tests">Tests *</Label>
                            <Textarea
                                id="tests"
                                value={testRecommended}
                                onChange={(e) => setTestRecommended(e.target.value)}
                                placeholder="Recommended tests or scans..."
                                disabled={submitting}
                                rows={4}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="remarks">Other Notes</Label>
                            <Textarea
                                id="remarks"
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                                placeholder="Any other notes..."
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
