export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  count?: number;
}

export interface CartItem {
  productId: string;
  Quantity: number;
  Price: number;
  inStock?: number;
}
