import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Consultation, Patient } from '../../models/opd.models';
import { OpdApiService } from '../../services/opd-api.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-consultation-history',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
      <div>
        <h3 class="fw-bold mb-1">Consultation History</h3>
        <p class="text-muted mb-0 small">Review completed consultations, patient vitals, and doctor notes</p>
      </div>
      <a routerLink="/consultations/new" class="btn btn-teal btn-sm px-3">
        <i class="bi bi-clipboard2-plus me-1"></i> New Consultation
      </a>
    </div>

    <div class="opd-card mb-4">
      <div class="p-3">
        <div class="row g-3 align-items-end">
          <div class="col-12 col-md-5">
            <label class="form-label small mb-1" for="patientFilter">Filter by Patient</label>
            <select
              id="patientFilter"
              class="form-select"
              [ngModel]="selectedPatientId()"
              (ngModelChange)="onPatientChange($event)">
              <option value="">All Patients (Recent First)</option>
              @for (p of patients(); track p.id) {
                <option [value]="p.id">{{ p.name }} ({{ p.phone }})</option>
              }
            </select>
          </div>
          <div class="col-12 col-md-7 text-md-end small text-muted">
            Showing <strong>{{ consultations().length }}</strong> completed consultation(s)
          </div>
        </div>
      </div>
    </div>

    @if (loading()) {
      <div class="opd-card p-5 text-center">
        <div class="spinner-border text-primary mb-2" role="status"></div>
        <div class="small text-muted">Loading consultation records...</div>
      </div>
    } @else if (consultations().length === 0) {
      <div class="opd-card p-5 text-center text-muted">
        <i class="bi bi-journal-x fs-1 d-block mb-2 opacity-50"></i>
        <p class="mb-2">No completed consultations found for this selection.</p>
        <a routerLink="/consultations/new" class="btn btn-outline-primary btn-sm">Record a Consultation</a>
      </div>
    } @else {
      <div class="row g-3">
        @for (item of consultations(); track item.id) {
          <div class="col-12 col-xl-6">
            <div class="opd-card p-4 h-100">
              <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                <div>
                  <h5 class="fw-bold mb-1 text-dark">{{ item.patientName }}</h5>
                  <div class="small text-muted">
                    {{ item.patientAge }} yrs &bull; {{ item.patientGender }} &bull; {{ item.patientPhone }}
                  </div>
                </div>
                <span class="status-badge status-completed">
                  <i class="bi bi-check-circle-fill"></i> Completed
                </span>
              </div>

              <div class="row g-2 mb-3">
                <div class="col-6">
                  <div class="p-2 rounded-3 bg-primary-subtle text-primary-emphasis small">
                    <div class="text-uppercase fw-semibold" style="font-size: 0.7rem;">Blood Pressure</div>
                    <div class="fw-bold fs-6">{{ item.bloodPressure }}</div>
                  </div>
                </div>
                <div class="col-6">
                  <div class="p-2 rounded-3 bg-info-subtle text-info-emphasis small">
                    <div class="text-uppercase fw-semibold" style="font-size: 0.7rem;">Temperature</div>
                    <div class="fw-bold fs-6">{{ item.temperature }}</div>
                  </div>
                </div>
              </div>

              <div class="mb-2">
                <div class="small text-uppercase text-muted fw-semibold" style="font-size: 0.72rem;">Diagnosis</div>
                <div class="fw-semibold text-dark">{{ item.diagnosis }}</div>
              </div>

              <div class="mb-3">
                <div class="small text-uppercase text-muted fw-semibold" style="font-size: 0.72rem;">Consultation Notes</div>
                <div class="small text-muted">{{ item.notes || 'No additional notes recorded.' }}</div>
              </div>

              <div class="pt-2 border-top d-flex flex-wrap justify-content-between align-items-center small text-muted">
                <span>
                  <i class="bi bi-person-badge me-1 text-primary"></i>
                  {{ item.doctorName }} ({{ item.doctorSpecialization }})
                </span>
                <span>
                  <i class="bi bi-calendar3 me-1"></i>
                  {{ item.appointmentDate | date: 'mediumDate' }} &bull; {{ item.appointmentTime.slice(0, 5) }}
                </span>
              </div>
            </div>
          </div>
        }
      </div>
    }
  `
})
export class ConsultationHistoryComponent implements OnInit {
  private readonly api = inject(OpdApiService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);

  readonly patients = signal<Patient[]>([]);
  readonly consultations = signal<Consultation[]>([]);
  readonly loading = signal(true);
  readonly selectedPatientId = signal<string>('');

  ngOnInit(): void {
    const preselectedPatientId = this.route.snapshot.queryParamMap.get('patientId') ?? '';
    this.selectedPatientId.set(preselectedPatientId);

    const consultations$ = preselectedPatientId
      ? this.api.getConsultationsByPatient(Number(preselectedPatientId))
      : this.api.getAllConsultations();

    forkJoin({
      patients: this.api.getPatients(),
      consultations: consultations$
    }).subscribe({
      next: ({ patients, consultations }) => {
        this.patients.set(patients);
        this.consultations.set(consultations);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.toast.showError(this.api.extractErrorMessage(err, 'Failed to load consultation history.'));
      }
    });
  }

  onPatientChange(patientId: string): void {
    this.selectedPatientId.set(patientId);
    this.loading.set(true);

    const req$ = patientId
      ? this.api.getConsultationsByPatient(Number(patientId))
      : this.api.getAllConsultations();

    req$.subscribe({
      next: (list) => {
        this.consultations.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.toast.showError(this.api.extractErrorMessage(err, 'Failed to filter consultation history.'));
      }
    });
  }
}
