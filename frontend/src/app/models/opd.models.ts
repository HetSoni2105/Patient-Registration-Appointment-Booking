export type AppointmentStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';

export interface Patient {
  id: number;
  name: string;
  gender: string;
  age: number;
  phone: string;
  createdAt: string;
}

export interface PatientRequest {
  name: string;
  gender: string;
  age: number;
  phone: string;
}

export interface Doctor {
  id: number;
  name: string;
  specialization: string;
  phone?: string;
  createdAt: string;
}

export interface Appointment {
  id: number;
  patientId: number;
  patientName: string;
  patientGender: string;
  patientAge: number;
  patientPhone: string;
  doctorId: number;
  doctorName: string;
  doctorSpecialization: string;
  appointmentDate: string;
  appointmentTime: string;
  status: AppointmentStatus;
  reason?: string;
  hasConsultation: boolean;
  createdAt: string;
}

export interface AppointmentRequest {
  patientId: number;
  doctorId: number;
  appointmentDate: string;
  appointmentTime: string;
  reason?: string;
}

export interface Consultation {
  id: number;
  appointmentId: number;
  appointmentDate: string;
  appointmentTime: string;
  patientId: number;
  patientName: string;
  patientGender: string;
  patientAge: number;
  patientPhone: string;
  doctorId: number;
  doctorName: string;
  doctorSpecialization: string;
  bloodPressure: string;
  temperature: string;
  diagnosis: string;
  notes?: string;
  createdAt: string;
}

export interface ConsultationRequest {
  appointmentId: number;
  bloodPressure: string;
  temperature: string;
  diagnosis: string;
  notes?: string;
}

export interface DashboardSummary {
  totalPatients: number;
  todaysAppointments: number;
  completedConsultations: number;
  pendingAppointments: number;
  todaysAppointmentsList: Appointment[];
}
