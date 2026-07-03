import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { map, startWith } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';
import { HeaderComponent } from '../../../layout/header/header.component';
import { ItemService } from '../../../core/services/item.service';

@Component({
  selector: 'app-item-form',
  standalone: true,
  imports: [HeaderComponent, ReactiveFormsModule, MatAutocompleteModule],
  template: `
    <app-header [title]="isEdit() ? 'Edit Item' : 'New Item'" [subtitle]="isEdit() ? 'Update item details' : 'Add to inventory'">
      <button class="btn-outline btn-sm" (click)="router.navigate(['/inventory'])">Cancel</button>
    </app-header>

    <div class="page-container">
      <div class="form-container">
        <form [formGroup]="form" (ngSubmit)="save()">
          <div class="form-grid">
            <div class="field-wrapper full-width">
              <label>Item Name *</label>
              <input formControlName="name" type="text" placeholder="e.g. Vintage Wooden Arch" [class.invalid]="showError('name')" />
              @if (showError('name')) { <span class="field-error">Name is required</span> }
            </div>

            <div class="field-wrapper">
              <label>Category</label>
              <input
                formControlName="category"
                type="text"
                placeholder="e.g. Arches & Backdrops"
                [matAutocomplete]="auto"
              />
              <mat-autocomplete #auto="matAutocomplete">
                @for (cat of filteredCategories(); track cat) {
                  <mat-option [value]="cat">{{ cat }}</mat-option>
                }
              </mat-autocomplete>
            </div>

            <div class="field-wrapper">
              <label>Price (USD) *</label>
              <input formControlName="price" type="number" min="0" step="0.01" placeholder="0.00" [class.invalid]="showError('price')" />
              @if (showError('price')) { <span class="field-error">A valid price is required</span> }
            </div>

            <div class="field-wrapper">
              <label>Total Quantity</label>
              <input formControlName="totalQuantity" type="number" min="1" placeholder="1" />
            </div>

            <div class="field-wrapper">
              <label>Image URL</label>
              <input formControlName="imageUrl" type="url" placeholder="https://..." />
            </div>

            <div class="field-wrapper full-width">
              <label>Description</label>
              <textarea formControlName="description" rows="4" placeholder="Describe this item..."></textarea>
            </div>
          </div>

          <div class="form-actions">
            @if (isEdit()) {
              <button type="button" class="btn-outline btn-sm" (click)="router.navigate(['/inventory'])">
                Discard Changes
              </button>
            }
            <button type="submit" class="btn-primary" [disabled]="saving()">
              {{ saving() ? 'Saving...' : (isEdit() ? 'Save Changes' : 'Create Item') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    @use '../../../../styles/variables' as v;

    .form-container { max-width: 680px; }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 28px 32px;
      margin-bottom: 40px;
    }

    .full-width { grid-column: 1 / -1; }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding-top: 24px;
      border-top: 1px solid v.$border;
    }

    ::ng-deep .mat-mdc-autocomplete-panel {
      border-radius: 0 !important;
      border: 1px solid v.$border !important;
      box-shadow: 0 4px 16px rgba(0,0,0,0.08) !important;
    }

    ::ng-deep .mat-mdc-option {
      font-family: v.$font-ui !important;
      font-size: 0.8rem !important;
    }
  `]
})
export class ItemFormComponent implements OnInit {
  router = inject(Router);
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);
  private itemService = inject(ItemService);
  private snackBar = inject(MatSnackBar);

  isEdit = signal(false);
  saving = signal(false);
  categories = signal<string[]>([]);

  form = this.fb.group({
    name: ['', Validators.required],
    category: [''],
    price: [null as number | null, [Validators.required, Validators.min(0)]],
    totalQuantity: [1, [Validators.required, Validators.min(1)]],
    imageUrl: [''],
    description: [''],
  });

  filteredCategories = toSignal(
    this.form.controls.category.valueChanges.pipe(
      startWith(''),
      map((val) => {
        const filter = val?.toLowerCase() ?? '';
        return this.categories().filter((c) => c.toLowerCase().includes(filter));
      })
    ),
    { initialValue: [] as string[] }
  );

  ngOnInit(): void {
    this.itemService.getCategories().subscribe((cats) => this.categories.set(cats));

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.itemService.getById(id).subscribe((item) => {
        this.form.patchValue({
          name: item.name,
          category: item.category ?? '',
          price: item.price as unknown as number,
          totalQuantity: item.totalQuantity,
          imageUrl: item.images?.[0] ?? '',
          description: item.description ?? '',
        });
      });
    }
  }

  showError(field: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.invalid && ctrl?.touched);
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    this.saving.set(true);
    const id = this.route.snapshot.paramMap.get('id');
    const raw = this.form.value;
    const payload = {
      name: raw.name ?? '',
      category: raw.category ?? '',
      price: raw.price ?? 0,
      totalQuantity: raw.totalQuantity ?? 1,
      images: raw.imageUrl ? [raw.imageUrl] : [],
      description: raw.description ?? '',
      active: true,
    };

    const request$ = id
      ? this.itemService.update(id, payload)
      : this.itemService.create(payload);

    request$.subscribe({
      next: () => {
        this.snackBar.open(`Item ${id ? 'updated' : 'created'} successfully`, '', { duration: 2500 });
        this.router.navigate(['/inventory']);
      },
      error: () => {
        this.snackBar.open('Failed to save item', '', { duration: 2500 });
        this.saving.set(false);
      },
    });
  }
}
