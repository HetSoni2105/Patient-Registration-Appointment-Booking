import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { OpdApiService } from '../../services/opd-api.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-patient-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h3 class="fw-bold mb-1">{{ isEditMode() ? 'Edit Patient Record' : 'Patient Registration' }}</h3>
        <p class="text-muted mb-0 small">
          {{ isEditMode() ? 'Update demographic and contact details' : 'Register a new outpatient in the OPD system' }}
        </p>
      </div>
      <a routerLink="/patients" class="btn btn-outline-secondary btn-sm">
        <i class="bi bi-arrow-left me-1"></i> Back to Patient List
      </a>
    </div>

    <div class="row">
      <div class="col-12 col-lg-8 col-xl-7">
        <div class="opd-card">
          <div class="opd-card-header">
            <h5 class="fw-semibold mb-0">
              <i class="bi bi-person-vcard text-primary me-2"></i>
              Patient Details
            </h5>
          </div>

          <div class="p-4">
            @if (loadingPatient()) {
              <div class="text-center py-4">
                <div class="spinner-border text-primary" role="status"></div>
                <div class="small text-muted mt-2">Loading patient details...</div>
              </div>
            } @else {
              <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
                <div class="row g-3">
                  <div class="col-12">
                    <label class="form-label" for="name">Full Name <span class="text-danger">*</span></label>
                    <input
                      id="name"
                      type="text"
                      maxlength="120"
                      class="form-control"
                      formControlName="name"
                      placeholder="e.g., Ananya Sharma"
                      [class.is-invalid]="isInvalid('name')" />
                    @if (isInvalid('name')) {
                      <div class="invalid-feedback">Patient name is required (2–120 characters).</div>
                    }
                  </div>

                  <div class="col-12 col-md-6">
                    <label class="form-label" for="gender">Gender <span class="text-danger">*</span></label>
                    <select
                      id="gender"
                      class="form-select"
                      formControlName="gender"
                      [class.is-invalid]="isInvalid('gender')">
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                    @if (isInvalid('gender')) {
                      <div class="invalid-feedback">Please select a gender.</div>
                    }
                  </div>

                  <div class="col-12 col-md-6">
                    <label class="form-label" for="age">Age (Years) <span class="text-danger">*</span></label>
                    <input
                      id="age"
                      type="number"
                      min="0"
                      max="150"
                      class="form-control"
                      formControlName="age"
                      placeholder="e.g., 29"
                      [class.is-invalid]="isInvalid('age')" />
                    @if (isInvalid('age')) {
                      <div class="invalid-feedback">Enter a valid age between 0 and 150.</div>
                    }
                  </div>

                  <div class="col-12">
                    <label class="form-label" for="phone">Phone Number <span class="text-danger">*</span></label>
                    <input
                      id="phone"
                      type="tel"
                      class="form-control"
                      formControlName="phone"
                      placeholder="e.g., 9820112233"
                      [class.is-invalid]="isInvalid('phone')" />
                    @if (isInvalid('phone')) {
                      <div class="invalid-feedback">Enter a valid 7 to 15 digit phone number.</div>
                    }
                  </div>
                </div>

                @if (errorMessage()) {
                  <div class="alert alert-danger mt-3 mb-0 small d-flex align-items-center gap-2">
                    <i class="bi bi-exclamation-circle-fill"></i>
                    <span>{{ errorMessage() }}</span>
                  </div>
                }

                <div class="d-flex flex-wrap gap-2 mt-4 pt-2 border-top">
                  <button type="submit" class="btn btn-teal px-4" [disabled]="submitting()">
                    @if (submitting()) {
                      <span class="spinner-border spinner-border-sm me-2"></span>
                      Saving...
                    } @else {
                      <i class="bi bi-check-lg me-1"></i>
                      {{ isEditMode() ? 'Update Patient' : 'Register Patient' }}
                    }
                  </button>
                  <button type="button" class="btn btn-light border" (click)="resetForm()" [disabled]="submitting()">
                    Reset
                  </button>
                </div>
              </form>
            }
          </div>
        </div>
      </div>

      <div class="col-12 col-lg-4 col-xl-5 mt-3 mt-lg-0">
        <div class="opd-card p-4 bg-white">
          <h6 class="fw-semibold text-primary mb-2">
            <i class="bi bi-info-circle me-1"></i> Registration Workflow
          </h6>
          <p class="small text-muted mb-3">
            Once registered, patients are immediately searchable in the Patient List and available for OPD appointment booking.
          </p>
          <ul class="small text-muted ps-3 mb-0">
            <li class="mb-1">Phone numbers are validated for uniqueness.</li>
            <li class="mb-1">Use the Patient List to search, edit, or delete records.</li>
            <li>Click <strong>Book</strong> on any patient row in the Patient List to schedule a visit.</li>
          </ul>
        </div>
      </div>
    </div>
  `
})
export class PatientFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(OpdApiService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly isEditMode = signal(false);
  readonly patientId = signal<number | null>(null);
  readonly loadingPatient = signal(false);
  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    gender: ['', [Validators.required]],
    age: [null as unknown as number, [Validators.required, Validators.min(0), Validators.max(150)]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s]{7,15}$/)]]
  });

  ngOnInit(): void {
    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        this.errorMessage.set(null);
        const idParam = params.get('id');
        if (idParam) {
          const id = Number(idParam);
          if (!Number.isNaN(id)) {
            this.isEditMode.set(true);
            this.patientId.set(id);
            this.loadPatient(id);
            return;
          }
        }
        this.isEditMode.set(false);
        this.patientId.set(null);
        this.form.reset({ name: '', gender: '', age: null as unknown as number, phone: '' });
      });
  }

  private loadPatient(id: number): void {
    this.loadingPatient.set(true);
    this.api.getPatientById(id).subscribe({
      next: (patient) => {
        this.form.patchValue({
          name: patient.name,
          gender: patient.gender,
          age: patient.age,
          phone: patient.phone
        });
        this.loadingPatient.set(false);
      },
      error: (err) => {
        this.loadingPatient.set(false);
        this.toast.showError(this.api.extractErrorMessage(err, 'Patient not found.'));
        this.router.navigate(['/patients']);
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

    const payload = this.form.getRawValue();
    this.submitting.set(true);

    const request$ = this.isEditMode() && this.patientId() !== null
      ? this.api.updatePatient(this.patientId()!, payload)
      : this.api.createPatient(payload);

    request$.subscribe({
      next: (saved) => {
        this.submitting.set(false);
        this.toast.showSuccess(
          this.isEditMode()
            ? `Patient "${saved.name}" updated successfully.`
            : `Patient "${saved.name}" registered successfully.`
        );
        this.router.navigate(['/patients']);
      },
      error: (err) => {
        this.submitting.set(false);
        const msg = this.api.extractErrorMessage(err, 'Unable to save patient.');
        this.errorMessage.set(msg);
        this.toast.showError(msg);
      }
    });
  }

  resetForm(): void {
    this.errorMessage.set(null);
    if (this.isEditMode() && this.patientId() !== null) {
      this.loadPatient(this.patientId()!);
    } else {
      this.form.reset({ name: '', gender: '', age: null as unknown as number, phone: '' });
    }
  }
}
