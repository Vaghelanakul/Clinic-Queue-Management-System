"use client"

import { useState } from "react"
import { User } from "@/lib/types"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { AlertCircle } from "lucide-react"
import { ApiClient } from "@/lib/api"
import { Badge } from "@/components/ui/badge"

interface UserManagementProps {
    users: User[]
}

interface CreateFormProps {
    onUserCreated: () => void
}

function UserTable({ users }: UserManagementProps) {
    const roleColor = (role: string) => {
        const mapping: Record<string, string> = {
            admin: "bg-red-100 text-red-800",
            doctor: "bg-blue-100 text-blue-800",
            receptionist: "bg-purple-100 text-purple-800",
            patient: "bg-green-100 text-green-800",
        }
        return mapping[role] || "bg-gray-100 text-gray-800"
    }

    return (
        <div className="rounded-md border border-border overflow-x-auto">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Created</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {users.map((user) => (
                        <TableRow key={user.id}>
                            <TableCell className="font-medium">{user.name}</TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>
                                <Badge className={roleColor(user.role)}>
                                    {user.role}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                                {user.createdAt
                                    ? new Date(user.createdAt).toLocaleDateString()
                                    : "-"}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}

function CreateUserForm({ onUserCreated }: CreateFormProps) {
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        phone: "",
        role: "patient" as "patient" | "doctor" | "receptionist",
    })
    const [submitting, setSubmitting] = useState(false)
    const [errMsg, setErrMsg] = useState<string | null>(null)
    const [ok, setOk] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setErrMsg(null)
        setOk(false)

        const payload = {
            name: form.name.trim(),
            email: form.email.trim().toLowerCase(),
            password: form.password,
            phone: form.phone.trim(),
            role: form.role,
        }

        if (!payload.name || !payload.email || !payload.password) {
            setErrMsg("All fields required")
            return
        }

        if (!payload.phone) {
            setErrMsg("Phone is required")
            return
        }

        if (!/^\S+@\S+\.\S+$/.test(payload.email)) {
            setErrMsg("Please enter a valid email")
            return
        }

        if (payload.password.length < 6) {
            setErrMsg("Password must be at least 6 characters")
            return
        }

        try {
            setSubmitting(true)
            await ApiClient.createUser({
                name: payload.name,
                email: payload.email,
                password: payload.password,
                role: payload.role,
                phone: payload.phone,
            })
            setOk(true)
            setForm({
                name: "",
                email: "",
                password: "",
                phone: "",
                role: "patient",
            })

            setTimeout(() => {
                setOk(false)
                onUserCreated()
            }, 2000)
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Could not create user"
            setErrMsg(msg)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Create New User</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {errMsg && (
                        <div className="flex gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            <p>{errMsg}</p>
                        </div>
                    )}

                    {ok && (
                        <div className="rounded-md bg-green-100 p-3 text-sm text-green-800">
                            User created successfully!
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input
                            id="name"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            placeholder="John Doe"
                            disabled={submitting}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            placeholder="john@example.com"
                            disabled={submitting}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input
                            id="password"
                            type="password"
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            placeholder="••••••••"
                            disabled={submitting}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                            id="phone"
                            type="tel"
                            value={form.phone}
                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                            placeholder="9876543210"
                            disabled={submitting}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="role">Role</Label>
                        <Select
                            value={form.role}
                            onValueChange={(val: "patient" | "doctor" | "receptionist") =>
                                setForm({ ...form, role: val })
                            }
                        >
                            <SelectTrigger id="role">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="patient">Patient</SelectItem>
                                <SelectItem value="doctor">Doctor</SelectItem>
                                <SelectItem value="receptionist">Receptionist</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <Button type="submit" disabled={submitting} className="w-full">
                        {submitting ? "Creating..." : "Create"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    )
}

const UserManagement = Object.assign(UserTable, {
    CreateForm: CreateUserForm,
})

export default UserManagement
