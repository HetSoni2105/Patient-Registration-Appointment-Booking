import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-stack position-fixed top-0 end-0 p-3" style="z-index: 1090; max-width: 420px; width: 100%;">
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="alert d-flex align-items-start gap-2 shadow-sm border-0 mb-2"
          [ngClass]="{
            'alert-success': toast.type === 'success',
            'alert-danger': toast.type === 'danger',
            'alert-info': toast.type === 'info'
          }"
          role="alert">
          <i
            class="bi mt-1"
            [ngClass]="{
              'bi-check-circle-fill': toast.type === 'success',
              'bi-exclamation-triangle-fill': toast.type === 'danger',
              'bi-info-circle-fill': toast.type === 'info'
            }"></i>
          <div class="flex-grow-1 small fw-medium">{{ toast.text }}</div>
          <button
            type="button"
            class="btn-close btn-sm"
            aria-label="Close"
            (click)="toastService.dismiss(toast.id)"></button>
        </div>
      }
    </div>
  `
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}
