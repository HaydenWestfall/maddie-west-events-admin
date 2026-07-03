import { Component, input, computed } from '@angular/core';
import { RentalRequestStatus } from '../../core/models';

const LABELS: Record<RentalRequestStatus, string> = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
};

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `<span class="badge" [attr.data-status]="status()">{{ displayLabel() }}</span>`,
  styles: [
    `
      .badge {
        display: inline-block;
        font-size: 0.6rem;
        font-weight: 500;
        letter-spacing: 3px;
        text-transform: uppercase;
        padding: 4px 10px;

        &[data-status='PENDING'] {
          background: #fdf3dc;
          color: #b8860b;
        }
        &[data-status='APPROVED'] {
          background: #e8f5e9;
          color: #2e7d32;
        }
        &[data-status='REJECTED'] {
          background: #ffebee;
          color: #b71c1c;
        }
        &[data-status='CANCELLED'] {
          background: #f5f5f5;
          color: #757575;
        }
      }
    `,
  ],
})
export class StatusBadgeComponent {
  status = input.required<RentalRequestStatus>();
  label = input<string | undefined>(undefined);

  displayLabel = computed(() => this.label() ?? LABELS[this.status()] ?? this.status());
}
