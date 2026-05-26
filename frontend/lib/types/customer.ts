export interface CustomerKhata {
  _id: string;
  customerName: string;
  phone: string;
  address: string;
  totalDue: number;
  lastTransactionDate?: string;
  shopkeeperRef: string;
  createdAt: string;
  updatedAt: string;
}
