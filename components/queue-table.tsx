"use client"

import { QueueEntry, QueueUpdateRequest } from "@/lib/types"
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

interface QueueTableProps {
    entries: QueueEntry[]
    onStatusUpdate: (id: string, status: QueueUpdateRequest["status"]) => Promise<void>
}

export default function QueueTable({
    entries,
    onStatusUpdate,
}: QueueTableProps) {
    const statusColor = (status: string) => {
        const map: Record<string, string> = {
            waiting: "bg-yellow-100 text-yellow-800",
            in_progress: "bg-blue-100 text-blue-800",
            done: "bg-green-100 text-green-800",
            skipped: "bg-gray-100 text-gray-800",
        }
        return map[status] || "bg-gray-100 text-gray-800"
    }

    const sorted = [...entries].sort((a, b) => a.tokenNumber - b.tokenNumber)

    return (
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
                    {sorted.map((entry) => (
                        <TableRow key={entry.id}>
                            <TableCell className="font-bold text-lg">{entry.tokenNumber}</TableCell>
                            <TableCell>{entry.appointment?.patient?.name || "-"}</TableCell>
                            <TableCell>
                                <Badge className={statusColor(entry.status)}>
                                    {entry.status}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right space-x-2">
                                {entry.status === "waiting" && (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => onStatusUpdate(String(entry.id), "in-progress")}
                                    >
                                        Start
                                    </Button>
                                )}
                                {entry.status === "in_progress" && (
                                    <>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => onStatusUpdate(String(entry.id), "done")}
                                        >
                                            Done
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => onStatusUpdate(String(entry.id), "skipped")}
                                        >
                                            Skip
                                        </Button>
                                    </>
                                )}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}
