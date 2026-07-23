import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../env/env';
import { ApiResponse } from '../models/api-response.model';

export interface OrderProductDto {
  productId: string;
  Quantity: number;
  Price: number;
}

export interface UserDetailsDto {
  addresses: string[];
  phones: string[];
}

// تحديث الـ Interface ليطابق البنية الجديدة للـ Backend
export interface CreateOrderDto {
  products: OrderProductDto[];
  UserDetails: UserDetailsDto;
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/orders`;

  createOrder(orderData: CreateOrderDto): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(this.apiUrl, orderData);
  }

  getUserOrders(): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/my`);
  }

  getAllOrders(params?: any): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/admin`, { params });
  }

  updateOrderStatus(orderId: string, status: string): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.apiUrl}/${orderId}/status`, { status });
  }

  cancelOrder(orderId: string): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.apiUrl}/${orderId}/cancel`, {});
  }
}
