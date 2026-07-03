import { Component, inject, signal, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { HeaderComponent } from '../../../layout/header/header.component';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/confirm-dialog/confirm-dialog.component';
import { ItemService } from '../../../core/services/item.service';
import { Item } from '../../../core/models';

@Component({
  selector: 'app-item-list',
  standalone: true,
  imports: [HeaderComponent, FormsModule, CurrencyPipe],
  template: `
    <app-header title="Inventory" subtitle="Rental items">
      <button class="btn-primary btn-sm" (click)="router.navigate(['/inventory/new'])">
        <span class="material-symbols-outlined" style="font-size: 16px;">add</span>
        Add Item
      </button>
    </app-header>

    <div class="page-container">
      <div class="filters-row">
        <input class="search-input" type="text" placeholder="Search items..." [(ngModel)]="searchTerm" (ngModelChange)="applyFilters()" style="max-width: 280px;" />

        <select class="filter-select" [(ngModel)]="selectedCategory" (ngModelChange)="applyFilters()">
          <option value="">All Categories</option>
          @for (cat of categories(); track cat) {
            <option [value]="cat">{{ cat }}</option>
          }
        </select>

        <div class="toggle-group">
          <button class="toggle-btn" [class.active]="!showInactive()" (click)="setView(false)">Active</button>
          <button class="toggle-btn" [class.active]="showInactive()" (click)="setView(true)">Inactive</button>
        </div>
      </div>

      @if (loading()) {
        <div class="item-grid">
          @for (i of [1,2,3,4,5,6,7,8]; track i) {
            <div class="item-card skeleton"></div>
          }
        </div>
      } @else if (filteredItems().length === 0) {
        <div class="empty-state">
          <span class="material-symbols-outlined empty-icon">inventory_2</span>
          <p>No items found.</p>
          @if (!showInactive()) {
            <button class="btn-outline btn-sm" (click)="router.navigate(['/inventory/new'])">Add your first item</button>
          }
        </div>
      } @else {
        <div class="item-grid">
          @for (item of filteredItems(); track item._id) {
            <div class="item-card" [class.inactive]="!item.active">
              @if (item.images?.[0]) {
                <div class="item-image" [style.backgroundImage]="'url(' + item.images[0] + ')'"></div>
              } @else {
                <div class="item-image placeholder">
                  <span class="material-symbols-outlined">image</span>
                </div>
              }
              <div class="item-body">
                @if (item.category) {
                  <div class="item-category">{{ item.category }}</div>
                }
                <div class="item-name">{{ item.name }}</div>
                <div class="item-meta">
                  <span class="item-price">{{ item.price | currency }}</span>
                  <span class="item-qty">Qty: {{ item.totalQuantity }}</span>
                </div>
              </div>
              <div class="item-actions">
                <button class="action-btn" (click)="router.navigate(['/inventory', item._id, 'edit'])" title="Edit">
                  <span class="material-symbols-outlined">edit</span>
                </button>
                <button class="action-btn" [class.danger]="item.active" (click)="toggleActive(item)" [title]="item.active ? 'Deactivate' : 'Restore'">
                  <span class="material-symbols-outlined">{{ item.active ? 'archive' : 'unarchive' }}</span>
                </button>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    @use '../../../../styles/variables' as v;

    .filters-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 24px;
      flex-wrap: wrap;
    }

    .filter-select {
      font-family: v.$font-ui;
      font-size: 0.875rem;
      letter-spacing: 0;
      color: v.$text-primary;
      background: v.$surface;
      border: 1px solid v.$border-strong;
      border-radius: v.$radius-md;
      padding: 0.55rem 0.85rem;
      outline: none;
      cursor: pointer;
      transition: v.$transition-base;

      &:hover { border-color: v.$text-muted; }
      &:focus { border-color: v.$action-primary; box-shadow: 0 0 0 3px v.$focus-ring; }
    }

    .toggle-group {
      display: flex;
      border: 1px solid v.$border-strong;
      border-radius: v.$radius-md;
      padding: 2px;
      background: v.$surface;
      gap: 2px;
    }

    .toggle-btn {
      background: none;
      border: none;
      border-radius: v.$radius-sm;
      padding: 0.4rem 0.85rem;
      font-family: v.$font-ui;
      font-size: 0.8125rem;
      font-weight: 500;
      letter-spacing: 0;
      text-transform: none;
      color: v.$text-secondary;
      cursor: pointer;
      transition: v.$transition-base;

      &.active { background: v.$action-primary; color: #fff; }
      &:not(.active):hover { color: v.$text-primary; background: v.$surface-subtle; }
    }

    .item-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 16px;
    }

    .item-card {
      background: v.$surface;
      border: 1px solid v.$border;
      border-radius: v.$radius-lg;
      box-shadow: v.$shadow-sm;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      transition: v.$transition-base;
      position: relative;

      &:hover { box-shadow: v.$shadow-md; border-color: v.$border-strong; }
      &:hover .item-actions { opacity: 1; }

      &.inactive {
        opacity: 0.6;
        .item-image { filter: grayscale(1); }
      }
    }

    .item-image {
      height: 160px;
      background-size: cover;
      background-position: center;
      background-color: v.$surface-subtle;

      &.placeholder {
        display: flex;
        align-items: center;
        justify-content: center;
        color: v.$text-muted;

        .material-symbols-outlined { font-size: 36px; opacity: 0.4; }
      }
    }

    .item-body { padding: 14px 16px 14px; flex: 1; }

    .item-category {
      font-size: 0.6875rem;
      font-weight: 600;
      letter-spacing: 0.03em;
      text-transform: uppercase;
      color: v.$text-secondary;
      margin-bottom: 6px;
    }

    .item-name {
      font-family: v.$font-ui;
      font-size: 0.9375rem;
      font-weight: 600;
      letter-spacing: -0.01em;
      color: v.$text-primary;
      line-height: 1.35;
      margin-bottom: 10px;
    }

    .item-meta { display: flex; justify-content: space-between; align-items: baseline; }
    .item-price { font-size: 0.9375rem; font-weight: 600; color: v.$text-primary; }
    .item-qty { font-size: 0.75rem; color: v.$text-secondary; letter-spacing: 0; }

    .item-actions {
      position: absolute;
      top: 8px;
      right: 8px;
      display: flex;
      gap: 4px;
      opacity: 0;
      transition: v.$transition-base;
    }

    .action-btn {
      background: rgba(255,255,255,0.92);
      backdrop-filter: blur(4px);
      border: 1px solid v.$border-strong;
      border-radius: v.$radius-sm;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: v.$transition-base;

      .material-symbols-outlined { font-size: 17px; color: v.$text-secondary; }

      &:hover { border-color: v.$text-primary; .material-symbols-outlined { color: v.$text-primary; } }
      &.danger:hover { border-color: v.$action-danger; .material-symbols-outlined { color: v.$action-danger; } }
    }

    .skeleton {
      height: 240px;
      border-radius: v.$radius-lg;
      background: linear-gradient(90deg, v.$border 25%, #f2f2f4 50%, v.$border 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s infinite;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 80px 24px;
      gap: 16px;
      color: v.$text-muted;
    }

    .empty-icon { font-size: 48px; opacity: 0.3; }

    @keyframes shimmer { to { background-position: -200% 0; } }
  `]
})
export class ItemListComponent implements OnInit {
  router = inject(Router);
  private itemService = inject(ItemService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  private allItemsRaw = signal<Item[]>([]);
  allItems = signal<Item[]>([]);
  filteredItems = signal<Item[]>([]);
  categories = signal<string[]>([]);
  loading = signal(true);
  showInactive = signal(false);
  searchTerm = '';
  selectedCategory = '';

  ngOnInit(): void {
    this.loadAll();
  }

  setView(inactive: boolean): void {
    this.showInactive.set(inactive);
    this.refreshView();
  }

  applyFilters(): void {
    let items = this.allItems();
    if (this.searchTerm) items = items.filter((i) => i.name.toLowerCase().includes(this.searchTerm.toLowerCase()));
    if (this.selectedCategory) items = items.filter((i) => i.category === this.selectedCategory);
    this.filteredItems.set(items);
  }

  toggleActive(item: Item): void {
    const action = item.active ? 'Deactivate' : 'Restore';
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: `${action} Item`,
          message: `${action} "${item.name}"?`,
          confirmLabel: action,
          dangerous: item.active,
        } as ConfirmDialogData,
      })
      .afterClosed()
      .subscribe((result) => {
        if (!result?.confirmed) return;
        const cb = {
          next: () => { this.snackBar.open(`Item ${action.toLowerCase()}d`, '', { duration: 2500 }); this.loadAll(); },
          error: () => this.snackBar.open('Failed to update item', '', { duration: 2500 }),
        };
        if (item.active) {
          this.itemService.softDelete(item._id).subscribe(cb);
        } else {
          this.itemService.restore(item._id, item).subscribe(cb);
        }
      });
  }

  private loadAll(): void {
    this.loading.set(true);
    this.itemService.getAll().subscribe((items) => {
      this.allItemsRaw.set(items);
      const cats = [...new Set(items.map((i) => i.category).filter((c): c is string => !!c))].sort();
      this.categories.set(cats);
      this.loading.set(false);
      this.refreshView();
    });
  }

  private refreshView(): void {
    const show = this.showInactive();
    const visible = this.allItemsRaw().filter((i) => show ? !i.active : i.active);
    this.allItems.set(visible);
    this.filteredItems.set(visible);
    this.applyFilters();
  }
}
