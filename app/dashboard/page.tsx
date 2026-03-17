"use client"

import { useAuth } from "@/lib/auth-context"
import PatientDashboard from "@/components/dashboards/patient"
import ReceptionistDashboard from "@/components/dashboards/receptionist"
import DoctorDashboard from "@/components/dashboards/doctor"
import AdminDashboard from "@/components/dashboards/admin"

export default function DashboardPage() {
    const { user } = useAuth()

    if (!user) {
        return null
    }

    return (
        <>
            {user.role === "patient" && <PatientDashboard />}
            {user.role === "receptionist" && <ReceptionistDashboard />}
            {user.role === "doctor" && <DoctorDashboard />}
            {user.role === "admin" && <AdminDashboard />}
        </>
    )
}
