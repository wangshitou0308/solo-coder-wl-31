export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  phone: string;
  supplyCycleDays?: number;
}

export interface Book {
  id: string;
  isbn: string;
  title: string;
  author: string;
  publisher: string;
  categoryId: string;
  supplierId: string;
  purchasePrice: number;
  sellingPrice: number;
  discount: number;
  shelfLocation: string;
  stock: number;
  safetyStock: number;
  borrowable: boolean;
  coverUrl: string;
  createdAt: string;
}

export type StockMovementType = 
  | 'purchase_in'
  | 'return_in'
  | 'sales_out'
  | 'damage_out'
  | 'return_out'
  | 'transfer_out'
  | 'adjust_in'
  | 'adjust_out';

export const STOCK_MOVEMENT_TYPE_LABELS: Record<StockMovementType, string> = {
  purchase_in: '采购入库',
  return_in: '退货入库',
  sales_out: '销售出库',
  damage_out: '报损出库',
  return_out: '退货出库',
  transfer_out: '调拨出库',
  adjust_in: '盘盈调整',
  adjust_out: '盘亏调整',
};

export const STOCK_MOVEMENT_TYPE_CATEGORY: Record<StockMovementType, 'in' | 'out'> = {
  purchase_in: 'in',
  return_in: 'in',
  sales_out: 'out',
  damage_out: 'out',
  return_out: 'out',
  transfer_out: 'out',
  adjust_in: 'in',
  adjust_out: 'out',
};

export interface InventoryMovement {
  id: string;
  bookId: string;
  type: StockMovementType;
  quantity: number;
  stockBefore: number;
  stockAfter: number;
  operator: string;
  operatorId?: string;
  remark: string;
  orderNo?: string;
  createdAt: string;
}

export interface StocktakeItem {
  bookId: string;
  bookTitle: string;
  expectedQty: number;
  actualQty: number;
  diff: number;
}

export type StocktakeStatus = 'in_progress' | 'completed';

export interface StocktakeOrder {
  id: string;
  name: string;
  status: StocktakeStatus;
  createdAt: string;
  completedAt?: string;
  items: StocktakeItem[];
  operatorId: string;
  operatorName: string;
  totalProfit: number;
  totalLoss: number;
  totalDiffAmount: number;
}

export interface LowStockBook {
  book: Book;
  shortage: number;
  suggestedQty: number;
  avgDailySales: number;
  estimatedDaysToOut: number;
  supplierName: string;
  supplyCycleDays: number;
}

export type MemberLevel = 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';

export interface Member {
  id: string;
  memberNo: string;
  name: string;
  phone: string;
  email: string;
  birthday: string;
  level: MemberLevel;
  totalSpent: number;
  points: number;
  storedValue: number;
  preferenceTags: string[];
  joinDate: string;
}

export type OrderStatus = 'PAID' | 'REFUNDED' | 'PARTIAL_REFUNDED';

export interface OrderItem {
  id: string;
  bookId: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Order {
  id: string;
  orderNo: string;
  memberId: string | null;
  items: OrderItem[];
  totalAmount: number;
  discountAmount: number;
  couponAmount: number;
  payAmount: number;
  status: OrderStatus;
  createdAt: string;
}

export type PaymentMethod = 'CASH' | 'WECHAT' | 'ALIPAY' | 'CARD' | 'STORED';
export type PaymentStatus = 'SUCCESS' | 'FAILED';

export interface Payment {
  id: string;
  orderId: string;
  method: PaymentMethod;
  amount: number;
  status: PaymentStatus;
  paidAt: string;
}

export type PointsType = 'EARN' | 'SPEND';

export interface PointsRecord {
  id: string;
  memberId: string;
  points: number;
  type: PointsType;
  source: string;
  createdAt: string;
}

export type CouponType = 'FIXED' | 'PERCENT';

export interface Coupon {
  id: string;
  memberId: string;
  name: string;
  discountValue: number;
  type: CouponType;
  validFrom: string;
  validTo: string;
  used: boolean;
}

export type BorrowStatus = 'BORROWED' | 'RETURNED' | 'OVERDUE';

export interface BorrowRecord {
  id: string;
  memberId: string;
  bookId: string;
  deposit: number;
  borrowDate: string;
  dueDate: string;
  returnDate: string | null;
  overdueFee: number;
  status: BorrowStatus;
}

export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'ONGOING' | 'ENDED' | 'CANCELLED';

export interface BookEvent {
  id: string;
  title: string;
  theme: string;
  bookId: string | null;
  startTime: string;
  endTime: string;
  location: string;
  capacity: number;
  fee: number;
  description: string;
  summary: string;
  photos: string[];
  status: EventStatus;
  createdAt: string;
}

export interface EventRegistration {
  id: string;
  eventId: string;
  memberId: string;
  checkinCode: string;
  registeredAt: string;
}

export interface EventCheckin {
  id: string;
  registrationId: string;
  checkinTime: string;
}

export interface SalesTrend {
  month: string;
  sales: number;
  orders: number;
  books: number;
}

export interface DashboardStats {
  todayRevenue: number;
  todayBooks: number;
  avgOrderValue: number;
  memberSpendRatio: number;
}

export interface MemberAnalysis {
  totalMembers: number;
  levelDistribution: Array<{ level: string; count: number }>;
  repeatPurchaseRate: number;
  avgPurchaseFrequency: number;
  totalConsumption: number;
}

export interface EventStats {
  totalEvents: number;
  totalRegistrations: number;
  totalCheckins: number;
  totalFeeRevenue: number;
  conversionRate: number;
}
