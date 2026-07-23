import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, shareReplay } from 'rxjs';
import { Product } from '../models/product.model';
import { ApiResponse } from '../models/api-response.model';
import { environment } from '../../../env/env';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/products`;
  private productsCache$: Observable<Product[]> | null = null;

  // DTO Mapper: Centralized translation layer using 'any' to safely parse raw API response
  private mapToProduct(data: any): Product {
    return {
      _id: data._id as string,
      ProductId: (data.ProductId as string) || '',
      name: (data.name as string) || (data.title as string) || 'Untitled Product',
      slug: (data.slug as string) || '',
      desc: (data.desc as string) || (data.description as string) || '',
      price: (data.price as number) || 0,
      ProductImg: (data.ProductImg as string) || 'assets/placeholder.png',
      inStock: (data.inStock as number) ?? 0,
      NewArrived: !!data.NewArrived,
      MostPopular: !!data.MostPopular,
      isActive: !!data.isActive,
      isDeleted: !!data.isDeleted,
      createdAt: data.createdAt as string,
      updatedAt: data.updatedAt as string,
      __v: (data.__v as number) || 0,
    };
  }

  /** Call this before re-fetching to force a fresh HTTP request */
  invalidateCache(): void {
    this.productsCache$ = null;
  }

  getProducts(): Observable<Product[]> {
    if (!this.productsCache$) {
      this.productsCache$ = this.http.get<ApiResponse<Product[]>>(this.apiUrl).pipe(
        map((response) => {
          const productsArray = response.data || [];
          return productsArray.map((p: any) => this.mapToProduct(p));
        }),
        shareReplay(1),
      );
    }
    return this.productsCache$;
  }

  getProductById(id: string): Observable<Product> {
    return this.http
      .get<ApiResponse<Product>>(`${this.apiUrl}/${id}`)
      .pipe(map((response) => this.mapToProduct(response.data)));
  }

  deleteProduct(id: string): Observable<{ message: string }> {
    this.productsCache$ = null; // Invalidate cache
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }

  addProduct(productData: FormData): Observable<ApiResponse<Product>> {
    this.productsCache$ = null; // Invalidate cache
    return this.http.post<ApiResponse<Product>>(this.apiUrl, productData);
  }

  updateProduct(id: string, formData: FormData): Observable<ApiResponse<Product>> {
    this.productsCache$ = null; // Invalidate cache
    return this.http.put<ApiResponse<Product>>(`${this.apiUrl}/${id}`, formData);
  }
}
