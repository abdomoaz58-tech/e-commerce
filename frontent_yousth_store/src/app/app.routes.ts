import { Routes } from '@angular/router';

// Importing guards and resolvers
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { productResolver } from './core/resolvers/product.resolver';

// 1. Importing Frontend Components
import { FrontendComponent } from './frontend/frontend.component';
import { HomeComponent as FrontendHomeComponent } from './frontend/home/home.component'; // Alias لمنع التعارض
import { ProductsComponent } from './frontend/products/products.component';
import { ProductDetailsComponent } from './frontend/product-details/product-details.component';
import { LoginComponent } from './frontend/login/login.component';

// 2. Importing Dashboard Components
import { DashboardComponent } from './dashboard/dashboard.component';
import { HomeComponent as DashboardHomeComponent } from './dashboard/home/home.component'; // Alias لمنع التعارض
import { UsersListComponent } from './dashboard/users-list/users-list.component';
import { ProductsListComponent } from './dashboard/ProductsListComponent/products-list.component';

// 3. Importing Shared Components
import { NotFoundComponent } from './shared/not-found/not-found.component';
// import { Routes } from '@angular/router';
import { CartComponent } from './frontend/cart/cart'; // تأكد من صحة المسار لديك// تأكد من صحة المسار لديك
import { CheckoutComponent } from './frontend/checkout/checkout';
import { OrderHistoryComponent } from './frontend/order-history/order-history.component';
import { AdminOrderDashboardComponent } from './frontend/admin-order-dashboard/admin-order-dashboard.component';
export const routes: Routes = [
  // 1. FRONTEND: Public Store
  {
    path: '',
    component: FrontendComponent,
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', component: FrontendHomeComponent },
      { path: 'products', component: ProductsComponent },
      { path: 'cart', component: CartComponent },
      {
        path: 'products/:id',
        component: ProductDetailsComponent,
        resolve: { product: productResolver },
      },
      { path: 'checkout', component: CheckoutComponent, canActivate: [authGuard] },
      { path: 'my-orders', component: OrderHistoryComponent, canActivate: [authGuard] },
      { path: 'login', component: LoginComponent },
    ],
  },

  // 2. ADMIN DASHBOARD: Protected
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [authGuard, adminGuard],
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', component: DashboardHomeComponent },
      { path: 'users', component: UsersListComponent },
      { path: 'products', component: ProductsListComponent },
      { path: 'orders', component: AdminOrderDashboardComponent },
    ],
  },

  // 3. CATCH-ALL
  {
    path: '**',
    component: NotFoundComponent,
  },
];
