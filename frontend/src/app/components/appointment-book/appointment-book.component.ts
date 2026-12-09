import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Doctor, Patient } from '../../models/opd.models';
import { OpdApiService } from '../../services/opd-api.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-appointment-book',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h3 class="fw-bold mb-1">Book OPD Appointment</h3>
        <p class="text-muted mb-0 small">Schedule a patient visit with an available specialist</p>
      </div>
      <a routerLink="/appointments" class="btn btn-outline-secondary btn-sm">
        <i class="bi bi-calendar3 me-1"></i> View Appointments
      </a>
    </div>

    @if (loadingData()) {
      <div class="opd-card p-5 text-center">
        <div class="spinner-border text-primary mb-2" role="status"></div>
        <div class="small text-muted">Loading patients and doctors...</div>
      </div>
    } @else {
      <div class="row">
        <div class="col-12 col-lg-8">
          <div class="opd-card">
            <div class="opd-card-header">
              <h5 class="fw-semibold mb-0">
                <i class="bi bi-calendar-plus text-primary me-2"></i>
                Appointment Details
              </h5>
            </div>
            <div class="p-4">
              <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
                <div class="row g-3">
                  <div class="col-12 col-md-6">
                    <label class="form-label" for="patientId">Select Patient <span class="text-danger">*</span></label>
                    <select
                      id="patientId"
                      class="form-select"
                      formControlName="patientId"
                      [class.is-invalid]="isInvalid('patientId')">
                      <option value="">-- Choose Patient --</option>
                      @for (p of patients(); track p.id) {
                        <option [value]="p.id">{{ p.name }} ({{ p.phone }})</option>
                      }
                    </select>
                    @if (isInvalid('patientId')) {
                      <div class="invalid-feedback">Please select a patient.</div>
                    }
                  </div>

                  <div class="col-12 col-md-6">
                    <label class="form-label" for="doctorId">Select Doctor <span class="text-danger">*</span></label>
                    <select
                      id="doctorId"
                      class="form-select"
                      formControlName="doctorId"
                      [class.is-invalid]="isInvalid('doctorId')">
                      <option value="">-- Choose Doctor --</option>
                      @for (d of doctors(); track d.id) {
                        <option [value]="d.id">{{ d.name }} — {{ d.specialization }}</option>
                      }
                    </select>
                    @if (isInvalid('doctorId')) {
                      <div class="invalid-feedback">Please select a doctor.</div>
                    }
                  </div>

                  <div class="col-12 col-md-6">
                    <label class="form-label" for="appointmentDate">Appointment Date <span class="text-danger">*</span></label>
                    <input
                      id="appointmentDate"
                      type="date"
                      [min]="minDate"
                      class="form-control"
                      formControlName="appointmentDate"
                      [class.is-invalid]="isInvalid('appointmentDate')" />
                    @if (isInvalid('appointmentDate')) {
                      <div class="invalid-feedback">Please select today or a future appointment date.</div>
                    }
                  </div>

                  <div class="col-12 col-md-6">
                    <label class="form-label" for="appointmentTime">Appointment Time <span class="text-danger">*</span></label>
                    <input
                      id="appointmentTime"
                      type="time"
                      class="form-control"
                      formControlName="appointmentTime"
                      [class.is-invalid]="isInvalid('appointmentTime')" />
                    @if (isInvalid('appointmentTime')) {
                      <div class="invalid-feedback">Appointment time is required.</div>
                    }
                  </div>

                  <!-- Quick Time Slot Pills -->
                  <div class="col-12">
                    <div class="small text-muted mb-2">Quick OPD Time Slots:</div>
                    <div class="d-flex flex-wrap gap-2">
                      @for (slot of quickSlots; track slot) {
                        <button
                          type="button"
                          class="btn btn-sm"
                          [ngClass]="form.controls.appointmentTime.value === slot ? 'btn-primary' : 'btn-outline-secondary'"
                          (click)="selectSlot(slot)">
                          {{ slot }}
                        </button>
                      }
                    </div>
                  </div>

                  <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center">
                      <label class="form-label" for="reason">Chief Complaint / Visit Reason</label>
                      <small class="text-muted">{{ form.controls.reason.value.length }}/255</small>
                    </div>
                    <textarea
                      id="reason"
                      rows="2"
                      maxlength="255"
                      class="form-control"
                      formControlName="reason"
                      [class.is-invalid]="isInvalid('reason')"
                      placeholder="Optional notes, e.g., Fever for 2 days, routine follow-up..."></textarea>
                    @if (isInvalid('reason')) {
                      <div class="invalid-feedback">Visit reason must not exceed 255 characters.</div>
                    }
                  </div>
                </div>

                @if (errorMessage()) {
                  <div class="alert alert-danger mt-3 mb-0 small d-flex align-items-center gap-2">
                    <i class="bi bi-exclamation-triangle-fill"></i>
                    <span>{{ errorMessage() }}</span>
                  </div>
                }

                <div class="d-flex flex-wrap gap-2 mt-4 pt-2 border-top">
                  <button type="submit" class="btn btn-teal px-4" [disabled]="submitting()">
                    @if (submitting()) {
                      <span class="spinner-border spinner-border-sm me-2"></span>
                      Booking...
                    } @else {
                      <i class="bi bi-calendar-check me-1"></i> Confirm Appointment
                    }
                  </button>
                  <a routerLink="/patients/register" class="btn btn-light border">
                    + Register New Patient
                  </a>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div class="col-12 col-lg-4 mt-3 mt-lg-0">
          <div class="opd-card p-4">
            <h6 class="fw-semibold text-primary mb-3">
              <i class="bi bi-person-badge me-1"></i> Available Doctors
            </h6>
            <div class="d-flex flex-column gap-2">
              @for (doc of doctors(); track doc.id) {
                <div class="p-2 rounded-3 border bg-light-subtle">
                  <div class="fw-semibold small">{{ doc.name }}</div>
                  <div class="text-muted" style="font-size: 0.78rem;">{{ doc.specialization }}</div>
                </div>
              }
            </div>
            <div class="alert alert-info small mt-3 mb-0">
              <i class="bi bi-shield-check me-1"></i>
              Duplicate bookings for the same doctor at the exact same date &amp; time are automatically blocked.
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class AppointmentBookComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(OpdApiService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly patients = signal<Patient[]>([]);
  readonly doctors = signal<Doctor[]>([]);
  readonly loadingData = signal(true);
  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly minDate = this.todayIso();
  readonly quickSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '15:00', '16:00', '17:00'];

  readonly form = this.fb.nonNullable.group({
    patientId: ['', [Validators.required]],
    doctorId: ['', [Validators.required]],
    appointmentDate: [this.todayIso(), [Validators.required]],
    appointmentTime: ['10:00', [Validators.required]],
    reason: ['', [Validators.maxLength(255)]]
  });

  ngOnInit(): void {
    const preselectedPatientId = this.route.snapshot.queryParamMap.get('patientId');
    forkJoin({
      patients: this.api.getPatients(),
      doctors: this.api.getDoctors()
    }).subscribe({
      next: ({ patients, doctors }) => {
        this.patients.set(patients);
        this.doctors.set(doctors);
        if (preselectedPatientId) {
          this.form.controls.patientId.setValue(preselectedPatientId);
        }
        this.loadingData.set(false);
      },
      error: (err) => {
        this.loadingData.set(false);
        this.toast.showError(this.api.extractErrorMessage(err, 'Failed to load patients and doctors.'));
      }
    });
  }

  selectSlot(slot: string): void {
    this.form.controls.appointmentTime.setValue(slot);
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

    this.api.bookAppointment({
      patientId: Number(raw.patientId),
      doctorId: Number(raw.doctorId),
      appointmentDate: raw.appointmentDate,
      appointmentTime: raw.appointmentTime,
      reason: raw.reason
    }).subscribe({
      next: (created) => {
        this.submitting.set(false);
        this.toast.showSuccess(
          `Appointment booked for ${created.patientName} with ${created.doctorName} at ${created.appointmentTime.slice(0, 5)}.`
        );
        this.router.navigate(['/appointments']);
      },
      error: (err) => {
        this.submitting.set(false);
        const msg = this.api.extractErrorMessage(err, 'Failed to book appointment.');
        this.errorMessage.set(msg);
        this.toast.showError(msg);
      }
    });
  }

  private todayIso(): string {
    const now = new Date();
    const offset = now.getTimezoneOffset();
    const local = new Date(now.getTime() - offset * 60000);
    return local.toISOString().split('T')[0];
  }
}
