export type Lang = 'ar' | 'en';
export type Theme = 'light' | 'dark';

export type UserRole =
  | 'admin' | 'doctor' | 'nurse' | 'receptionist'
  | 'lab_technician' | 'pharmacist' | 'patient';

export interface User {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  role: UserRole;
  isActive: boolean;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
  role?: UserRole;
}

export interface Patient {
  id: number;
  patientNumber: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  bloodType: string;
  phone: string;
  email: string | null;
  address: string | null;
  allergies: string | null;
  chronicDiseases: string | null;
  isActive: boolean;
}

export interface PatientListResponse {
  items: Patient[];
  total: number;
  page: number;
  limit: number;
}

// ─── Doctors ───────────────────────────────────────────────────────────────
export interface Doctor {
  id: number;
  userId: number;
  user: User;
  specialization: string;
  department: string;
  phone: string | null;
  bio: string | null;
  workingHours: string | null;
  consultationFee: number;
  isActive: boolean;
}

// ─── Appointments ──────────────────────────────────────────────────────────
export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no_show';

export interface Appointment {
  id: number;
  patientId: number;
  patient: Patient;
  doctorId: number;
  doctor: Doctor;
  apptDate: string;
  apptTime: string;
  status: AppointmentStatus;
  reason: string | null;
  notes: string | null;
}

export interface AppointmentListResponse {
  items: Appointment[];
  total: number;
  page: number;
  limit: number;
}

// ─── Medical records ───────────────────────────────────────────────────────
export interface Prescription {
  id?: number;
  medicineName: string;
  dosage: string;
  frequency: string;
  duration?: string;
  notes?: string;
}

export interface MedicalRecord {
  id: number;
  patientId: number;
  patient: Patient;
  doctorId: number;
  doctor: Doctor;
  appointmentId: number | null;
  visitDate: string;
  chiefComplaint: string | null;
  diagnosis: string;
  treatment: string | null;
  notes: string | null;
  followUpDate: string | null;
  prescriptions: Prescription[];
}

export interface MedicalRecordListResponse {
  items: MedicalRecord[];
  total: number;
  page: number;
  limit: number;
}

// ─── Lab tests ─────────────────────────────────────────────────────────────
export type LabStatus = 'ordered' | 'collected' | 'processing' | 'completed' | 'cancelled';

export interface LabTest {
  id: number;
  patientId: number;
  patient: Patient;
  doctorId: number;
  doctor: Doctor;
  recordId: number | null;
  testType: string;
  testDate: string;
  result: string | null;
  normalRange: string | null;
  unit: string | null;
  status: LabStatus;
  notes: string | null;
}

export interface LabTestListResponse {
  items: LabTest[];
  total: number;
  page: number;
  limit: number;
}

// ─── Radiology ─────────────────────────────────────────────────────────────
export type ScanStatus = 'ordered' | 'scheduled' | 'completed' | 'cancelled';

export interface RadiologyScan {
  id: number;
  patientId: number;
  patient: Patient;
  doctorId: number;
  doctor: Doctor;
  scanType: string;
  scanDate: string;
  report: string | null;
  status: ScanStatus;
  notes: string | null;
}

export interface RadiologyListResponse {
  items: RadiologyScan[];
  total: number;
  page: number;
  limit: number;
}

// ─── Pharmacy ──────────────────────────────────────────────────────────────
export interface Medicine {
  id: number;
  name: string;
  genericName: string | null;
  category: string | null;
  manufacturer: string | null;
  stock: number;
  minStock: number;
  price: string;
  expiryDate: string | null;
  description: string | null;
  isActive: boolean;
  isLowStock?: boolean;
  isExpired?: boolean;
}

export type DispenseStatus = 'pending' | 'dispensed' | 'cancelled';

export interface Dispense {
  id: number;
  prescriptionId: number;
  medicineId: number;
  medicine: Medicine;
  quantity: number;
  status: DispenseStatus;
  dispensedBy: number | null;
  dispensedAt: string | null;
  notes: string | null;
}

// ─── Billing ───────────────────────────────────────────────────────────────
export type InvoiceStatus = 'draft' | 'pending' | 'paid' | 'partial' | 'cancelled';
export type PaymentMethod = 'cash' | 'card' | 'insurance' | 'transfer';

export interface InvoiceItem {
  id?: number;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Payment {
  id: number;
  amount: string;
  method: PaymentMethod;
  reference: string | null;
  paidAt: string;
  notes: string | null;
}

export interface Invoice {
  id: number;
  invoiceNumber: string;
  patientId: number;
  patient: Patient;
  appointmentId: number | null;
  issueDate: string;
  dueDate: string | null;
  subtotal: string;
  discount: string;
  tax: string;
  total: string;
  paidAmount: string;
  status: InvoiceStatus;
  notes: string | null;
  items: InvoiceItem[];
  payments: Payment[];
  balance?: number;
}

export interface InvoiceListResponse {
  items: Invoice[];
  total: number;
  page: number;
  limit: number;
}

// ─── Analytics ─────────────────────────────────────────────────────────────
export interface AnalyticsOverview {
  patients: { total: number; newThisMonth: number };
  appointments: { total: number; today: number; completed: number; completionRate: number };
  revenue: { total: number; thisMonth: number; pendingInvoices: number };
  lab: { pending: number };
  doctors: { total: number };
}

export interface MonthlyCount {
  monthAr: string;
  monthEn: string;
  year: number;
  count: number;
}

export interface MonthlyRevenue {
  monthAr: string;
  monthEn: string;
  year: number;
  revenue: number;
}

export interface UpcomingAppointment {
  id: number;
  patientName: string;
  doctorName: string;
  apptDate: string;
  apptTime: string;
  status: AppointmentStatus;
  reason: string | null;
}
