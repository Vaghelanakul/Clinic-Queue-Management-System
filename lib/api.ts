import {
  LoginRequest,
  LoginResponse,
  BookAppointmentRequest,
  Appointment,
  QueueEntry,
  QueueUpdateRequest,
  DoctorQueueItem,
  AddPrescriptionRequest,
  Prescription,
  AddReportRequest,
  Report,
  AdminCreateUserRequest,
  AdminClinicInfo,
  User,
} from "./types"

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "https://cmsback.sampaarsh.cloud"
const TOKEN_KEY = "auth_token"

export class ApiClient {
  private static token: string | null = null

  static setToken(token: string | null) {
    this.token = token
  }

  private static async request<T>(
    method: string,
    endpoint: string,
    body?: unknown
  ): Promise<T> {
    if (!this.token && typeof window !== "undefined") {
      this.token = localStorage.getItem(TOKEN_KEY)
    }

    const normalizedEndpoint = endpoint.startsWith("/")
      ? endpoint
      : `/${endpoint}`

    const headers: HeadersInit = {
      "Content-Type": "application/json",
      Accept: "application/json",
    }

    const shouldAttachAuth = normalizedEndpoint !== "/auth/login"
    if (this.token && shouldAttachAuth) {
      headers.Authorization = `Bearer ${this.token}`
    }

    const response = await fetch(`${API_BASE_URL}${normalizedEndpoint}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })

    if (!response.ok) {
      if (response.status === 401) {
        this.token = null
        if (typeof window !== "undefined") {
          localStorage.removeItem(TOKEN_KEY)
        }
      }

      let message = `HTTP ${response.status}`
      try {
        const contentType = response.headers.get("content-type") || ""
        if (contentType.includes("application/json")) {
          const err = await response.json()
          message = err.error || err.message || message
        } else {
          const text = await response.text()
          if (text) {
            message = text
          }
        }
      } catch {}

      throw new Error(message)
    }

    return response.json()
  }

  static async login(credentials: LoginRequest): Promise<LoginResponse> {
    return this.request<LoginResponse>("POST", "/auth/login", credentials)
  }

  static async bookAppointment(
    data: BookAppointmentRequest
  ): Promise<Appointment> {
    return this.request<Appointment>("POST", "/appointments", data)
  }

  static async getMyAppointments(): Promise<Appointment[]> {
    return this.request<Appointment[]>("GET", "/appointments/my")
  }

  static async getAppointmentDetails(id: string | number): Promise<Appointment> {
    return this.request<Appointment>("GET", `/appointments/${id}`)
  }

  static async getQueueByDate(date: string): Promise<QueueEntry[]> {
    return this.request<QueueEntry[]>("GET", `/queue?date=${encodeURIComponent(date)}`)
  }

  static async updateQueueStatus(
    id: string | number,
    data: QueueUpdateRequest
  ): Promise<QueueEntry> {
    return this.request<QueueEntry>("PATCH", `/queue/${id}`, data)
  }

  static async getDoctorQueue(): Promise<DoctorQueueItem[]> {
    return this.request<DoctorQueueItem[]>("GET", "/doctor/queue")
  }

  static async getMyPrescriptions(): Promise<Prescription[]> {
    return this.request<Prescription[]>("GET", "/prescriptions/my")
  }

  static async addPrescription(
    appointmentId: string | number,
    data: AddPrescriptionRequest
  ): Promise<Prescription> {
    return this.request<Prescription>(
      "POST",
      `/prescriptions/${appointmentId}`,
      data
    )
  }

  static async getMyReports(): Promise<Report[]> {
    return this.request<Report[]>("GET", "/reports/my")
  }

  static async addReport(
    appointmentId: string | number,
    data: AddReportRequest
  ): Promise<Report> {
    return this.request<Report>("POST", `/reports/${appointmentId}`, data)
  }

  static async getClinicInfo(): Promise<AdminClinicInfo> {
    return this.request<AdminClinicInfo>("GET", "/admin/clinic")
  }

  static async listUsers(): Promise<User[]> {
    return this.request<User[]>("GET", "/admin/users")
  }

  static async createUser(data: AdminCreateUserRequest): Promise<User> {
    return this.request<User>("POST", "/admin/users", data)
  }
}
