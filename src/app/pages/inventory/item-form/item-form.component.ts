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
  templateUrl: './item-form.component.html',
  styleUrl: './item-form.component.scss'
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
  images = signal<string[]>([]);
  uploading = signal(false);
  dragging = signal(false);

  form = this.fb.group({
    name: ['', Validators.required],
    category: [''],
    price: [null as number | null, [Validators.required, Validators.min(0)]],
    totalQuantity: [1, [Validators.required, Validators.min(1)]],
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
          description: item.description ?? '',
        });
        this.images.set(item.images ?? []);
      });
    }
  }

  showError(field: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.invalid && ctrl?.touched);
  }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.uploadFiles(Array.from(input.files));
    }
    input.value = ''; // allow re-selecting the same file
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    const files = Array.from(event.dataTransfer?.files ?? []).filter((f) =>
      f.type.startsWith('image/')
    );
    if (files.length) this.uploadFiles(files);
  }

  removeImage(index: number): void {
    this.images.update((imgs) => imgs.filter((_, i) => i !== index));
  }

  setPrimaryImage(index: number): void {
    this.images.update((imgs) => {
      if (index <= 0 || index >= imgs.length) return imgs;
      const next = [...imgs];
      const [img] = next.splice(index, 1);
      next.unshift(img);
      return next;
    });
  }

  private uploadFiles(files: File[]): void {
    this.uploading.set(true);
    let remaining = files.length;
    const done = () => {
      remaining -= 1;
      if (remaining === 0) this.uploading.set(false);
    };
    for (const file of files) {
      this.itemService.uploadImage(file).subscribe({
        next: (url) => {
          this.images.update((imgs) => [...imgs, url]);
          done();
        },
        error: (err) => {
          const message = err?.error?.message ?? 'Failed to upload image';
          this.snackBar.open(message, '', { duration: 3000 });
          done();
        },
      });
    }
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
      images: this.images(),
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
