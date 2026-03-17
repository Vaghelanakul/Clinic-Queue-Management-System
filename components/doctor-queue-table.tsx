"use client"

import { useState } from "react"
import { DoctorQueueItem } from "@/lib/types"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import PrescriptionForm from "@/components/prescription-form"
import ReportForm from "@/components/report-form"

interface DoctorQueueTableProps {
    items: DoctorQueueItem[]
}

export default function DoctorQueueTable({ items }: DoctorQueueTableProps) {
    const [activeAptId, setActiveAptId] = useState<number | null>(null)
    const [modalType, setModalType] = useState<"prescription" | "report" | null>(null)

    const statusStyle = (status: string) => {
        const styles: Record<string, string> = {
            waiting: "bg-yellow-100 text-yellow-800",
            in_progress: "bg-blue-100 text-blue-800",
            done: "bg-green-100 text-green-800",
            skipped: "bg-gray-100 text-gray-800",
        }
        return styles[status] || "bg-gray-100 text-gray-800"
    }

    const queue = [...items].sort((a, b) => a.tokenNumber - b.tokenNumber)

    return (
        <>
            <div className="rounded-md border border-border overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Token</TableHead>
                            <TableHead>Patient</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {queue.map((item) => (
                            <TableRow key={item.appointmentId}>
                                <TableCell className="font-bold text-lg">{item.tokenNumber}</TableCell>
                                <TableCell>{item.patientName}</TableCell>
                                <TableCell>
                                    <Badge className={statusStyle(item.status)}>
                                        {item.status}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <div className="flex gap-2 justify-end flex-wrap">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => {
                                                setActiveAptId(item.appointmentId)
                                                setModalType("prescription")
                                            }}
                                        >
                                            Rx
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => {
                                                setActiveAptId(item.appointmentId)
                                                setModalType("report")
                                            }}
                                        >
                                            Report
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            {activeAptId && modalType === "prescription" && (
                <PrescriptionForm
                    appointmentId={String(activeAptId)}
                    onClose={() => {
                        setActiveAptId(null)
                        setModalType(null)
                    }}
                />
            )}

            {activeAptId && modalType === "report" && (
                <ReportForm
                    appointmentId={String(activeAptId)}
                    onClose={() => {
                        setActiveAptId(null)
                        setModalType(null)
                    }}
                />
            )}
        </>
    )
}
