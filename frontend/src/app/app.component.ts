import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ToastContainerComponent } from './components/toast-container/toast-container.component';

interface NavItem {
  label: string;
  route: string;
  icon: string;
  exact?: boolean;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, ToastContainerComponent],
  template: `
    <div class="opd-shell d-flex min-vh-100">
      <!-- Sidebar -->
      <aside class="opd-sidebar d-flex flex-column" [class.sidebar-open]="sidebarOpen()">
        <div class="p-3 border-bottom border-white border-opacity-10 d-flex align-items-center justify-content-between">
          <a routerLink="/dashboard" class="text-decoration-none d-flex align-items-center gap-2 text-white">
            <div class="brand-icon d-flex align-items-center justify-content-center rounded-3">
              <i class="bi bi-hospital fs-5"></i>
            </div>
            <div>
              <div class="fw-bold lh-sm">CarePulse OPD</div>
              <small class="opacity-75" style="font-size: 0.72rem;">Outpatient Management</small>
            </div>
          </a>
          <button
            type="button"
            class="btn btn-sm text-white d-lg-none"
            (click)="sidebarOpen.set(false)"
            aria-label="Close menu">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <nav class="p-3 flex-grow-1">
          <div class="text-uppercase opacity-50 fw-semibold mb-2 px-2" style="font-size: 0.68rem; letter-spacing: 0.08em;">
            OPD Modules
          </div>
          <ul class="nav flex-column gap-1">
            @for (item of navItems; track item.route) {
              <li class="nav-item">
                <a
                  class="nav-link d-flex align-items-center gap-2 rounded-3 px-3 py-2"
                  [routerLink]="item.route"
                  routerLinkActive="active"
                  [routerLinkActiveOptions]="{ exact: item.exact ?? false }"
                  (click)="sidebarOpen.set(false)">
                  <i class="bi" [ngClass]="item.icon"></i>
                  <span>{{ item.label }}</span>
                </a>
              </li>
            }
          </ul>
        </nav>

        <div class="p-3 border-top border-white border-opacity-10 small text-white-50">
          <div class="d-flex align-items-center gap-2">
            <span class="badge rounded-pill text-bg-success" style="font-size: 0.65rem;">LIVE DEMO</span>
            <span>OPD Portal v1.0</span>
          </div>
        </div>
      </aside>

      <!-- Mobile backdrop -->
      @if (sidebarOpen()) {
        <div class="sidebar-backdrop d-lg-none" (click)="sidebarOpen.set(false)"></div>
      }

      <!-- Main Area -->
      <div class="flex-grow-1 d-flex flex-column min-w-0">
        <!-- Top Navigation Bar -->
        <header class="opd-topbar bg-white border-bottom px-3 px-lg-4 py-2 d-flex align-items-center justify-content-between sticky-top">
          <div class="d-flex align-items-center gap-2">
            <button
              type="button"
              class="btn btn-light btn-sm border d-lg-none"
              (click)="sidebarOpen.set(true)"
              aria-label="Toggle navigation">
              <i class="bi bi-list fs-5"></i>
            </button>
            <div class="d-none d-sm-flex align-items-center gap-2 text-muted small">
              <i class="bi bi-calendar3 text-primary"></i>
              <span>{{ today | date: 'EEEE, MMM d, y' }}</span>
            </div>
          </div>

          <div class="d-flex align-items-center gap-2">
            <a routerLink="/patients/register" class="btn btn-sm btn-outline-primary d-none d-md-inline-flex align-items-center gap-1">
              <i class="bi bi-person-plus"></i> New Patient
            </a>
            <a routerLink="/appointments/book" class="btn btn-sm btn-teal d-none d-md-inline-flex align-items-center gap-1">
              <i class="bi bi-calendar-plus"></i> Book Slot
            </a>
            <div class="d-flex align-items-center gap-2 ps-2 border-start">
              <div class="rounded-circle bg-primary-subtle text-primary fw-bold d-flex align-items-center justify-content-center" style="width: 34px; height: 34px; font-size: 0.85rem;">
                OPD
              </div>
              <div class="d-none d-sm-block lh-1">
                <div class="small fw-semibold text-dark">OPD Desk</div>
                <small class="text-muted" style="font-size: 0.72rem;">Clinical Staff</small>
              </div>
            </div>
          </div>
        </header>

        <!-- Page Content -->
        <main class="p-3 p-lg-4 flex-grow-1">
          <router-outlet />
        </main>
      </div>
    </div>

    <app-toast-container />
  `,
  styles: [`
    .opd-sidebar {
      width: 260px;
      min-width: 260px;
      background: linear-gradient(180deg, #0b3b75 0%, #0b5269 100%);
      color: #ffffff;
      z-index: 1045;
      transition: transform 0.22s ease;
    }

    .brand-icon {
      width: 38px;
      height: 38px;
      background: rgba(255, 255, 255, 0.16);
      color: #ffffff;
    }

    .opd-sidebar .nav-link {
      color: rgba(255, 255, 255, 0.82);
      font-size: 0.9rem;
      font-weight: 500;
      transition: background-color 0.15s ease, color 0.15s ease;
    }

    .opd-sidebar .nav-link:hover {
      background-color: rgba(255, 255, 255, 0.12);
      color: #ffffff;
    }

    .opd-sidebar .nav-link.active {
      background-color: #14b8a6;
      color: #ffffff;
      box-shadow: 0 4px 12px rgba(20, 184, 166, 0.35);
    }

    .opd-topbar {
      min-height: 58px;
      z-index: 1020;
    }

    .sidebar-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.45);
      z-index: 1040;
    }

    @media (max-width: 991.98px) {
      .opd-sidebar {
        position: fixed;
        top: 0;
        bottom: 0;
        left: 0;
        transform: translateX(-100%);
      }

      .opd-sidebar.sidebar-open {
        transform: translateX(0);
      }
    }
  `]
})
export class AppComponent {
  readonly today = new Date();
  readonly sidebarOpen = signal(false);

  readonly navItems: NavItem[] = [
    { label: 'Dashboard', route: '/dashboard', icon: 'bi-speedometer2', exact: true },
    { label: 'Patient Registration', route: '/patients/register', icon: 'bi-person-plus' },
    { label: 'Patient List', route: '/patients', icon: 'bi-people', exact: true },
    { label: 'Appointment Booking', route: '/appointments/book', icon: 'bi-calendar-plus' },
    { label: 'Appointment List', route: '/appointments', icon: 'bi-calendar2-week', exact: true },
    { label: 'Doctor Consultation', route: '/consultations/new', icon: 'bi-clipboard2-pulse' },
    { label: 'Consultation History', route: '/consultations/history', icon: 'bi-journal-medical' }
  ];
}
