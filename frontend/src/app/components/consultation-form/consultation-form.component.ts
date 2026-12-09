import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Appointment, Consultation } from '../../models/opd.models';
import { OpdApiService } from '../../services/opd-api.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-consultation-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h3 class="fw-bold mb-1">Doctor Consultation Summary</h3>
        <p class="text-muted mb-0 small">Record patient vitals, clinical diagnosis, and consultation notes</p>
      </div>
      <a routerLink="/consultations/history" class="btn btn-outline-secondary btn-sm">
        <i class="bi bi-clock-history me-1"></i> Consultation History
      </a>
    </div>

    @if (loadingAppointments()) {
      <div class="opd-card p-5 text-center">
        <div class="spinner-border text-primary mb-2" role="status"></div>
        <div class="small text-muted">Loading scheduled appointments...</div>
      </div>
    } @else {
      <div class="row g-4">
        <!-- Consultation Form -->
        <div class="col-12 col-lg-7">
          <div class="opd-card">
            <div class="opd-card-header">
              <h5 class="fw-semibold mb-0">
                <i class="bi bi-clipboard2-pulse text-primary me-2"></i>
                Consultation Entry
              </h5>
            </div>
            <div class="p-4">
              @if (scheduledAppointments().length === 0) {
                <div class="text-center py-4 text-muted">
                  <i class="bi bi-calendar-check fs-1 d-block mb-2 opacity-50"></i>
                  <p class="mb-2">No pending (Scheduled) appointments available for consultation.</p>
                  <a routerLink="/appointments/book" class="btn btn-teal btn-sm">Book New Appointment</a>
                </div>
              } @else {
                <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
                  <div class="mb-3">
                    <label class="form-label" for="appointmentId">Select Scheduled Appointment <span class="text-danger">*</span></label>
                    <select
                      id="appointmentId"
                      class="form-select"
                      formControlName="appointmentId"
                      (change)="onAppointmentSelected()"
                      [class.is-invalid]="isInvalid('appointmentId')">
                      <option value="">-- Choose Scheduled Appointment --</option>
                      @for (appt of scheduledAppointments(); track appt.id) {
                        <option [value]="appt.id">
                          #{{ appt.id }} | {{ appt.appointmentDate }} {{ appt.appointmentTime.slice(0, 5) }} — {{ appt.patientName }} ({{ appt.doctorName }})
                        </option>
                      }
                    </select>
                    @if (isInvalid('appointmentId')) {
                      <div class="invalid-feedback">Please select an appointment.</div>
                    }
                  </div>

                  @if (selectedAppointment(); as appt) {
                    <div class="p-3 rounded-3 mb-3 border" style="background-color: #f8fafc;">
                      <div class="d-flex flex-wrap justify-content-between gap-2">
                        <div>
                          <div class="fw-semibold text-dark">{{ appt.patientName }}</div>
                          <div class="small text-muted">
                            {{ appt.patientAge }} yrs &bull; {{ appt.patientGender }} &bull; {{ appt.patientPhone }}
                          </div>
                        </div>
                        <div class="text-md-end">
                          <div class="small fw-semibold text-primary">{{ appt.doctorName }}</div>
                          <div class="small text-muted">{{ appt.doctorSpecialization }}</div>
                        </div>
                      </div>
                      @if (appt.reason) {
                        <div class="mt-2 pt-2 border-top small text-muted">
                          <strong>Reason:</strong> {{ appt.reason }}
                        </div>
                      }
                    </div>
                  }

                  <div class="row g-3">
                    <div class="col-12 col-md-6">
                      <label class="form-label" for="bloodPressure">Blood Pressure <span class="text-danger">*</span></label>
                      <input
                        id="bloodPressure"
                        type="text"
                        maxlength="30"
                        class="form-control"
                        formControlName="bloodPressure"
                        placeholder="e.g., 120/80 mmHg"
                        [class.is-invalid]="isInvalid('bloodPressure')" />
                      @if (isInvalid('bloodPressure')) {
                        <div class="invalid-feedback">Blood pressure reading is required (max 30 chars).</div>
                      }
                    </div>

                    <div class="col-12 col-md-6">
                      <label class="form-label" for="temperature">Temperature <span class="text-danger">*</span></label>
                      <input
                        id="temperature"
                        type="text"
                        maxlength="30"
                        class="form-control"
                        formControlName="temperature"
                        placeholder="e.g., 98.6 °F"
                        [class.is-invalid]="isInvalid('temperature')" />
                      @if (isInvalid('temperature')) {
                        <div class="invalid-feedback">Temperature reading is required (max 30 chars).</div>
                      }
                    </div>

                    <div class="col-12">
                      <label class="form-label" for="diagnosis">Diagnosis <span class="text-danger">*</span></label>
                      <input
                        id="diagnosis"
                        type="text"
                        maxlength="255"
                        class="form-control"
                        formControlName="diagnosis"
                        placeholder="e.g., Acute Viral Upper Respiratory Infection"
                        [class.is-invalid]="isInvalid('diagnosis')" />
                      @if (isInvalid('diagnosis')) {
                        <div class="invalid-feedback">Diagnosis is required (max 255 chars).</div>
                      }
                    </div>

                    <div class="col-12">
                      <div class="d-flex justify-content-between align-items-center">
                        <label class="form-label" for="notes">Consultation Notes &amp; Advice</label>
                        <small class="text-muted">{{ form.controls.notes.value.length }}/1000</small>
                      </div>
                      <textarea
                        id="notes"
                        rows="4"
                        maxlength="1000"
                        class="form-control"
                        formControlName="notes"
                        [class.is-invalid]="isInvalid('notes')"
                        placeholder="Enter clinical observations, prescription guidance, and follow-up instructions..."></textarea>
                      @if (isInvalid('notes')) {
                        <div class="invalid-feedback">Consultation notes must not exceed 1000 characters.</div>
                      }
                    </div>
                  </div>

                  @if (errorMessage()) {
                    <div class="alert alert-danger mt-3 mb-0 small d-flex align-items-center gap-2">
                      <i class="bi bi-exclamation-triangle-fill"></i>
                      <span>{{ errorMessage() }}</span>
                    </div>
                  }

                  <div class="d-flex flex-wrap gap-2 mt-4 pt-3 border-top">
                    <button type="submit" class="btn btn-teal px-4" [disabled]="submitting()">
                      @if (submitting()) {
                        <span class="spinner-border spinner-border-sm me-2"></span>
                        Saving Consultation...
                      } @else {
                        <i class="bi bi-check2-circle me-1"></i> Save &amp; Mark Completed
                      }
                    </button>
                  </div>
                </form>
              }
            </div>
          </div>
        </div>

        <!-- Patient's Previous Completed Consultations -->
        <div class="col-12 col-lg-5">
          <div class="opd-card">
            <div class="opd-card-header d-flex justify-content-between align-items-center">
              <h6 class="fw-semibold mb-0">
                <i class="bi bi-journal-medical text-teal me-2"></i>
                Previous Completed Consultations
              </h6>
              @if (selectedAppointment(); as appt) {
                <span class="badge text-bg-light border text-dark">{{ appt.patientName }}</span>
              }
            </div>
            <div class="p-3">
              @if (!selectedAppointment()) {
                <div class="text-center py-4 text-muted small">
                  Select an appointment to view this patient's previous completed consultations.
                </div>
              } @else if (loadingHistory()) {
                <div class="text-center py-4">
                  <div class="spinner-border spinner-border-sm text-primary"></div>
                  <div class="small text-muted mt-2">Loading patient history...</div>
                </div>
              } @else if (previousConsultations().length === 0) {
                <div class="text-center py-4 text-muted small">
                  <i class="bi bi-file-earmark-medical fs-3 d-block mb-1 opacity-50"></i>
                  No prior completed consultations recorded for this patient.
                </div>
              } @else {
                <div class="d-flex flex-column gap-3">
                  @for (c of previousConsultations(); track c.id) {
                    <div class="p-3 rounded-3 border bg-light-subtle">
                      <div class="d-flex justify-content-between align-items-start mb-1">
                        <span class="fw-semibold small text-dark">{{ c.diagnosis }}</span>
                        <span class="badge text-bg-light border text-muted">{{ c.appointmentDate | date: 'mediumDate' }}</span>
                      </div>
                      <div class="small text-muted mb-2">{{ c.doctorName }} &bull; {{ c.doctorSpecialization }}</div>
                      <div class="d-flex flex-wrap gap-2 mb-2">
                        <span class="badge bg-primary-subtle text-primary-emphasis">BP: {{ c.bloodPressure }}</span>
                        <span class="badge bg-info-subtle text-info-emphasis">Temp: {{ c.temperature }}</span>
                      </div>
                      @if (c.notes) {
                        <p class="small text-muted mb-0">{{ c.notes }}</p>
                      }
                    </div>
                  }
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class ConsultationFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(OpdApiService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly scheduledAppointments = signal<Appointment[]>([]);
  readonly loadingAppointments = signal(true);
  readonly loadingHistory = signal(false);
  readonly previousConsultations = signal<Consultation[]>([]);
  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly selectedAppointmentId = signal<string>('');

  readonly selectedAppointment = computed(() => {
    const id = Number(this.selectedAppointmentId());
    if (!id) return null;
    return this.scheduledAppointments().find((a) => a.id === id) ?? null;
  });

  readonly form = this.fb.nonNullable.group({
    appointmentId: ['', [Validators.required]],
    bloodPressure: ['', [Validators.required, Validators.maxLength(30)]],
    temperature: ['', [Validators.required, Validators.maxLength(30)]],
    diagnosis: ['', [Validators.required, Validators.maxLength(255)]],
    notes: ['', [Validators.maxLength(1000)]]
  });

  ngOnInit(): void {
    const preselectedApptId = this.route.snapshot.queryParamMap.get('appointmentId');
    this.api.getAppointments(undefined, 'SCHEDULED').subscribe({
      next: (list) => {
        this.scheduledAppointments.set(list);
        this.loadingAppointments.set(false);
        if (preselectedApptId && list.some((a) => String(a.id) === preselectedApptId)) {
          this.form.controls.appointmentId.setValue(preselectedApptId);
          this.onAppointmentSelected();
        }
      },
      error: (err) => {
        this.loadingAppointments.set(false);
        this.toast.showError(this.api.extractErrorMessage(err, 'Failed to load scheduled appointments.'));
      }
    });
  }

  onAppointmentSelected(): void {
    const value = this.form.controls.appointmentId.value;
    this.selectedAppointmentId.set(value);
    const appt = this.selectedAppointment();
    if (!appt) {
      this.previousConsultations.set([]);
      return;
    }

    this.loadingHistory.set(true);
    this.api.getConsultationsByPatient(appt.patientId).subscribe({
      next: (history) => {
        this.previousConsultations.set(history);
        this.loadingHistory.set(false);
      },
      error: () => {
        this.loadingHistory.set(false);
      }
    });
  }

  isInvalid(field: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[field];
    return control.invalid && (control.dirty || control.touched);
  }

  onSubmit(): void {
    this.errorMessage.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.submitting.set(true);

    this.api.createConsultation({
      appointmentId: Number(raw.appointmentId),
      bloodPressure: raw.bloodPressure,
      temperature: raw.temperature,
      diagnosis: raw.diagnosis,
      notes: raw.notes
    }).subscribe({
      next: (saved) => {
        this.submitting.set(false);
        this.toast.showSuccess(`Consultation saved and marked Completed for ${saved.patientName}.`);
        this.router.navigate(['/consultations/history'], {
          queryParams: { patientId: saved.patientId }
        });
      },
      error: (err) => {
        this.submitting.set(false);
        const msg = this.api.extractErrorMessage(err, 'Failed to save consultation.');
        this.errorMessage.set(msg);
        this.toast.showError(msg);
      }
    });
  }
}
