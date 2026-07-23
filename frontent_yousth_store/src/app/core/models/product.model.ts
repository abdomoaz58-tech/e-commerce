export interface Product {
  _id: string;
  ProductId: string;
  name: string;
  slug: string;
  desc: string;
  price: number;
  ProductImg: string;
  inStock: number;
  NewArrived: boolean;
  MostPopular: boolean;
  isActive: boolean;
  isDeleted: boolean;
  isLowStock?: boolean;
  isOutOfStock?: boolean;
  isAvailableForPurchase?: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
}
