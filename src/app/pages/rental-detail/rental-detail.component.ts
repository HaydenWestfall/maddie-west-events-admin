import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { HeaderComponent } from '../../layout/header/header.component';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../shared/confirm-dialog/confirm-dialog.component';
import { RentalService } from '../../core/services/rental.service';
import { RentalRequest, RentalLineItem } from '../../core/models';

@Component({
  selector: 'app-rental-detail',
  standalone: true,
  imports: [HeaderComponent, StatusBadgeComponent, DatePipe, CurrencyPipe],
  template: `
    @if (loading()) {
      <app-header title="Loading..." />
      <div class="page-container"><div class="skeleton-block"></div></div>
    } @else if (!rental()) {
      <app-header title="Not Found" />
      <div class="page-container">
        <p class="text-secondary">This inquiry could not be found.</p>
      </div>
    } @else {
      <app-header [title]="rental()!.requester.name" subtitle="Inquiry Detail">
        <app-status-badge [status]="rental()!.status" />
      </app-header>

      <div class="page-container">
        <div class="detail-grid">
          <!-- Left: Customer + Event -->
          <div>
            <div class="card info-card">
              <h3>Customer</h3>
              <div class="info-rows">
                <div class="info-row">
                  <span class="info-label">Name</span>
                  <span class="info-value">{{ rental()!.requester.name }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Email</span>
                  <span class="info-value">{{ rental()!.requester.email }}</span>
                </div>
                @if (rental()!.requester.phone) {
                  <div class="info-row">
                    <span class="info-label">Phone</span>
                    <span class="info-value">{{ rental()!.requester.phone }}</span>
                  </div>
                }
                @if (rental()!.requester.notes) {
                  <div class="info-row">
                    <span class="info-label">Notes</span>
                    <span class="info-value">{{ rental()!.requester.notes }}</span>
                  </div>
                }
              </div>
            </div>

            <div class="card info-card" style="margin-top: 16px;">
              <h3>Event</h3>
              <div class="info-rows">
                <div class="info-row">
                  <span class="info-label">Rental Start</span>
                  <span class="info-value">{{ rental()!.dateRange.startDate | date:'EEEE, MMMM d, y' }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Rental End</span>
                  <span class="info-value">{{ rental()!.dateRange.endDate | date:'EEEE, MMMM d, y' }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Submitted</span>
                  <span class="info-value">{{ rental()!.createdAt | date:'MMM d, y' }}</span>
                </div>
                @if (lastStatusAt()) {
                  <div class="info-row">
                    <span class="info-label">Last Updated</span>
                    <span class="info-value">{{ lastStatusAt() | date:'MMM d, y' }}</span>
                  </div>
                }
              </div>
            </div>

            @if (rejectionReason()) {
              <div class="card denial-card" style="margin-top: 16px;">
                <h3>Rejection Reason</h3>
                <p class="denial-text">{{ rejectionReason() }}</p>
              </div>
            }
          </div>

          <!-- Right: Items + Total + Actions -->
          <div>
            <div class="card">
              <h3 style="margin-bottom: 16px;">Rental Items</h3>
              <table class="items-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Unit Price</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  @for (line of rental()!.items; track $index) {
                    <tr>
                      <td>{{ line.itemName }}</td>
                      <td class="td-secondary">{{ line.quantity }}</td>
                      <td class="td-secondary">{{ line.pricePerItem | currency }}</td>
                      <td>{{ line.subtotal | currency }}</td>
                    </tr>
                  }
                </tbody>
                <tfoot>
                  <tr class="total-row">
                    <td colspan="3" class="total-label">Total</td>
                    <td class="total-value">{{ rental()!.totalPrice | currency }}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div class="action-bar card" style="margin-top: 16px;">
              @switch (rental()!.status) {
                @case ('PENDING') {
                  <p class="action-hint">Review this inquiry and respond to the customer.</p>
                  <div class="action-buttons">
                    <button class="btn-danger" (click)="reject()">Reject Inquiry</button>
                    <button class="btn-primary" (click)="approve()">Approve Inquiry</button>
                  </div>
                }
                @case ('APPROVED') {
                  <p class="action-hint">
                    This inquiry has been approved. Cancel if the booking falls through.
                  </p>
                  <div class="action-buttons">
                    <button class="btn-danger" (click)="cancel()">Cancel Booking</button>
                  </div>
                }
                @case ('REJECTED') {
                  <div class="status-confirmation rejected">
                    <span class="material-symbols-outlined">cancel</span>
                    This inquiry was rejected.
                  </div>
                }
                @case ('CANCELLED') {
                  <div class="status-confirmation cancelled">
                    <span class="material-symbols-outlined">block</span>
                    This booking was cancelled.
                  </div>
                }
              }
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    @use '../../../styles/variables' as v;

    .detail-grid {
      display: grid;
      grid-template-columns: 340px 1fr;
      gap: 16px;
      align-items: start;
    }

    .info-card h3 { margin-bottom: 16px; }
    .info-rows { display: flex; flex-direction: column; }

    .info-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      padding: 10px 0;
      border-bottom: 1px solid v.$border;
      &:last-child { border-bottom: none; }
    }

    .info-label {
      font-size: 0.8125rem;
      color: v.$text-secondary;
      letter-spacing: 0;
      text-transform: none;
    }

    .info-value { font-size: 0.875rem; color: v.$text-primary; font-weight: 500; text-align: right; }

    .denial-card { background: rgba(197,48,48,0.03); border-color: rgba(197,48,48,0.2); }
    .denial-text { font-size: 0.875rem; color: v.$text-secondary; margin-top: 8px; line-height: 1.6; }

    .items-table {
      width: 100%;
      border-collapse: collapse;

      th {
        font-size: 0.75rem;
        font-weight: 500;
        letter-spacing: 0;
        text-transform: none;
        color: v.$text-secondary;
        text-align: left;
        padding: 0 0 12px;
        border-bottom: 1px solid v.$border;
      }

      td { font-size: 0.875rem; padding: 12px 0; border-bottom: 1px solid v.$border; }
      tr:last-child td { border-bottom: none; }
    }

    .td-secondary { color: v.$text-secondary; }

    .total-row { border-top: 1.5px solid v.$border-strong !important; }
    .total-label {
      font-size: 0.8125rem;
      font-weight: 500;
      letter-spacing: 0;
      text-transform: none;
      color: v.$text-secondary;
      padding-top: 14px !important;
    }
    .total-value {
      font-family: v.$font-ui;
      font-size: 1.15rem;
      font-weight: 600;
      letter-spacing: -0.01em;
      font-variant-numeric: tabular-nums;
      padding-top: 14px !important;
    }

    .action-bar {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .action-hint {
      font-size: 0.875rem;
      color: v.$text-secondary;
      line-height: 1.6;
    }

    .action-buttons {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
    }

    .status-confirmation {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 0.875rem;
      font-weight: 500;
      letter-spacing: 0;

      .material-symbols-outlined { font-size: 20px; }

      &.rejected { color: v.$action-danger; }
      &.cancelled { color: v.$text-secondary; }
    }

    .skeleton-block {
      height: 400px;
      background: v.$surface;
      border: 1px solid v.$border;
      border-radius: v.$radius-lg;
    }
  `]
})
export class RentalDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  router = inject(Router);
  private rentalService = inject(RentalService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  rental = signal<RentalRequest | null>(null);
  loading = signal(true);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.rentalService.getById(id).subscribe({
      next: (rental) => { this.rental.set(rental); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  rejectionReason(): string | undefined {
    return this.rental()?.statusHistory?.find((e) => e.status === 'REJECTED')?.reason ?? undefined;
  }

  lastStatusAt(): string | undefined {
    const history = this.rental()?.statusHistory;
    return history?.length ? history[history.length - 1].timestamp : undefined;
  }

  approve(): void {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: 'Approve Inquiry',
          message: `Approve ${this.rental()!.requester.name}'s inquiry? An email will be sent with payment instructions.`,
          confirmLabel: 'Approve',
          cancelLabel: 'Cancel',
        } as ConfirmDialogData,
      })
      .afterClosed()
      .subscribe((result) => {
        if (!result?.confirmed) return;
        this.rentalService.approve(this.rental()!._id).subscribe({
          next: (updated) => { this.rental.set(updated); this.snackBar.open('Inquiry approved', '', { duration: 3000 }); },
          error: () => this.snackBar.open('Failed to approve inquiry', '', { duration: 3000 }),
        });
      });
  }

  reject(): void {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: 'Reject Inquiry',
          message: `Reject ${this.rental()!.requester.name}'s inquiry? A notification email will be sent.`,
          confirmLabel: 'Reject',
          cancelLabel: 'Cancel',
          dangerous: true,
          reasonField: { label: 'Reason (optional)', placeholder: 'Add a note for the customer...' },
        } as ConfirmDialogData,
      })
      .afterClosed()
      .subscribe((result) => {
        if (!result?.confirmed) return;
        this.rentalService.reject(this.rental()!._id, result.reason ?? '').subscribe({
          next: (updated) => { this.rental.set(updated); this.snackBar.open('Inquiry rejected', '', { duration: 3000 }); },
          error: () => this.snackBar.open('Failed to reject inquiry', '', { duration: 3000 }),
        });
      });
  }

  cancel(): void {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: 'Cancel Booking',
          message: 'Cancel this approved booking?',
          confirmLabel: 'Cancel Booking',
          cancelLabel: 'Go Back',
          dangerous: true,
        } as ConfirmDialogData,
      })
      .afterClosed()
      .subscribe((result) => {
        if (!result?.confirmed) return;
        this.rentalService.cancel(this.rental()!._id).subscribe({
          next: (updated) => { this.rental.set(updated); this.snackBar.open('Booking cancelled', '', { duration: 3000 }); },
          error: () => this.snackBar.open('Failed to cancel booking', '', { duration: 3000 }),
        });
      });
  }
}
