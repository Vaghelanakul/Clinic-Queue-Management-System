export interface LoginRequest {
  email: string
  password: string
}

export type UserRole = "admin" | "patient" | "receptionist" | "doctor"
export type QueueStatus = "waiting" | "in_progress" | "done" | "skipped"

export interface User {
  id: number
  name: string
  email: string
  role: UserRole
  clinicId: number
  clinicName?: string
  clinicCode?: string
  phone?: string
  createdAt?: string
}

export interface LoginResponse {
  token: string
  user: User
}

export interface AuthState {
  token: string | null
  user: User | null
  isLoading: boolean
  error: string | null
}

export interface BookAppointmentRequest {
  appointmentDate: string
  timeSlot: string
}

export interface Appointment {
  id: number
  appointmentDate: string
  timeSlot: string
  status: "scheduled" | "queued" | "in_progress" | "done" | "skipped"
  patientId: number
  clinicId: number
  createdAt: string
  queueEntry?: QueueEntry
  prescription?: Prescription
  report?: Report
}

export interface QueueEntry {
  id: number
  tokenNumber: number
  status: QueueStatus
  queueDate: string
  appointmentId: number
  appointment?: {
    patient?: {
      name?: string
      phone?: string
    }
  }
}

export interface QueueUpdateRequest {
  status: "in-progress" | "done" | "skipped"
}

export interface DoctorQueueItem {
  id: number
  tokenNumber: number
  appointmentId: number
  patientName: string
  patientId: number
  status: QueueStatus
}

export interface PrescriptionMedicine {
  name: string
  dosage: string
  duration: string
}

export interface AddPrescriptionRequest {
  medicines: PrescriptionMedicine[]
  notes: string
}

export interface Prescription {
  id: number
  appointmentId: number
  medicines: PrescriptionMedicine[]
  notes: string
  createdAt: string
}

export interface AddReportRequest {
  diagnosis: string
  testRecommended: string
  remarks: string
}

export interface Report {
  id: number
  appointmentId: number
  diagnosis: string
  testRecommended: string
  remarks: string
  createdAt: string
}

export interface AdminCreateUserRequest {
  name: string
  email: string
  password: string
  role: "receptionist" | "doctor" | "patient"
  phone?: string
}

export interface AdminClinicInfo {
  id: number
  name: string
  code: string
  userCount: number
  appointmentCount: number
  queueCount: number
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
  error?: string
}
