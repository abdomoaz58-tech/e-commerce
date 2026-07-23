import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { Product } from '../../core/models/product.model';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmDialogService } from '../../core/services/confirm-dialog.service';
@Component({
  selector: 'app-admin-products-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './products-list.component.html',
  styleUrl: './products-list.component.css',
})
export class ProductsListComponent implements OnInit {
  private productService = inject(ProductService);
  private fb = inject(FormBuilder);
  private toastService = inject(ToastService);
  private confirmDialogService = inject(ConfirmDialogService);
  products = signal<Product[]>([]);
  loading = signal<boolean>(false);
  showAddForm = signal<boolean>(false);
  selectedFile: File | null = null;
  isEditMode = signal<boolean>(false);
  editProductId = signal<string | null>(null);
  productForm = this.fb.group({
    ProductId: ['', Validators.required],
    name: ['', Validators.required],
    desc: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(1)]],
    inStock: [0, [Validators.required, Validators.min(0)]],
  });
  ngOnInit(): void {
    this.loadProducts();
  }
  loadProducts(): void {
    this.loading.set(true);
    console.log('🔄 Fetching products from backend...'); 
    this.productService.getProducts().subscribe({
      next: (response: any) => {
        console.log('📦 Products received from backend:', response); 
        const productsArray = Array.isArray(response) ? response : (response.data ?? response);
        this.products.set(productsArray);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('❌ Error loading products:', err);
        this.loading.set(false);
      },
    });
  }
  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
    }
  }
  openEditForm(product: Product) {
    this.isEditMode.set(true);
    this.editProductId.set(product._id);
    this.showAddForm.set(true); 
    this.productForm.patchValue({
      ProductId: product.ProductId,
      name: product.name,
      desc: product.desc,
      price: product.price,
      inStock: product.inStock,
    });
    this.selectedFile = null; 
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  onSubmit() {
    if (this.productForm.invalid || (!this.selectedFile && !this.isEditMode())) {
      this.toastService.warning('Please fill all fields (Image is required for new products).');
      return;
    }
    this.loading.set(true);
    const formData = new FormData();
    if (this.selectedFile) {
      formData.append('image', this.selectedFile); 
    }
    formData.append('ProductId', this.productForm.value.ProductId!);
    formData.append('name', this.productForm.value.name!);
    formData.append('desc', this.productForm.value.desc!);
    formData.append('price', this.productForm.value.price!.toString());
    formData.append('inStock', this.productForm.value.inStock!.toString());
    if (this.isEditMode() && this.editProductId()) {
      this.productService.updateProduct(this.editProductId()!, formData).subscribe({
        next: (res) => {
          this.productService.invalidateCache();
          this.loadProducts();
          this.resetForm();
          this.toastService.success('Product updated successfully!');
        },
        error: (err) => {
          console.error(err);
          this.toastService.error('Error updating product');
          this.loading.set(false);
        }
      });
    } else {
      this.productService.addProduct(formData).subscribe({
        next: (res) => {
          this.productService.invalidateCache(); 
          this.loadProducts(); 
          this.resetForm();
          this.toastService.success('Product added successfully!');
        },
        error: (err) => {
          console.error('❌ Error adding product:', err); 
          this.toastService.error('Error adding product');
          this.loading.set(false);
        }
      });
    }
  }
  resetForm() {
    this.showAddForm.set(false);
    this.isEditMode.set(false);
    this.editProductId.set(null);
    this.productForm.reset();
    this.selectedFile = null;
    this.loading.set(false);
  }
  async removeProduct(id: string): Promise<void> {
    const isConfirmed = await this.confirmDialogService.confirm({
      title: 'Confirm Delete',
      message: 'Are you sure you want to delete this product?',
    });
    if (isConfirmed) {
      this.productService.deleteProduct(id).subscribe(() => {
        this.products.update((list) => list.filter((p) => p._id !== id));
        this.toastService.success('Product deleted successfully.');
      });
    }
  }
}
