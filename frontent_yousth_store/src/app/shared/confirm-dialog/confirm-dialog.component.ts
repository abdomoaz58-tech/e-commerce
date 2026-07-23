import { Component, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfirmDialogService } from '../../core/services/confirm-dialog.service';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (dialogService.isOpen()) {
      <div class="overlay" (click)="onOverlayClick($event)">
        <div class="dialog-box" role="dialog" aria-modal="true">
          <div class="dialog-header">
            <h3>{{ dialogService.options()?.title }}</h3>
          </div>
          <div class="dialog-body">
            <p>{{ dialogService.options()?.message }}</p>
          </div>
          <div class="dialog-footer">
            <button class="btn btn-cancel" (click)="dialogService.close(false)">
              {{ dialogService.options()?.cancelText }}
            </button>
            <button class="btn btn-confirm" (click)="dialogService.close(true)">
              {{ dialogService.options()?.confirmText }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styleUrl: './confirm-dialog.component.css',
})
export class ConfirmDialogComponent {
  dialogService = inject(ConfirmDialogService);

  onOverlayClick(event: MouseEvent) {
    if ((event.target as HTMLElement).classList.contains('overlay')) {
      this.dialogService.close(false);
    }
  }

 @HostListener('document:keydown.escape')
  onEscapeKey() {
    if (this.dialogService.isOpen()) {
      this.dialogService.close(false);
    }
  }
}
