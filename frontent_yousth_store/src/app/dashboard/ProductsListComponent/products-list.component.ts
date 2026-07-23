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
  // 🔥 أضفنا ReactiveFormsModule هنا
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

  // 🔥 للتحكم في إظهار أو إخفاء الفورم
  showAddForm = signal<boolean>(false);
  // 🔥 لحفظ الصورة المرفوعة
  selectedFile: File | null = null;
  // 🔥 Add these two new signals at the top with your other signals
  isEditMode = signal<boolean>(false);
  editProductId = signal<string | null>(null);

  // 🔥 تجهيز الفورم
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
    console.log('🔄 Fetching products from backend...'); // DEBUG 1
    this.productService.getProducts().subscribe({
      next: (response: any) => {
        console.log('📦 Products received from backend:', response); // DEBUG 2
        // Handle both array response and { data: [...] } wrapper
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

  // عند اختيار صورة من الجهاز
  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
    }
  }

  // عند الضغط على حفظ
  // 🔥 Add this new function to open the form and fill it with data
  openEditForm(product: Product) {
    this.isEditMode.set(true);
    this.editProductId.set(product._id);
    this.showAddForm.set(true); // Open the form

    // Pre-fill the form inputs with the existing product data
    this.productForm.patchValue({
      ProductId: product.ProductId,
      name: product.name,
      desc: product.desc,
      price: product.price,
      inStock: product.inStock,
    });
    
    // Clear previously selected file so it doesn't force them to upload a new one
    this.selectedFile = null; 
    
    // Scroll up to the form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // 🔥 Update your onSubmit function to handle both Add and Update
  onSubmit() {
    // If it's a NEW product, require an image. If EDITING, image is optional.
    if (this.productForm.invalid || (!this.selectedFile && !this.isEditMode())) {
      this.toastService.warning('Please fill all fields (Image is required for new products).');
      return;
    }

    this.loading.set(true);

    const formData = new FormData();
    // Only append image if the admin actually selected a new one
    if (this.selectedFile) {
      formData.append('image', this.selectedFile); 
    }
    
    formData.append('ProductId', this.productForm.value.ProductId!);
    formData.append('name', this.productForm.value.name!);
    formData.append('desc', this.productForm.value.desc!);
    formData.append('price', this.productForm.value.price!.toString());
    formData.append('inStock', this.productForm.value.inStock!.toString());

    // 🚀 Check if we are Editing or Adding
    if (this.isEditMode() && this.editProductId()) {
      // --- UPDATE PRODUCT ---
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
      // --- ADD NEW PRODUCT (Your existing code) ---
      this.productService.addProduct(formData).subscribe({
        next: (res) => {
          this.productService.invalidateCache(); // 🔑 Force fresh fetch
          this.loadProducts(); // تحديث الجدول تلقائياً
          this.resetForm();
          this.toastService.success('Product added successfully!');
        },
        error: (err) => {
          console.error('❌ Error adding product:', err); // DEBUG 4
          this.toastService.error('Error adding product');
          this.loading.set(false);
        }
      });
    }
  }

  // 🔥 Add this helper function to cleanly reset everything when done or canceled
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
