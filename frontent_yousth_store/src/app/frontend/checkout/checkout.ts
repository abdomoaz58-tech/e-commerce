import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
// تعديل اسم الملف ليكون Order.service بالـ O الكبيرة ليطابق الملف الفعلي على النظام
import { OrderService } from '../../core/services/Order.service'; 
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class CheckoutComponent {
  private cartService = inject(CartService);
  private orderService = inject(OrderService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  cartItems = this.cartService.cartItems;
  totalPrice = computed(() =>
    this.cartItems().reduce((acc, item) => acc + item.Price * item.Quantity, 0)
  );

  fullName = signal('');
  phone = signal('');
  address = signal('');
  city = signal('');
  notes = signal('');
  isSubmitting = signal(false);

  placeOrder() {
    if (!this.fullName() || !this.phone() || !this.address() || !this.city()) {
      this.toastService.warning('من فضلك ادخل جميع بيانات الشحن المطلوبة');
      return;
    }

    if (this.cartItems().length === 0) {
      this.toastService.error('السلة فارغة!');
      return;
    }

    this.isSubmitting.set(true);

    const orderPayload = {
      products: this.cartItems().map(item => ({
        productId: item.productId,
        Quantity: item.Quantity,
        Price: item.Price
      })),
      UserDetails: {
        addresses: [`${this.address()}, ${this.city()}`],
        phones: [this.phone()]
      }
    };

    this.orderService.createOrder(orderPayload).subscribe({
      next: () => {
        this.toastService.success('تم تسجيل طلبك بنجاح! 🎉');
        this.cartService.clearCart();
        this.router.navigate(['/products']);
      },
      // تحديد نوع err كـ any صراحة لحل خطأ TS7006
      error: (err: any) => { 
        this.isSubmitting.set(false);
      }
    });
  }
}