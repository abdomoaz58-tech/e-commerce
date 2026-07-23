import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../core/services/Order.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-admin-order-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-order-dashboard.component.html',
  styleUrls: ['./admin-order-dashboard.component.css']
})
export class AdminOrderDashboardComponent implements OnInit {
  private orderService = inject(OrderService);
  private toastService = inject(ToastService);

  orders = signal<any[]>([]);
  isLoading = signal(true);
  statuses = ['Pending', 'Prepared', 'Shipped', 'Received', 'Rejected', 'CancelledByAdmin', 'CancelledByUser'];

  ngOnInit() {
    this.loadAllOrders();
  }

  loadAllOrders() {
    this.isLoading.set(true);
    this.orderService.getAllOrders().subscribe({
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

  updateStatus(orderId: string, newStatus: string) {
    this.orderService.updateOrderStatus(orderId, newStatus).subscribe({
      next: (res) => {
        if (res.success) {
          this.toastService.success(`Order status updated to ${newStatus}`);
          // Update locally
          const updatedOrders = this.orders().map(o => o._id === orderId ? { ...o, orderStatus: newStatus } : o);
          this.orders.set(updatedOrders);
        }
      },
      error: (err) => {
        this.toastService.error(err?.error?.message || 'Failed to update order status');
      }
    });
  }
}
