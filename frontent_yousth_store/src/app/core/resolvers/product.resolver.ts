import { inject } from '@angular/core';
import { ResolveFn, ActivatedRouteSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { ProductService } from '../services/product.service';
import { Product } from '../models/product.model';

export const productResolver: ResolveFn<Product> = (
  route: ActivatedRouteSnapshot
): Observable<Product> => {
  const productService = inject(ProductService);
  const productId = route.paramMap.get('id')!;
  
  return productService.getProductById(productId);
};
