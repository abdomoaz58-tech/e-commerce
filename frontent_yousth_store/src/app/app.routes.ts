import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { productResolver } from './core/resolvers/product.resolver';
import { FrontendComponent } from './frontend/frontend.component';
import { HomeComponent as FrontendHomeComponent } from './frontend/home/home.component'; 
import { ProductsComponent } from './frontend/products/products.component';
import { ProductDetailsComponent } from './frontend/product-details/product-details.component';
import { LoginComponent } from './frontend/login/login.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { HomeComponent as DashboardHomeComponent } from './dashboard/home/home.component'; 
import { UsersListComponent } from './dashboard/users-list/users-list.component';
import { ProductsListComponent } from './dashboard/ProductsListComponent/products-list.component';
import { NotFoundComponent } from './shared/not-found/not-found.component';
import { CartComponent } from './frontend/cart/cart'; 
import { CheckoutComponent } from './frontend/checkout/checkout';
import { OrderHistoryComponent } from './frontend/order-history/order-history.component';
import { AdminOrderDashboardComponent } from './frontend/admin-order-dashboard/admin-order-dashboard.component';
export const routes: Routes = [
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
  {
    path: '**',
    component: NotFoundComponent,
  },
];
