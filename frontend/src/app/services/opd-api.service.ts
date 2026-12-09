import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  Appointment,
  AppointmentRequest,
  AppointmentStatus,
  Consultation,
  ConsultationRequest,
  DashboardSummary,
  Doctor,
  Patient,
  PatientRequest
} from '../models/opd.models';

@Injectable({
  providedIn: 'root'
})
export class OpdApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  // Dashboard
  getDashboardSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.baseUrl}/dashboard/summary`);
  }

  // Patients
  getPatients(search?: string): Observable<Patient[]> {
    let params = new HttpParams();
    if (search && search.trim()) {
      params = params.set('search', search.trim());
    }
    return this.http.get<Patient[]>(`${this.baseUrl}/patients`, { params });
  }

  getPatientById(id: number): Observable<Patient> {
    return this.http.get<Patient>(`${this.baseUrl}/patients/${id}`);
  }

  createPatient(payload: PatientRequest): Observable<Patient> {
    return this.http.post<Patient>(`${this.baseUrl}/patients`, payload);
  }

  updatePatient(id: number, payload: PatientRequest): Observable<Patient> {
    return this.http.put<Patient>(`${this.baseUrl}/patients/${id}`, payload);
  }

  deletePatient(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/patients/${id}`);
  }

  // Doctors
  getDoctors(): Observable<Doctor[]> {
    return this.http.get<Doctor[]>(`${this.baseUrl}/doctors`);
  }

  // Appointments
  getAppointments(date?: string, status?: AppointmentStatus | ''): Observable<Appointment[]> {
    let params = new HttpParams();
    if (date) {
      params = params.set('date', date);
    }
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<Appointment[]>(`${this.baseUrl}/appointments`, { params });
  }

  getTodaysAppointments(): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(`${this.baseUrl}/appointments/today`);
  }

  getAppointmentById(id: number): Observable<Appointment> {
    return this.http.get<Appointment>(`${this.baseUrl}/appointments/${id}`);
  }

  bookAppointment(payload: AppointmentRequest): Observable<Appointment> {
    return this.http.post<Appointment>(`${this.baseUrl}/appointments`, payload);
  }

  updateAppointmentStatus(id: number, status: AppointmentStatus): Observable<Appointment> {
    return this.http.patch<Appointment>(`${this.baseUrl}/appointments/${id}/status`, { status });
  }

  // Consultations
  getAllConsultations(): Observable<Consultation[]> {
    return this.http.get<Consultation[]>(`${this.baseUrl}/consultations`);
  }

  getConsultationsByPatient(patientId: number): Observable<Consultation[]> {
    return this.http.get<Consultation[]>(`${this.baseUrl}/consultations/patient/${patientId}`);
  }

  createConsultation(payload: ConsultationRequest): Observable<Consultation> {
    return this.http.post<Consultation>(`${this.baseUrl}/consultations`, payload);
  }

  extractErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
    if (err instanceof HttpErrorResponse) {
      if (err.status === 0) {
        return 'Cannot reach the OPD backend server (http://localhost:8080). Ensure Spring Boot is running.';
      }
      if (err.error && typeof err.error === 'object' && 'message' in err.error && err.error.message) {
        return String(err.error.message);
      }
      if (typeof err.error === 'string' && err.error.trim()) {
        return err.error;
      }
    }
    return fallback;
  }
}
