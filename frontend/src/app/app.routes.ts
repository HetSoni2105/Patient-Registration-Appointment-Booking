import { Routes } from '@angular/router';
import { AppointmentBookComponent } from './components/appointment-book/appointment-book.component';
import { AppointmentListComponent } from './components/appointment-list/appointment-list.component';
import { ConsultationFormComponent } from './components/consultation-form/consultation-form.component';
import { ConsultationHistoryComponent } from './components/consultation-history/consultation-history.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { PatientFormComponent } from './components/patient-form/patient-form.component';
import { PatientListComponent } from './components/patient-list/patient-list.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'patients/register', component: PatientFormComponent },
  { path: 'patients/edit/:id', component: PatientFormComponent },
  { path: 'patients', component: PatientListComponent },
  { path: 'appointments/book', component: AppointmentBookComponent },
  { path: 'appointments', component: AppointmentListComponent },
  { path: 'consultations/new', component: ConsultationFormComponent },
  { path: 'consultations/history', component: ConsultationHistoryComponent },
  { path: '**', redirectTo: 'dashboard' }
];
