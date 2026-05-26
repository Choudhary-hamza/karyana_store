export interface SaleItem {
  productRef: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface PopulatedCustomerRef {
  _id: string;
  customerName: string;
  phone: string;
}

export interface Sale {
  _id: string;
  customerRef?: string | PopulatedCustomerRef | null;
  items: SaleItem[];
  totalAmount: number;
  paymentMethod: "cash" | "online" | "credit";
  isCreditSale: boolean;
  saleDate: string;
  shopkeeperRef: string;
  createdAt: string;
  updatedAt: string;
}

export interface SaleReport {
  totalSales: number;
  numberOfTransactions: number;
  sales: Sale[];
}

export interface DashboardSummary {
  totalProducts: number;
  lowStockProducts: number;
  totalSuppliers: number;
  totalCustomersOnKhata: number;
  todaySales: number;
  totalPendingKhata: number;
}
