import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../core/services/Order.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-order-history',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './order-history.component.html',
  styleUrls: ['./order-history.component.css']
})
export class OrderHistoryComponent implements OnInit {
  private orderService = inject(OrderService);
  private toastService = inject(ToastService);

  orders = signal<any[]>([]);
  isLoading = signal(true);

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.isLoading.set(true);
    this.orderService.getUserOrders().subscribe({
      next: (res) => {
        if (res.success) {
          this.orders.set(res.data);
        }
        this.isLoading.set(false);
      },
      error: (err) => {
        this.toastService.error('Failed to load orders.');
        this.isLoading.set(false);
      }
    });
  }

  cancelOrder(orderId: string) {
    console.log('🚀 [FRONTEND DEBUG 1] User clicked Cancel for Order ID:', orderId);

    this.orderService.cancelOrder(orderId).subscribe({
      next: (res) => {
        console.log('✅ [FRONTEND DEBUG 2] Backend response after cancelling:', res);
        
        // This is where you usually call loadOrders() to refresh the table
        this.loadOrders(); 
      },
      error: (err) => {
        console.error('❌ [FRONTEND DEBUG 3] Error cancelling order:', err);
      }
    });
  }
}
