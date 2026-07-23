import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ProductService } from '../../core/services/product.service';
import { Product } from '../../core/models/product.model';
import { ConfirmDialogService } from '../../core/services/confirm-dialog.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="product-container">
      <h2>Products List</h2>
      
      <!-- Loading State -->
      @if (loading()) {
        <p class="loading">Loading products...</p>
      }
      
      <!-- Error State -->
      @if (error()) {
        <div class="error-banner">{{ error() }}</div>
      }
      
      <!-- Success State -->
      @if (!loading() && !error()) {
        @if (products().length === 0) {
          <p>No products available. Add one to get started!</p>
        } @else {
          <div class="grid">
            @for (product of products(); track product._id) {
              <div class="product-card">
                <h3>{{ product.name }}</h3>
                <p>{{ product.desc || 'No description provided.' }}</p>
                <div class="card-footer">
                  <small>Added: {{ product.createdAt | date:'mediumDate' }}</small>
                  <button class="delete-btn" (click)="deleteProduct(product._id)">Delete</button>
                </div>
              </div>
            }
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .product-container { max-width: 800px; margin: 0 auto; padding: 20px; font-family: 'Inter', sans-serif; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 20px; margin-top: 20px; }
    .product-card { background: white; border-radius: 8px; padding: 20px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); border: 1px solid #eee; display: flex; flex-direction: column; justify-content: space-between; }
    .product-card h3 { margin: 0 0 10px 0; color: #333; }
    .product-card p { color: #666; font-size: 0.9rem; flex-grow: 1; }
    .card-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 15px; border-top: 1px solid #eee; padding-top: 10px; }
    .card-footer small { color: #999; }
    .delete-btn { background-color: #ef4444; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; transition: background 0.2s; }
    .delete-btn:hover { background-color: #dc2626; }
    .error-banner { background-color: #fee2e2; color: #b91c1c; padding: 12px; border-radius: 6px; border: 1px solid #f87171; }
    .loading { color: #6b7280; font-style: italic; }
  `]
})
export class ProductListComponent implements OnInit {
  private productService = inject(ProductService);
  private confirmDialogService = inject(ConfirmDialogService);
  private toastService = inject(ToastService);
  
  // State Management with Signals (Strictly typed, absolutely NO 'any')
  products = signal<Product[]>([]);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading.set(true);
    this.error.set(null);
    
    this.productService.getProducts().subscribe({
      next: (data: Product[]) => {
        this.products.set(data);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        console.error('API Error:', err.message);
        this.error.set('Failed to fetch products. Is your backend running?');
        this.loading.set(false);
      }
    });
  }

  async deleteProduct(id: string): Promise<void> {
    const isConfirmed = await this.confirmDialogService.confirm({
      title: 'Confirm Delete',
      message: 'Are you sure you want to delete this product?'
    });
    if (isConfirmed) {
      this.productService.deleteProduct(id).subscribe({
        next: () => {
          this.products.update((currentProducts: Product[]) => 
            currentProducts.filter(p => p._id !== id)
          );
          this.toastService.success('Product deleted successfully.');
        },
        error: (err: HttpErrorResponse) => {
          console.error('Delete Error:', err.message);
          this.toastService.error('Failed to delete the product.');
        }
      });
    }
  }
}
