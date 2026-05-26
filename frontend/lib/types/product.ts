export interface Product {
  _id: string;
  name: string;
  category: string;
  brand: string;
  purchasePrice: number;
  salePrice: number;
  stockQuantity: number;
  unit: string;
  barcode: string;
  expiryDate?: string;
  supplierRef?: string | null;
  shopkeeperRef: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductQuery {
  searchTerm?: string;
  category?: string;
  lowStock?: "true" | "false";
  sort?: string;
  order?: "asc" | "desc";
  limit?: number;
  startIndex?: number;
}
