export type RentalRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'PAID' | 'CANCELLED';

export interface Requester {
  name: string;
  email: string;
  phone?: string;
  notes?: string;
}

export interface DateRange {
  startDate: string;
  endDate: string;
}

export interface RentalLineItem {
  itemId: string;
  itemName: string;
  quantity: number;
  pricePerItem: number;
  subtotal: number;
}

export interface StatusHistoryEntry {
  status: RentalRequestStatus;
  timestamp: string;
  changedBy?: string;
  reason?: string;
}

export interface RentalRequest {
  _id: string;
  items: RentalLineItem[];
  dateRange: DateRange;
  requester: Requester;
  status: RentalRequestStatus;
  statusHistory: StatusHistoryEntry[];
  totalPrice: number;
  createdAt: string;
  updatedAt: string;
}

export interface ItemMetadata {
  color?: string;
  material?: string;
  dimensions?: string;
}

export interface Item {
  _id: string;
  name: string;
  description?: string;
  images: string[];
  category?: string;
  totalQuantity: number;
  price: number;
  metadata?: ItemMetadata;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  availableQuantity?: number;
}

export interface DashboardStats {
  pendingRentals: number;
  upcomingRentals: number;
  revenueThisMonth: number;
  activeItems: number;
}

export interface AuthUser {
  email: string;
  role: string;
}
