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
  template: `<span class="badge" [attr.data-status]="status()"><span class="dot"></span>{{ displayLabel() }}</span>`,
  styles: [
    `
      .badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 0.75rem;
        font-weight: 500;
        letter-spacing: 0;
        text-transform: none;
        padding: 3px 10px 3px 8px;
        border-radius: 999px;
        border: 1px solid transparent;
        white-space: nowrap;
      }

      .dot {
        width: 6px;
        height: 6px;
        border-radius: 999px;
        background: currentColor;
        flex-shrink: 0;
      }

      .badge[data-status='PENDING'] {
        background: #fdf6e3;
        color: #b7791f;
        border-color: #f2e2b8;
      }
      .badge[data-status='APPROVED'] {
        background: #e9f6ef;
        color: #2f855a;
        border-color: #c3e6d3;
      }
      .badge[data-status='REJECTED'] {
        background: #fdecec;
        color: #c53030;
        border-color: #f4c9c9;
      }
      .badge[data-status='CANCELLED'] {
        background: #f2f2f4;
        color: #6b6b74;
        border-color: #e0e0e4;
      }
    `,
  ],
})
export class StatusBadgeComponent {
  status = input.required<RentalRequestStatus>();
  label = input<string | undefined>(undefined);

  displayLabel = computed(() => this.label() ?? LABELS[this.status()] ?? this.status());
}
