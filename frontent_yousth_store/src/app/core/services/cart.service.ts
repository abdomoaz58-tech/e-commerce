import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../env/env';
import { Product } from '../models/product.model';
import { CartItem } from '../models/api-response.model';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class CartService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/cart`;
  private toastService = inject(ToastService);

  // Signal لحفظ محتويات السلة
  cartItems = signal<CartItem[]>([]);

  addToCart(product: Product, quantity: number) {
    this.cartItems.update((items) => {
      // هل المنتج موجود في السلة؟
      const existingItemIndex = items.findIndex((i) => i.productId === product._id);

      if (existingItemIndex > -1) {
        // لو موجود، نزود الكمية بس
        const newItems = [...items];
        newItems[existingItemIndex].Quantity += quantity;
        return newItems;
      } else {
        // لو مش موجود، نضيفه كعنصر جديد
        return [...items, { productId: product._id, Quantity: quantity, Price: product.price, inStock: product.inStock }];
      }
    });

    // بعد التحديث، بنبعت للسيرفر السلة الجديدة كاملة
    this.http.post(this.apiUrl, { items: this.cartItems() }).subscribe({
      error: (err) => {
        console.error('Failed to sync cart:', err);
        this.toastService.error(err.message || 'Failed to sync cart with server.');
      },
    });
  }
  clearCart() {
    this.cartItems.set([]); // تفريغ الـ Signal محلياً
    this.http.delete(this.apiUrl).subscribe({
      error: (err) => console.error('Failed to clear cart on server:', err),
    });
  }
}
