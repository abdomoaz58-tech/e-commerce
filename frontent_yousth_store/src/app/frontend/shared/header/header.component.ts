import { Component, inject, computed } from '@angular/core'; // تأكد من استدعاء inject و computed هنا
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent {
  // استخدام inject بشكل مباشر
  private cartService = inject(CartService);

  // استخدام computed بشكل مباشر
  cartCount = computed(() => this.cartService.cartItems().length);
}
