import { Component, inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  dangerous?: boolean;
  reasonField?: { label: string; placeholder: string };
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [MatDialogModule, FormsModule],
  template: `
    <div class="dialog">
      <div class="dialog-header">
        <h2>{{ data.title }}</h2>
      </div>
      <div class="dialog-body">
        <p>{{ data.message }}</p>
        @if (data.reasonField) {
          <div class="field-wrapper" style="margin-top: 20px;">
            <label>{{ data.reasonField.label }}</label>
            <textarea [(ngModel)]="reason" [placeholder]="data.reasonField.placeholder" rows="3"></textarea>
          </div>
        }
      </div>
      <div class="dialog-actions">
        <button class="btn-outline btn-sm" (click)="cancel()">
          {{ data.cancelLabel ?? 'Cancel' }}
        </button>
        <button class="btn-sm" [class]="data.dangerous ? 'btn-danger' : 'btn-primary'" (click)="confirm()">
          {{ data.confirmLabel ?? 'Confirm' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    @use '../../../styles/variables' as v;

    .dialog {
      min-width: 420px;
      max-width: 480px;
      background: v.$surface;
    }

    .dialog-header {
      padding: 24px 28px 0;
      h2 { font-size: 1.0625rem; font-weight: 600; letter-spacing: -0.01em; }
    }

    .dialog-body {
      padding: 12px 28px 22px;
      p { font-size: 0.875rem; color: v.$text-secondary; line-height: 1.6; }
    }

    .dialog-actions {
      padding: 16px 28px;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      border-top: 1px solid v.$border;
      background: v.$surface-subtle;
      border-bottom-left-radius: v.$radius-lg;
      border-bottom-right-radius: v.$radius-lg;
    }
  `]
})
export class ConfirmDialogComponent {
  dialogRef = inject(MatDialogRef<ConfirmDialogComponent>);
  data: ConfirmDialogData = inject(MAT_DIALOG_DATA);
  reason = '';

  cancel(): void { this.dialogRef.close(null); }
  confirm(): void { this.dialogRef.close({ confirmed: true, reason: this.reason }); }
}
