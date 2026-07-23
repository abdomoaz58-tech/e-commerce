import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Product } from '../../core/models/product.model';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';
@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.css',
})
export class ProductDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  product = signal<Product | null>(null);
  private cartService = inject(CartService);
  private toastService = inject(ToastService);
  addToCart(product: Product, requestedQuantity: number) {
    if (product) {
      if (product.inStock <= 0) {
        this.toastService.error('This product is currently out of stock.');
        return;
      }
      if (requestedQuantity > product.inStock) {
        this.toastService.warning(`We only have ${product.inStock} items left!`);
        return;
      }
      this.cartService.addToCart(product, requestedQuantity);
      this.toastService.success('Added to cart!');
    }
  }
  ngOnInit(): void {
    const resolvedData = this.route.snapshot.data['product'] as Product;
    if (resolvedData) {
      this.product.set(resolvedData);
    }
  }
}
