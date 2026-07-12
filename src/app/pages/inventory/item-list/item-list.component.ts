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
  templateUrl: './item-list.component.html',
  styleUrl: './item-list.component.scss'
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
