import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  id: number;
  type: 'success' | 'danger' | 'info';
  text: string;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private nextId = 1;
  readonly toasts = signal<ToastMessage[]>([]);

  showSuccess(text: string): void {
    this.addToast('success', text);
  }

  showError(text: string): void {
    this.addToast('danger', text);
  }

  showInfo(text: string): void {
    this.addToast('info', text);
  }

  dismiss(id: number): void {
    this.toasts.update((items) => items.filter((t) => t.id !== id));
  }

  private addToast(type: ToastMessage['type'], text: string): void {
    const id = this.nextId++;
    this.toasts.update((items) => [...items, { id, type, text }]);
    setTimeout(() => this.dismiss(id), 4500);
  }
}
