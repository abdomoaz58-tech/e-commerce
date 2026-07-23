import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
// في cart.component.ts
import { Router } from '@angular/router';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class CartComponent {
  cartService = inject(CartService);
  toastService = inject(ToastService);

  // جلب العناصر الحالية
  cartItems = this.cartService.cartItems;

  // حساب السعر الإجمالي تلقائياً
  totalPrice = computed(() => {
    return this.cartItems().reduce((acc, item) => acc + item.Price * item.Quantity, 0);
  });

  // حذف عنصر
  removeItem(productId: string) {
    this.cartService.cartItems.update((items) => items.filter((i) => i.productId !== productId));
  }

  // تعديل الكمية (+ أو -)
  updateQuantity(productId: string, delta: number) {
    this.cartService.cartItems.update((items) => {
      return items.map((item) => {
        if (item.productId === productId) {
          if (delta > 0 && item.inStock !== undefined && item.Quantity >= item.inStock) {
            this.toastService.warning(`Sorry, only ${item.inStock} items left in stock.`);
            return item;
          }
          const newQty = item.Quantity + delta;
          return newQty > 0 ? { ...item, Quantity: newQty } : item;
        }
        return item;
      });
    });
  }

  private router = inject(Router);

  goToCheckout() {
    // التوجيه لصفحة الـ Checkout
    this.router.navigate(['/checkout']);
  }
}
