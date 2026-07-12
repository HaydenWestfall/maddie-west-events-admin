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
  templateUrl: './rental-detail.component.html',
  styleUrl: './rental-detail.component.scss'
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

  cancellationReason(): string | undefined {
    return this.rental()?.statusHistory?.find((e) => e.status === 'CANCELLED')?.reason ?? undefined;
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

  markPaid(): void {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: 'Mark as Paid',
          message: 'Confirm that the customer has completed their Venmo payment for this booking?',
          confirmLabel: 'Mark as Paid',
          cancelLabel: 'Go Back',
        } as ConfirmDialogData,
      })
      .afterClosed()
      .subscribe((result) => {
        if (!result?.confirmed) return;
        this.rentalService.markPaid(this.rental()!._id).subscribe({
          next: (updated) => { this.rental.set(updated); this.snackBar.open('Booking marked as paid', '', { duration: 3000 }); },
          error: () => this.snackBar.open('Failed to mark booking as paid', '', { duration: 3000 }),
        });
      });
  }

  cancel(): void {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: 'Cancel Rental',
          message: `Cancel ${this.rental()!.requester.name}'s rental? The reserved items will be freed and a notification email will be sent to the customer.`,
          confirmLabel: 'Cancel Rental',
          cancelLabel: 'Go Back',
          dangerous: true,
          reasonField: { label: 'Reason (optional)', placeholder: 'Add a note for the customer...' },
        } as ConfirmDialogData,
      })
      .afterClosed()
      .subscribe((result) => {
        if (!result?.confirmed) return;
        this.rentalService.cancel(this.rental()!._id, result.reason ?? '').subscribe({
          next: (updated) => { this.rental.set(updated); this.snackBar.open('Rental cancelled', '', { duration: 3000 }); },
          error: () => this.snackBar.open('Failed to cancel rental', '', { duration: 3000 }),
        });
      });
  }
}
