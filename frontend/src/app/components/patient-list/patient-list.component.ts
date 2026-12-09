import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Patient } from '../../models/opd.models';
import { OpdApiService } from '../../services/opd-api.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
      <div>
        <h3 class="fw-bold mb-1">Registered Patients</h3>
        <p class="text-muted mb-0 small">Search, manage, edit, or book appointments for registered patients</p>
      </div>
      <a routerLink="/patients/register" class="btn btn-teal btn-sm px-3">
        <i class="bi bi-person-plus me-1"></i> Register New Patient
      </a>
    </div>

    <div class="opd-card">
      <div class="opd-card-header">
        <div class="row g-2 align-items-center">
          <div class="col-12 col-md-6">
            <div class="input-group">
              <span class="input-group-text bg-white border-end-0 text-muted">
                <i class="bi bi-search"></i>
              </span>
              <input
                type="text"
                class="form-control border-start-0"
                placeholder="Search by patient name or phone number..."
                [(ngModel)]="searchTerm"
                (keyup.enter)="loadPatients()"
                (ngModelChange)="onSearchChange($event)" />
              @if (searchTerm) {
                <button class="btn btn-outline-secondary" type="button" (click)="clearSearch()">
                  <i class="bi bi-x-lg"></i>
                </button>
              }
            </div>
          </div>
          <div class="col-12 col-md-6 text-md-end small text-muted">
            Showing <strong>{{ patients().length }}</strong> patient(s)
          </div>
        </div>
      </div>

      @if (loading()) {
        <div class="p-5 text-center">
          <div class="spinner-border text-primary mb-2" role="status"></div>
          <div class="small text-muted">Fetching patient records...</div>
        </div>
      } @else if (patients().length === 0) {
        <div class="p-5 text-center text-muted">
          <i class="bi bi-people fs-1 d-block mb-2 opacity-50"></i>
          <p class="mb-2">No patients matched your search.</p>
          <a routerLink="/patients/register" class="btn btn-outline-primary btn-sm">Register a Patient</a>
        </div>
      } @else {
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient Name</th>
                <th>Gender</th>
                <th>Age</th>
                <th>Phone Number</th>
                <th>Registered On</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (patient of patients(); track patient.id) {
                <tr>
                  <td class="text-muted fw-medium">#{{ patient.id }}</td>
                  <td class="fw-semibold text-dark">{{ patient.name }}</td>
                  <td>{{ patient.gender }}</td>
                  <td>{{ patient.age }} yrs</td>
                  <td>
                    <span class="badge text-bg-light border text-dark fw-medium">
                      <i class="bi bi-telephone me-1 text-primary"></i>{{ patient.phone }}
                    </span>
                  </td>
                  <td class="text-muted small">{{ patient.createdAt | date: 'mediumDate' }}</td>
                  <td class="text-end">
                    <div class="btn-group btn-group-sm">
                      <a
                        [routerLink]="['/appointments/book']"
                        [queryParams]="{ patientId: patient.id }"
                        class="btn btn-outline-primary"
                        title="Book Appointment">
                        <i class="bi bi-calendar-plus"></i> Book
                      </a>
                      <a
                        [routerLink]="['/consultations/history']"
                        [queryParams]="{ patientId: patient.id }"
                        class="btn btn-outline-info"
                        title="Consultation History">
                        <i class="bi bi-file-medical"></i>
                      </a>
                      <a
                        [routerLink]="['/patients/edit', patient.id]"
                        class="btn btn-outline-secondary"
                        title="Edit Patient">
                        <i class="bi bi-pencil"></i>
                      </a>
                      <button
                        type="button"
                        class="btn btn-outline-danger"
                        title="Delete Patient"
                        (click)="confirmDelete(patient)">
                        <i class="bi bi-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <!-- Delete Confirmation Modal -->
    @if (patientToDelete(); as target) {
      <div class="modal d-block" tabindex="-1" style="background: rgba(15, 23, 42, 0.45);">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content border-0 shadow">
            <div class="modal-header">
              <h5 class="modal-title fw-semibold text-danger">
                <i class="bi bi-exclamation-triangle me-2"></i>Delete Patient
              </h5>
              <button type="button" class="btn-close" (click)="patientToDelete.set(null)"></button>
            </div>
            <div class="modal-body">
              Are you sure you want to delete <strong>{{ target.name }}</strong> ({{ target.phone }})?
              <div class="small text-muted mt-1">
                Patients with existing appointments or consultation records cannot be deleted to preserve medical history.
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-light border" (click)="patientToDelete.set(null)">Cancel</button>
              <button type="button" class="btn btn-danger" [disabled]="deleting()" (click)="executeDelete()">
                @if (deleting()) {
                  <span class="spinner-border spinner-border-sm me-1"></span> Deleting...
                } @else {
                  Delete Patient
                }
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class PatientListComponent implements OnInit {
  private readonly api = inject(OpdApiService);
  private readonly toast = inject(ToastService);

  readonly patients = signal<Patient[]>([]);
  readonly loading = signal(true);
  readonly patientToDelete = signal<Patient | null>(null);
  readonly deleting = signal(false);

  searchTerm = '';
  private searchTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.loadPatients();
  }

  onSearchChange(value: string): void {
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
    }
    this.searchTimer = setTimeout(() => {
      this.loadPatients(value);
    }, 250);
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.loadPatients('');
  }

  loadPatients(term = this.searchTerm): void {
    this.loading.set(true);
    this.api.getPatients(term).subscribe({
      next: (list) => {
        this.patients.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.toast.showError(this.api.extractErrorMessage(err, 'Failed to fetch patients.'));
      }
    });
  }

  confirmDelete(patient: Patient): void {
    this.patientToDelete.set(patient);
  }

  executeDelete(): void {
    const target = this.patientToDelete();
    if (!target) return;

    this.deleting.set(true);
    this.api.deletePatient(target.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.patientToDelete.set(null);
        this.toast.showSuccess(`Patient "${target.name}" deleted.`);
        this.loadPatients();
      },
      error: (err) => {
        this.deleting.set(false);
        this.patientToDelete.set(null);
        this.toast.showError(this.api.extractErrorMessage(err, 'Unable to delete patient.'));
      }
    });
  }
}
