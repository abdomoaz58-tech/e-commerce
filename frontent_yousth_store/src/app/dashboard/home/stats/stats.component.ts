import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserService } from '../../../core/services/user.service';
import { ProductService } from '../../../core/services/product.service';
import { OrderService } from '../../../core/services/Order.service';
import { Product } from '../../../core/models/product.model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard-stats',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './stats.component.html',
  styleUrl: './stats.component.css'
})
export class StatsComponent implements OnInit {
  private userService = inject(UserService);
  private productService = inject(ProductService);
  private orderService = inject(OrderService);

  userCount = signal<number>(0); 
  productCount = signal<number>(0);
  orderCount = signal<number>(0);
  totalRevenue = signal<number>(0);
  
  pendingOrdersCount = signal<number>(0);
  lowStockProducts = signal<Product[]>([]);
  
  // Neumorphic Dashboard Signals
  recentOrders = signal<any[]>([]);
  chartPoints = signal<string>(''); 
  chartPath = signal<string>('');
  chartLabels = signal<string[]>([]);
  stockProgress = signal<any[]>([]);

  ngOnInit(): void {
    // 1. Fetch Users
    this.userService.getUsers().subscribe({
      next: (res: any) => {
        const usersArray = res.data ? res.data : res; 
        this.userCount.set(usersArray.length);
      },
      error: (err: any) => console.error('Error fetching users for stats:', err)
    });

    // 2. Fetch Products
    this.productService.getProducts().subscribe({
      next: (products: Product[]) => {
        this.productCount.set(products.length);
        
        // Low stock warning (< 5)
        const lowStock = products.filter(p => p.inStock < 5);
        this.lowStockProducts.set(lowStock);

        // Progress grid (top 4 items)
        const topProducts = products.slice(0, 4).map(p => ({
          name: p.name,
          stock: p.inStock,
          percentage: Math.min(Math.round((p.inStock / 100) * 100), 100) // Assume 100 max stock
        }));
        this.stockProgress.set(topProducts);
      },
      error: (err: any) => console.error('Error fetching products for stats:', err)
    });

    // 3. Fetch Orders
    this.orderService.getAllOrders().subscribe({
      next: (res: any) => {
        const ordersArray = res.data || [];
        this.orderCount.set(ordersArray.length);

        // Pending orders count
        const pending = ordersArray.filter((o: any) => o.orderStatus === 'Pending');
        this.pendingOrdersCount.set(pending.length);

        // Calculate Revenue
        let revenue = 0;
        ordersArray.forEach((o: any) => {
          if (o.orderStatus !== 'CancelledByUser' && o.orderStatus !== 'CancelledByAdmin' && o.orderStatus !== 'Rejected') {
            revenue += o.totalPrice || 0;
          }
        });
        this.totalRevenue.set(revenue);

        // Recent Orders Feed
        const sortedOrders = [...ordersArray].sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        this.recentOrders.set(sortedOrders.slice(0, 6));

        // Generate Chart
        this.calculateChartData(ordersArray);
      },
      error: (err: any) => console.error('Error fetching orders for stats:', err)
    });
  }

  calculateChartData(orders: any[]) {
    // Last 7 days
    const last7Days = Array.from({length: 7}, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toISOString().split('T')[0];
    });

    const salesPerDay = last7Days.map(date => {
      return orders
        .filter(o => o.createdAt?.startsWith(date) && o.orderStatus !== 'CancelledByUser' && o.orderStatus !== 'Rejected')
        .reduce((sum, o) => sum + (o.totalPrice || 0), 0);
    });

    const maxSale = Math.max(...salesPerDay, 100);
    const width = 600;
    const height = 150;
    
    // SVG points
    const points = salesPerDay.map((sale, i) => {
      const x = (i / (salesPerDay.length - 1)) * width;
      const y = height - ((sale / maxSale) * height) + 10;
      return `${x},${y}`;
    });
    
    // Smooth path generator
    let d = `M ${points[0]}`;
    for (let i = 1; i < points.length; i++) {
      const p1 = points[i-1].split(',').map(Number);
      const p2 = points[i].split(',').map(Number);
      const cx = (p1[0] + p2[0]) / 2;
      d += ` C ${cx},${p1[1]} ${cx},${p2[1]} ${p2[0]},${p2[1]}`;
    }

    this.chartPoints.set(points.join(' '));
    this.chartPath.set(d);
    
    // Add padded path for gradient fill
    const fillPath = `${d} L ${width},${height+10} L 0,${height+10} Z`;
    this.chartPath.set(fillPath);

    this.chartLabels.set(last7Days.map(d => d.split('-').slice(1).join('/')));
  }
}
