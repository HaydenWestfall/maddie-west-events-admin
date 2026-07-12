import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { toObservable, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, ActivatedRoute } from '@angular/router';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { HeaderComponent } from '../../layout/header/header.component';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { RentalService, RentalQuery, RentalSortKey } from '../../core/services/rental.service';
import { RentalRequest, RentalRequestStatus } from '../../core/models';

type SortKey = RentalSortKey;
type SortDir = 'asc' | 'desc';

const STATUS_OPTIONS: { label: string; value: RentalRequestStatus }[] = [
  { label: 'Pending', value: 'PENDING' },
  { label: 'Approved', value: 'APPROVED' },
  { label: 'Rejected', value: 'REJECTED' },
  { label: 'Paid', value: 'PAID' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

const PAGE_SIZES = [10, 25, 50, 100];

@Component({
  selector: 'app-inquiries',
  standalone: true,
  imports: [HeaderComponent, StatusBadgeComponent, FormsModule, DatePipe, CurrencyPipe],
  templateUrl: './inquiries.component.html',
  styleUrl: './inquiries.component.scss'
})
export class InquiriesComponent implements OnInit {
  router = inject(Router);
  private route = inject(ActivatedRoute);
  private rentalService = inject(RentalService);

  statusOptions = STATUS_OPTIONS;
  pageSizes = PAGE_SIZES;

  columns: { key: SortKey; label: string; sortable: boolean; num?: boolean }[] = [
    { key: 'customer', label: 'Customer', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'eventDate', label: 'Event Date', sortable: true },
    { key: 'items', label: 'Items', sortable: true, num: true },
    { key: 'total', label: 'Total', sortable: true, num: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'submitted', label: 'Submitted', sortable: true },
  ];

  loading = signal(true);
  rows = signal<RentalRequest[]>([]);
  total = signal(0);
  totalPages = signal(1);

  // Search + filters
  search = signal('');
  showFilters = signal(false);
  fCustomer = signal('');
  fEmail = signal('');
  fStatus = signal<RentalRequestStatus | ''>('');
  fDateFrom = signal('');
  fDateTo = signal('');

  // Sort + pagination (newest submissions first by default)
  sortColumn = signal<SortKey>('submitted');
  sortDir = signal<SortDir>('desc');
  page = signal(0);
  pageSize = signal(25);

  activeFilterCount = computed(() =>
    [this.fCustomer(), this.fEmail(), this.fStatus(), this.fDateFrom(), this.fDateTo()]
      .filter((v) => !!v).length
  );

  hasQuery = computed(() => !!this.search() || this.activeFilterCount() > 0);

  rangeStart = computed(() => (this.total() === 0 ? 0 : this.page() * this.pageSize() + 1));
  rangeEnd = computed(() => Math.min(this.total(), (this.page() + 1) * this.pageSize()));

  // Every filter/sort/pagination change rebuilds this query; the server does the work.
  private query = computed<RentalQuery>(() => ({
    page: this.page() + 1,
    limit: this.pageSize(),
    status: this.fStatus() || undefined,
    search: this.search().trim() || undefined,
    customer: this.fCustomer().trim() || undefined,
    email: this.fEmail().trim() || undefined,
    dateFrom: this.fDateFrom() || undefined,
    dateTo: this.fDateTo() || undefined,
    sort: this.sortColumn(),
    dir: this.sortDir(),
  }));

  constructor() {
    toObservable(this.query)
      .pipe(
        debounceTime(250),
        distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
        tap(() => this.loading.set(true)),
        switchMap((q) =>
          this.rentalService.search(q).pipe(
            catchError(() =>
              of({ data: [], pagination: { current: 1, pages: 1, limit: this.pageSize(), total: 0 } })
            )
          )
        ),
        takeUntilDestroyed()
      )
      .subscribe((res) => {
        this.rows.set(res.data);
        this.total.set(res.pagination.total);
        this.totalPages.set(Math.max(1, res.pagination.pages));
        this.loading.set(false);
      });
  }

  ngOnInit(): void {
    // Preserve deep-links from the dashboard (e.g. ?status=PENDING)
    const statusParam = this.route.snapshot.queryParamMap.get('status') as RentalRequestStatus | null;
    if (statusParam) {
      this.fStatus.set(statusParam);
      this.showFilters.set(true);
    }
  }

  sortBy(key: SortKey): void {
    if (this.sortColumn() === key) {
      this.sortDir.set(this.sortDir() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortColumn.set(key);
      this.sortDir.set('asc');
    }
    this.page.set(0);
  }

  setPageSize(size: number): void {
    this.pageSize.set(Number(size));
    this.page.set(0);
  }

  clearAll(): void {
    this.search.set('');
    this.fCustomer.set('');
    this.fEmail.set('');
    this.fStatus.set('');
    this.fDateFrom.set('');
    this.fDateTo.set('');
    this.page.set(0);
  }
}
