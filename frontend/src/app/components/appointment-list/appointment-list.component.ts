import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Appointment, AppointmentStatus } from '../../models/opd.models';
import { OpdApiService } from '../../services/opd-api.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-appointment-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
      <div>
        <h3 class="fw-bold mb-1">OPD Appointments</h3>
        <p class="text-muted mb-0 small">Track today's queue and manage appointment statuses</p>
      </div>
      <a routerLink="/appointments/book" class="btn btn-teal btn-sm px-3">
        <i class="bi bi-calendar-plus me-1"></i> Book Appointment
      </a>
    </div>

    <div class="opd-card">
      <div class="opd-card-header">
        <div class="row g-2 align-items-center">
          <div class="col-12 col-md-4">
            <div class="btn-group btn-group-sm w-100" role="group">
              <button
                type="button"
                class="btn"
                [ngClass]="viewMode() === 'today' ? 'btn-primary' : 'btn-outline-primary'"
                (click)="setViewMode('today')">
                Today's Appointments
              </button>
              <button
                type="button"
                class="btn"
                [ngClass]="viewMode() === 'all' ? 'btn-primary' : 'btn-outline-primary'"
                (click)="setViewMode('all')">
                All Appointments
              </button>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-md-3">
            <select
              class="form-select form-select-sm"
              [ngModel]="statusFilter()"
              (ngModelChange)="statusFilter.set($event)">
              <option value="">All Statuses</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <div class="col-12 col-sm-6 col-md-5">
            <div class="input-group input-group-sm">
              <span class="input-group-text bg-white border-end-0 text-muted">
                <i class="bi bi-search"></i>
              </span>
              <input
                type="text"
                class="form-control border-start-0"
                placeholder="Filter by patient, phone, or doctor..."
                [ngModel]="searchText()"
                (ngModelChange)="searchText.set($event)" />
            </div>
          </div>
        </div>
      </div>

      @if (loading()) {
        <div class="p-5 text-center">
          <div class="spinner-border text-primary mb-2" role="status"></div>
          <div class="small text-muted">Loading appointments...</div>
        </div>
      } @else if (filteredAppointments().length === 0) {
        <div class="p-5 text-center text-muted">
          <i class="bi bi-calendar2-x fs-1 d-block mb-2 opacity-50"></i>
          <p class="mb-2">No appointments found for the selected filter.</p>
          <a routerLink="/appointments/book" class="btn btn-outline-primary btn-sm">Book an Appointment</a>
        </div>
      } @else {
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead>
              <tr>
                <th>Date &amp; Time</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Reason</th>
                <th>Status</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (appt of filteredAppointments(); track appt.id) {
                <tr>
                  <td>
                    <div class="fw-semibold text-dark">{{ appt.appointmentDate | date: 'mediumDate' }}</div>
                    <small class="text-primary fw-semibold">{{ appt.appointmentTime.slice(0, 5) }}</small>
                  </td>
                  <td>
                    <div class="fw-semibold">{{ appt.patientName }}</div>
                    <small class="text-muted">{{ appt.patientAge }} yrs &bull; {{ appt.patientGender }} &bull; {{ appt.patientPhone }}</small>
                  </td>
                  <td>
                    <div class="fw-medium">{{ appt.doctorName }}</div>
                    <small class="text-muted">{{ appt.doctorSpecialization }}</small>
                  </td>
                  <td class="small text-muted">{{ appt.reason || 'General OPD' }}</td>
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
                    <div class="d-inline-flex gap-1">
                      @if (appt.status === 'SCHEDULED') {
                        <a
                          [routerLink]="['/consultations/new']"
                          [queryParams]="{ appointmentId: appt.id }"
                          class="btn btn-sm btn-teal">
                          <i class="bi bi-stethoscope me-1"></i> Consult
                        </a>
                        <button
                          type="button"
                          class="btn btn-sm btn-outline-danger"
                          [disabled]="updatingId() === appt.id"
                          (click)="confirmCancel(appt)">
                          Cancel
                        </button>
                      } @else if (appt.status === 'COMPLETED') {
                        <a
                          [routerLink]="['/consultations/history']"
                          [queryParams]="{ patientId: appt.patientId }"
                          class="btn btn-sm btn-outline-secondary">
                          <i class="bi bi-file-medical me-1"></i> History
                        </a>
                      } @else {
                        <span class="text-muted small">Cancelled</span>
                      }
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <!-- Cancel Appointment Confirmation Modal -->
    @if (appointmentToCancel(); as target) {
      <div class="modal d-block" tabindex="-1" style="background: rgba(15, 23, 42, 0.45);">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content border-0 shadow">
            <div class="modal-header">
              <h5 class="modal-title fw-semibold text-danger">
                <i class="bi bi-exclamation-triangle me-2"></i>Cancel Appointment
              </h5>
              <button type="button" class="btn-close" (click)="appointmentToCancel.set(null)"></button>
            </div>
            <div class="modal-body">
              Are you sure you want to cancel appointment <strong>#{{ target.id }}</strong> for
              <strong>{{ target.patientName }}</strong> with <strong>{{ target.doctorName }}</strong>
              on {{ target.appointmentDate | date: 'mediumDate' }} at {{ target.appointmentTime.slice(0, 5) }}?
              <div class="small text-muted mt-2">
                Once cancelled, the slot will be released for other patients.
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-light border" (click)="appointmentToCancel.set(null)">Keep Appointment</button>
              <button
                type="button"
                class="btn btn-danger"
                [disabled]="updatingId() === target.id"
                (click)="executeCancel()">
                @if (updatingId() === target.id) {
                  <span class="spinner-border spinner-border-sm me-1"></span> Cancelling...
                } @else {
                  Confirm Cancel
                }
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class AppointmentListComponent implements OnInit {
  private readonly api = inject(OpdApiService);
  private readonly toast = inject(ToastService);

  readonly appointments = signal<Appointment[]>([]);
  readonly loading = signal(true);
  readonly updatingId = signal<number | null>(null);
  readonly appointmentToCancel = signal<Appointment | null>(null);
  readonly viewMode = signal<'today' | 'all'>('today');
  readonly statusFilter = signal<AppointmentStatus | ''>('');
  readonly searchText = signal('');

  readonly filteredAppointments = computed(() => {
    const status = this.statusFilter();
    const query = this.searchText().trim().toLowerCase();

    return this.appointments().filter((a) => {
      if (status && a.status !== status) return false;
      if (query) {
        const hay = `${a.patientName} ${a.patientPhone} ${a.doctorName} ${a.doctorSpecialization}`.toLowerCase();
        return hay.includes(query);
      }
      return true;
    });
  });

  ngOnInit(): void {
    this.loadAppointments();
  }

  setViewMode(mode: 'today' | 'all'): void {
    this.viewMode.set(mode);
    this.loadAppointments();
  }

  loadAppointments(): void {
    this.loading.set(true);
    const req$ = this.viewMode() === 'today'
      ? this.api.getTodaysAppointments()
      : this.api.getAppointments();

    req$.subscribe({
      next: (list) => {
        this.appointments.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.toast.showError(this.api.extractErrorMessage(err, 'Failed to load appointments.'));
      }
    });
  }

  confirmCancel(appt: Appointment): void {
    this.appointmentToCancel.set(appt);
  }

  executeCancel(): void {
    const appt = this.appointmentToCancel();
    if (!appt) return;

    this.updatingId.set(appt.id);
    this.api.updateAppointmentStatus(appt.id, 'CANCELLED').subscribe({
      next: () => {
        this.updatingId.set(null);
        this.appointmentToCancel.set(null);
        this.toast.showInfo(`Appointment #${appt.id} for ${appt.patientName} was cancelled.`);
        this.loadAppointments();
      },
      error: (err) => {
        this.updatingId.set(null);
        this.appointmentToCancel.set(null);
        this.toast.showError(this.api.extractErrorMessage(err, 'Failed to cancel appointment.'));
      }
    });
  }
}
