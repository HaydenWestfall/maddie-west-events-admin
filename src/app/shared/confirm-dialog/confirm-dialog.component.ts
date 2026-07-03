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
      min-width: 400px;
      background: v.$surface;
    }

    .dialog-header {
      padding: 28px 32px 0;
      h2 { font-size: 1.1rem; font-style: italic; }
    }

    .dialog-body {
      padding: 16px 32px 24px;
      p { font-size: 0.82rem; color: v.$text-secondary; line-height: 1.6; }
    }

    .dialog-actions {
      padding: 16px 32px 28px;
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      border-top: 1px solid v.$border;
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
