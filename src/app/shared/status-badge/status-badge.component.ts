import { Component, input, computed } from '@angular/core';
import { RentalRequestStatus } from '../../core/models';

const LABELS: Record<RentalRequestStatus, string> = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  PAID: 'Paid',
  CANCELLED: 'Cancelled',
};

@Component({
  selector: 'app-status-badge',
  standalone: true,
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.scss',
})
export class StatusBadgeComponent {
  status = input.required<RentalRequestStatus>();
  label = input<string | undefined>(undefined);

  displayLabel = computed(() => this.label() ?? LABELS[this.status()] ?? this.status());
}
