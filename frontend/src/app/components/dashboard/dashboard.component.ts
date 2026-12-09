import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardSummary } from '../../models/opd.models';
import { OpdApiService } from '../../services/opd-api.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
      <div>
        <h3 class="fw-bold mb-1 text-dark">OPD Overview</h3>
        <p class="text-muted mb-0 small">Real-time outpatient clinic summary and today's consultation queue</p>
      </div>
      <div class="d-flex flex-wrap gap-2">
        <a routerLink="/patients/register" class="btn btn-outline-primary btn-sm px-3">
          <i class="bi bi-person-plus me-1"></i> Register Patient
        </a>
        <a routerLink="/appointments/book" class="btn btn-teal btn-sm px-3">
          <i class="bi bi-calendar-plus me-1"></i> Book Appointment
        </a>
      </div>
    </div>

    @if (loading()) {
      <div class="opd-card p-5 text-center">
        <div class="spinner-border text-primary mb-2" role="status"></div>
        <div class="text-muted small">Loading dashboard metrics...</div>
      </div>
    } @else {
      @if (summary(); as data) {
      <!-- Summary Cards -->
      <div class="row g-3 mb-4">
        <div class="col-12 col-sm-6 col-xl-3">
          <div class="opd-card p-3 h-100">
            <div class="d-flex align-items-center justify-content-between">
              <div>
                <div class="text-muted small fw-medium">Total Patients</div>
                <div class="fs-2 fw-bold text-dark mt-1">{{ data.totalPatients }}</div>
              </div>
              <div class="rounded-3 p-3" style="background: #e7f1ff; color: #0b5ed7;">
                <i class="bi bi-people-fill fs-4"></i>
              </div>
            </div>
            <div class="mt-2 small text-muted">
              <a routerLink="/patients" class="text-decoration-none fw-medium">View directory &rarr;</a>
            </div>
          </div>
        </div>

        <div class="col-12 col-sm-6 col-xl-3">
          <div class="opd-card p-3 h-100">
            <div class="d-flex align-items-center justify-content-between">
              <div>
                <div class="text-muted small fw-medium">Today's Appointments</div>
                <div class="fs-2 fw-bold text-dark mt-1">{{ data.todaysAppointments }}</div>
              </div>
              <div class="rounded-3 p-3" style="background: #e6f7f5; color: #0d9488;">
                <i class="bi bi-calendar2-check-fill fs-4"></i>
              </div>
            </div>
            <div class="mt-2 small text-muted d-flex justify-content-between align-items-center">
              <span>Active visits today</span>
              <a routerLink="/appointments" class="text-decoration-none fw-medium" style="color: #0d9488;">Schedule &rarr;</a>
            </div>
          </div>
        </div>

        <div class="col-12 col-sm-6 col-xl-3">
          <div class="opd-card p-3 h-100">
            <div class="d-flex align-items-center justify-content-between">
              <div>
                <div class="text-muted small fw-medium">Completed Consultations</div>
                <div class="fs-2 fw-bold text-dark mt-1">{{ data.completedConsultations }}</div>
              </div>
              <div class="rounded-3 p-3" style="background: #dcfce7; color: #15803d;">
                <i class="bi bi-clipboard2-pulse-fill fs-4"></i>
              </div>
            </div>
            <div class="mt-2 small text-muted d-flex justify-content-between align-items-center">
              <span>All-time completed</span>
              <a routerLink="/consultations/history" class="text-decoration-none fw-medium text-success">History &rarr;</a>
            </div>
          </div>
        </div>

        <div class="col-12 col-sm-6 col-xl-3">
          <div class="opd-card p-3 h-100">
            <div class="d-flex align-items-center justify-content-between">
              <div>
                <div class="text-muted small fw-medium">Pending Appointments</div>
                <div class="fs-2 fw-bold text-dark mt-1">{{ data.pendingAppointments }}</div>
              </div>
              <div class="rounded-3 p-3" style="background: #fef3c7; color: #b45309;">
                <i class="bi bi-hourglass-split fs-4"></i>
              </div>
            </div>
            <div class="mt-2 small text-muted d-flex justify-content-between align-items-center">
              <span>Awaiting consultation</span>
              <a routerLink="/consultations/new" class="text-decoration-none fw-medium text-warning-emphasis">Consult &rarr;</a>
            </div>
          </div>
        </div>
      </div>

      <!-- Today's Appointments Table -->
      <div class="opd-card">
        <div class="opd-card-header d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <h5 class="fw-semibold mb-0">Today's Appointments</h5>
            <small class="text-muted">Scheduled and completed OPD visits for today</small>
          </div>
          <button type="button" class="btn btn-light btn-sm border" (click)="loadSummary()">
            <i class="bi bi-arrow-clockwise me-1"></i> Refresh
          </button>
        </div>

        @if (data.todaysAppointmentsList.length === 0) {
          <div class="p-5 text-center text-muted">
            <i class="bi bi-calendar-x fs-1 d-block mb-2 opacity-50"></i>
            <p class="mb-2">No appointments scheduled for today yet.</p>
            <a routerLink="/appointments/book" class="btn btn-teal btn-sm">Book Today's First Appointment</a>
          </div>
        } @else {
          <div class="table-responsive">
            <table class="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th class="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                @for (appt of data.todaysAppointmentsList; track appt.id) {
                  <tr>
                    <td class="fw-semibold text-primary">{{ appt.appointmentTime.slice(0, 5) }}</td>
                    <td>
                      <div class="fw-semibold">{{ appt.patientName }}</div>
                      <small class="text-muted">{{ appt.patientAge }} yrs &bull; {{ appt.patientGender }} &bull; {{ appt.patientPhone }}</small>
                    </td>
                    <td>
                      <div class="fw-medium">{{ appt.doctorName }}</div>
                      <small class="text-muted">{{ appt.doctorSpecialization }}</small>
                    </td>
                    <td class="text-muted small">{{ appt.reason || 'General OPD Checkup' }}</td>
                    <td>
                      <span
                        class="status-badge"
                        [ngClass]="{
                          'status-scheduled': appt.status === 'SCHEDULED',
                          'status-completed': appt.status === 'COMPLETED',
                          'status-cancelled': appt.status === 'CANCELLED'
                        }">
                        <i class="bi bi-circle-fill" style="font-size: 0.45rem;"></i>
                        {{ appt.status }}
                      </span>
                    </td>
                    <td class="text-end">
                      @if (appt.status === 'SCHEDULED') {
                        <a
                          [routerLink]="['/consultations/new']"
                          [queryParams]="{ appointmentId: appt.id }"
                          class="btn btn-sm btn-teal">
                          <i class="bi bi-stethoscope me-1"></i> Consult
                        </a>
                      } @else if (appt.status === 'COMPLETED') {
                        <a
                          [routerLink]="['/consultations/history']"
                          [queryParams]="{ patientId: appt.patientId }"
                          class="btn btn-sm btn-outline-secondary">
                          View Summary
                        </a>
                      } @else {
                        <span class="text-muted small">—</span>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
      }
    }
  `
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(OpdApiService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly summary = signal<DashboardSummary | null>(null);

  ngOnInit(): void {
    this.loadSummary();
  }

  loadSummary(): void {
    this.loading.set(true);
    this.api.getDashboardSummary().subscribe({
      next: (data) => {
        this.summary.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.toast.showError(this.api.extractErrorMessage(err, 'Failed to load dashboard data.'));
      }
    });
  }
}
