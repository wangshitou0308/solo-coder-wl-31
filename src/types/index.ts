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

export type InventoryMovementType = 'IN' | 'OUT' | 'RETURN' | 'DAMAGE';

export interface InventoryMovement {
  id: string;
  bookId: string;
  type: InventoryMovementType;
  quantity: number;
  stockBefore: number;
  stockAfter: number;
  operator: string;
  remark: string;
  createdAt: string;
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
