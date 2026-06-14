import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface Admin {
  id: string;
  username: string;
  name: string;
  avatar?: string;
  role: string;
}

export interface Book {
  id: string;
  isbn: string;
  title: string;
  author: string;
  publisher: string;
  categoryId: string;
  supplierId: string;
  price: number;
  costPrice: number;
  stock: number;
  minStock: number;
  coverUrl?: string;
  description?: string;
  publishDate?: string;
  borrowable?: boolean;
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

export interface SupplierWithStats extends Supplier {
  supplyCycleDays: number;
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

export interface Category {
  id: string;
  name: string;
  description?: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  phone: string;
  address?: string;
  email?: string;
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

export interface StockMovement {
  id: string;
  bookId: string;
  type: StockMovementType;
  quantity: number;
  stockBefore: number;
  stockAfter: number;
  reason?: string;
  operatorId: string;
  operatorName: string;
  orderNo?: string;
  createdAt: string;
}

export type MemberLevel = 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';

export const MEMBER_LEVEL_LABELS: Record<MemberLevel, string> = {
  BRONZE: '青铜会员',
  SILVER: '白银会员',
  GOLD: '黄金会员',
  PLATINUM: '铂金会员',
};

export interface Member {
  id: string;
  memberNo: string;
  name: string;
  phone: string;
  email?: string;
  birthday?: string;
  level: MemberLevel;
  totalSpent: number;
  points: number;
  storedValue: number;
  preferenceTags: string[];
  joinDate: string;
  avatar?: string;
  note?: string;
}

export interface OrderItem {
  id: string;
  bookId: string;
  bookTitle: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export type OrderStatus = 'PAID' | 'REFUNDED' | 'PARTIAL_REFUNDED';
export type PaymentMethod = 'CASH' | 'WECHAT' | 'ALIPAY' | 'CARD' | 'STORED';

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH: '现金',
  WECHAT: '微信支付',
  ALIPAY: '支付宝',
  CARD: '银行卡',
  STORED: '储值卡',
};

export interface Order {
  id: string;
  orderNo: string;
  memberId?: string;
  memberName?: string;
  items: OrderItem[];
  totalAmount: number;
  discountAmount: number;
  couponAmount: number;
  payAmount: number;
  status: OrderStatus;
  payMethod?: PaymentMethod;
  createdAt: string;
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
  bookTitle?: string;
  memberName?: string;
  deposit: number;
  borrowDate: string;
  dueDate: string;
  returnDate: string | null;
  overdueFee: number;
  status: BorrowStatus;
}

export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'ONGOING' | 'ENDED' | 'CANCELLED';

export interface EventItem {
  id: string;
  title: string;
  description: string;
  theme?: string;
  date: string;
  time: string;
  location: string;
  maxParticipants: number;
  currentParticipants: number;
  host?: string;
  coverUrl?: string;
  status: EventStatus;
  createdAt: string;
  startTime: string;
  endTime: string;
  capacity: number;
  fee: number;
  bookId?: string;
  bookTitle?: string;
  bookAuthor?: string;
  bookCoverUrl?: string;
  bannerColor?: string;
  photos?: string[];
  summary?: string;
}

export interface EventRegistration {
  id: string;
  eventId: string;
  eventTitle?: string;
  memberId: string;
  memberName: string;
  registeredAt: string;
  checkedIn: boolean;
  checkedInAt?: string;
}

export interface CartItem {
  bookId: string;
  bookTitle: string;
  price: number;
  quantity: number;
  isbn: string;
  coverUrl?: string;
}

export interface RedeemItem {
  id: string;
  name: string;
  description: string;
  pointsRequired: number;
  type: 'COUPON' | 'GIFT';
  discountValue?: number;
  discountType?: CouponType;
  stock: number;
  imageUrl?: string;
}

const uid = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

interface AppState {
  admin: Admin | null;
  books: Book[];
  categories: Category[];
  suppliers: (Supplier & { supplyCycleDays: number })[];
  stockMovements: StockMovement[];
  stocktakeOrders: StocktakeOrder[];
  members: Member[];
  orders: Order[];
  pointsRecords: PointsRecord[];
  coupons: Coupon[];
  borrowRecords: BorrowRecord[];
  events: EventItem[];
  eventRegistrations: EventRegistration[];
  redeemItems: RedeemItem[];
  cartItems: CartItem[];
  currentMember: Member | null;

  login: (admin: Admin) => void;
  logout: () => void;
  addBook: (book: Omit<Book, 'id' | 'createdAt'>) => void;
  updateBook: (id: string, data: Partial<Book>) => void;
  deleteBook: (id: string) => void;
  getBook: (id: string) => Book | undefined;
  addStockMovement: (movement: Omit<StockMovement, 'id' | 'createdAt' | 'stockBefore' | 'stockAfter'>) => StockMovement | null;
  createStocktakeOrder: (name?: string) => StocktakeOrder;
  addStocktakeItem: (orderId: string, bookId: string, actualQty: number) => boolean;
  completeStocktakeOrder: (orderId: string) => StocktakeOrder | null;
  deleteStocktakeOrder: (orderId: string) => boolean;
  getBookMovements: (bookId: string) => StockMovement[];
  getLowStockBooks: () => LowStockBook[];
  getSalesByBook: (bookId: string, days?: number) => number;
  addMember: (member: Omit<Member, 'id' | 'joinDate' | 'points' | 'totalSpent' | 'storedValue' | 'level' | 'memberNo' | 'preferenceTags'>) => void;
  updateMember: (id: string, data: Partial<Member>) => void;
  deleteMember: (id: string) => void;
  addMemberPoints: (id: string, points: number, source: string) => void;
  addStoredValue: (id: string, amount: number) => void;
  addOrder: (order: Omit<Order, 'id' | 'createdAt'>) => Order;
  updateOrder: (id: string, data: Partial<Order>) => void;
  refundOrder: (orderId: string, items: Array<{ bookId: string; quantity: number; reason: string }>) => boolean;
  addCoupon: (coupon: Omit<Coupon, 'id'>) => void;
  useCoupon: (couponId: string) => void;
  addBorrowRecord: (record: Omit<BorrowRecord, 'id'>) => void;
  returnBook: (borrowId: string, overdueFee?: number) => void;
  addEvent: (event: Omit<EventItem, 'id' | 'createdAt' | 'currentParticipants'>) => void;
  updateEvent: (id: string, data: Partial<EventItem>) => void;
  deleteEvent: (id: string) => void;
  cancelEvent: (id: string) => void;
  registerEvent: (eventId: string, memberId: string, memberName: string) => void;
  checkInEvent: (registrationId: string) => void;
  checkInByCode: (eventId: string, code: string) => { success: boolean; message: string };
  getEventRegistrations: (eventId: string) => EventRegistration[];
  addCartItem: (book: Book, quantity?: number) => void;
  removeCartItem: (bookId: string) => void;
  updateCartItemQuantity: (bookId: string, quantity: number) => void;
  clearCart: () => void;
  setCurrentMember: (member: Member | null) => void;
  redeemPoints: (memberId: string, redeemItemId: string) => boolean;
  exportReplenishmentList: (supplierId?: string) => string;

  getDashboardStats: () => {
    todayRevenue: number;
    todayBooks: number;
    todayOrders: number;
    avgOrderValue: number;
    memberSpendRatio: number;
    yesterdayRevenue: number;
  };

  getSalesTrend: (months?: number) => Array<{
    month: string;
    monthLabel: string;
    revenue: number;
    orders: number;
    books: number;
    lastYearRevenue: number;
    lastYearOrders: number;
  }>;

  getTopBooks: (limit?: number, days?: number) => Array<{
    rank: number;
    bookId: string;
    title: string;
    author: string;
    isbn: string;
    quantity: number;
    revenue: number;
    categoryName: string;
  }>;

  getMemberAnalysis: () => {
    totalMembers: number;
    levelDistribution: Array<{ level: string; levelName: string; count: number; ratio: number }>;
    repeatPurchaseRate: number;
    avgPurchaseFrequency: number;
    totalConsumption: number;
    newMembersThisMonth: number;
    membersWithOrder: number;
  };

  getEventStats: () => {
    totalEvents: number;
    thisMonthEvents: number;
    totalRegistrations: number;
    totalCheckins: number;
    totalFeeRevenue: number;
    conversionRate: number;
    thisMonthRegistrations: number;
    thisMonthCheckins: number;
  };

  filterOrders: (params: {
    startDate?: string;
    endDate?: string;
    payMethod?: string;
    categoryId?: string;
    status?: 'PAID' | 'REFUNDED' | 'PARTIAL_REFUNDED';
    excludeRefunded?: boolean;
  }) => Order[];

  getOrderDetails: (orderIds: string[]) => Order[];
}

const initialCategories: Category[] = [
  { id: 'cat-001', name: '文学', description: '中外文学经典' },
  { id: 'cat-002', name: '社科', description: '历史哲学社会科学' },
  { id: 'cat-003', name: '艺术', description: '绘画音乐建筑' },
  { id: 'cat-004', name: '童书', description: '绘本儿童文学' },
  { id: 'cat-005', name: '生活', description: '美食旅行养生' },
];

const initialSuppliers: (Supplier & { supplyCycleDays: number })[] = [
  { id: '1', name: '博库图书', contact: '张经理', phone: '13800138001', supplyCycleDays: 7 },
  { id: '2', name: '新华书店', contact: '李主任', phone: '13800138002', supplyCycleDays: 5 },
  { id: '3', name: '当当网', contact: '王主管', phone: '13800138003', supplyCycleDays: 3 },
];

const initialBooks: Book[] = [
  { id: 'book-001', isbn: '9787544270878', title: '活着', author: '余华', publisher: '南海出版公司', categoryId: 'cat-001', supplierId: '1', price: 39.50, costPrice: 18.0, stock: 45, minStock: 10, borrowable: true, description: '余华代表作', createdAt: '2025-01-15' },
  { id: 'book-002', isbn: '9787530218167', title: '百年孤独', author: '加西亚·马尔克斯', publisher: '北京十月文艺出版社', categoryId: 'cat-001', supplierId: '1', price: 55.00, costPrice: 28.0, stock: 28, minStock: 8, borrowable: true, description: '魔幻现实主义', createdAt: '2025-01-16' },
  { id: 'book-003', isbn: '9787020024759', title: '红楼梦', author: '曹雪芹', publisher: '人民文学出版社', categoryId: 'cat-001', supplierId: '2', price: 59.70, costPrice: 35.0, stock: 15, minStock: 5, borrowable: true, description: '古典文学巅峰', createdAt: '2025-01-10' },
  { id: 'book-004', isbn: '9787544291163', title: '挪威的森林', author: '村上春树', publisher: '南海出版公司', categoryId: 'cat-001', supplierId: '1', price: 36.00, costPrice: 22.0, stock: 38, minStock: 10, borrowable: true, description: '青春恋爱小说', createdAt: '2025-01-12' },
  { id: 'book-005', isbn: '9787532745726', title: '追风筝的人', author: '卡勒德·胡赛尼', publisher: '上海人民出版社', categoryId: 'cat-001', supplierId: '2', price: 38.00, costPrice: 20.0, stock: 22, minStock: 8, borrowable: false, description: '友谊与救赎', createdAt: '2025-01-18' },
  { id: 'book-006', isbn: '9787508647357', title: '人类简史', author: '尤瓦尔·赫拉利', publisher: '中信出版社', categoryId: 'cat-002', supplierId: '3', price: 68.00, costPrice: 40.0, stock: 32, minStock: 10, borrowable: true, description: '人类进化史', createdAt: '2025-01-08' },
  { id: 'book-007', isbn: '9787508651811', title: '未来简史', author: '尤瓦尔·赫拉利', publisher: '中信出版社', categoryId: 'cat-002', supplierId: '3', price: 68.00, costPrice: 42.0, stock: 18, minStock: 6, borrowable: true, description: '人类未来', createdAt: '2025-01-09' },
  { id: 'book-008', isbn: '9787100120500', title: '万历十五年', author: '黄仁宇', publisher: '商务印书馆', categoryId: 'cat-002', supplierId: '2', price: 29.80, costPrice: 18.0, stock: 25, minStock: 8, borrowable: true, description: '明代历史', createdAt: '2025-01-11' },
  { id: 'book-009', isbn: '9787535670267', title: '艺术的故事', author: '贡布里希', publisher: '广西美术出版社', categoryId: 'cat-003', supplierId: '2', price: 280.00, costPrice: 140.0, stock: 8, minStock: 3, borrowable: true, description: '西方艺术史', createdAt: '2025-01-06' },
  { id: 'book-010', isbn: '9787102065748', title: '写给大家的西方美术史', author: '蒋勋', publisher: '人民美术出版社', categoryId: 'cat-003', supplierId: '2', price: 49.80, costPrice: 32.0, stock: 16, minStock: 5, borrowable: true, description: '蒋勋讲美术', createdAt: '2025-01-13' },
  { id: 'book-011', isbn: '9787544846578', title: '猜猜我有多爱你', author: '山姆·麦克布雷尼', publisher: '接力出版社', categoryId: 'cat-004', supplierId: '2', price: 32.80, costPrice: 18.0, stock: 60, minStock: 20, borrowable: true, description: '儿童绘本', createdAt: '2025-01-04' },
  { id: 'book-012', isbn: '9787544831222', title: '爷爷一定有办法', author: '菲比·吉尔曼', publisher: '明天出版社', categoryId: 'cat-004', supplierId: '2', price: 28.80, costPrice: 15.0, stock: 45, minStock: 15, borrowable: true, description: '亲子绘本', createdAt: '2025-01-04' },
  { id: 'book-013', isbn: '9787530128424', title: '夏洛的网', author: 'E·B·怀特', publisher: '上海译文出版社', categoryId: 'cat-004', supplierId: '1', price: 26.00, costPrice: 16.0, stock: 35, minStock: 12, borrowable: true, description: '友谊童话', createdAt: '2025-01-17' },
  { id: 'book-014', isbn: '9787544253994', title: '随园食单', author: '袁枚', publisher: '南海出版公司', categoryId: 'cat-005', supplierId: '1', price: 38.00, costPrice: 22.0, stock: 18, minStock: 6, borrowable: true, description: '美食笔记', createdAt: '2025-01-15' },
  { id: 'book-015', isbn: '9787540779726', title: '断舍离', author: '山下英子', publisher: '广西科学技术出版社', categoryId: 'cat-005', supplierId: '3', price: 39.80, costPrice: 24.0, stock: 28, minStock: 10, borrowable: true, description: '极简生活', createdAt: '2025-01-21' },
];

const initialStockMovements: StockMovement[] = [
  { id: 'sm-001', bookId: 'book-001', type: 'purchase_in', quantity: 50, stockBefore: 0, stockAfter: 50, reason: '期初采购入库', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'PO20250110001', createdAt: '2025-01-10T09:00:00Z' },
  { id: 'sm-002', bookId: 'book-002', type: 'purchase_in', quantity: 30, stockBefore: 0, stockAfter: 30, reason: '期初采购入库', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'PO20250110001', createdAt: '2025-01-10T09:05:00Z' },
  { id: 'sm-003', bookId: 'book-006', type: 'purchase_in', quantity: 40, stockBefore: 0, stockAfter: 40, reason: '期初采购入库', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'PO20250110002', createdAt: '2025-01-11T10:00:00Z' },
  { id: 'sm-004', bookId: 'book-009', type: 'purchase_in', quantity: 12, stockBefore: 0, stockAfter: 12, reason: '期初采购入库', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'PO20250110003', createdAt: '2025-01-11T11:00:00Z' },
  { id: 'sm-005', bookId: 'book-011', type: 'purchase_in', quantity: 70, stockBefore: 0, stockAfter: 70, reason: '期初采购入库', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'PO20250110004', createdAt: '2025-01-12T09:00:00Z' },
  { id: 'sm-006', bookId: 'book-001', type: 'sales_out', quantity: 5, stockBefore: 50, stockAfter: 45, reason: '销售出库', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'DD202501200001', createdAt: '2025-01-20T14:30:00Z' },
  { id: 'sm-007', bookId: 'book-006', type: 'sales_out', quantity: 8, stockBefore: 40, stockAfter: 32, reason: '销售出库', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'DD2025012200003', createdAt: '2025-01-22T10:15:00Z' },
  { id: 'sm-008', bookId: 'book-009', type: 'sales_out', quantity: 4, stockBefore: 12, stockAfter: 8, reason: '销售出库', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'DD2025012500002', createdAt: '2025-01-25T16:00:00Z' },
  { id: 'sm-009', bookId: 'book-005', type: 'damage_out', quantity: 2, stockBefore: 24, stockAfter: 22, reason: '运输损坏，库存报损', operatorId: 'admin-001', operatorName: '管理员', createdAt: '2025-01-26T09:30:00Z' },
  { id: 'sm-010', bookId: 'book-003', type: 'purchase_in', quantity: 20, stockBefore: 0, stockAfter: 20, reason: '补采入库', operatorId: 'admin-002', operatorName: '李主任', orderNo: 'PO202501260005', createdAt: '2025-01-26T10:00:00Z' },
  { id: 'sm-011', bookId: 'book-003', type: 'sales_out', quantity: 5, stockBefore: 20, stockAfter: 15, reason: '销售出库', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'DD2025012800005', createdAt: '2025-01-28T15:20:00Z' },
  { id: 'sm-012', bookId: 'book-007', type: 'damage_out', quantity: 1, stockBefore: 19, stockAfter: 18, reason: '读者翻阅折页，报损处理', operatorId: 'admin-001', operatorName: '管理员', createdAt: '2025-01-30T11:00:00Z' },
  { id: 'sm-013', bookId: 'book-011', type: 'sales_out', quantity: 10, stockBefore: 70, stockAfter: 60, reason: '销售出库', operatorId: 'admin-002', operatorName: '李主任', orderNo: 'DD2025020100008', createdAt: '2025-02-01T09:30:00Z' },
  { id: 'sm-014', bookId: 'book-011', type: 'return_in', quantity: 2, stockBefore: 60, stockAfter: 62, reason: '读者退回未开封图书', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'RT202502020001', createdAt: '2025-02-02T10:20:00Z' },
  { id: 'sm-015', bookId: 'book-004', type: 'sales_out', quantity: 2, stockBefore: 40, stockAfter: 38, reason: '销售出库', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'DD2025020300002', createdAt: '2025-02-03T13:45:00Z' },
  { id: 'sm-016', bookId: 'book-008', type: 'return_out', quantity: 3, stockBefore: 28, stockAfter: 25, reason: '向供应商退回印刷质量问题图书', operatorId: 'admin-002', operatorName: '李主任', orderNo: 'RO202502040001', createdAt: '2025-02-04T09:10:00Z' },
  { id: 'sm-017', bookId: 'book-008', type: 'purchase_in', quantity: 5, stockBefore: 25, stockAfter: 30, reason: '采购补货', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'PO202502050006', createdAt: '2025-02-05T10:00:00Z' },
  { id: 'sm-018', bookId: 'book-013', type: 'transfer_out', quantity: 5, stockBefore: 40, stockAfter: 35, reason: '调拨至分店陈列', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'TO202502060001', createdAt: '2025-02-06T14:30:00Z' },
  { id: 'sm-019', bookId: 'book-010', type: 'adjust_out', quantity: 1, stockBefore: 17, stockAfter: 16, reason: '月末盘点盘亏，丢失1册', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'STK20250207', createdAt: '2025-02-07T17:00:00Z' },
  { id: 'sm-020', bookId: 'book-012', type: 'adjust_in', quantity: 2, stockBefore: 43, stockAfter: 45, reason: '月末盘点盘盈，入库时多收2册', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'STK20250207', createdAt: '2025-02-07T17:05:00Z' },
  { id: 'sm-021', bookId: 'book-014', type: 'sales_out', quantity: 2, stockBefore: 20, stockAfter: 18, reason: '销售出库', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'DD2025020800004', createdAt: '2025-02-08T11:30:00Z' },
  { id: 'sm-022', bookId: 'book-015', type: 'sales_out', quantity: 2, stockBefore: 30, stockAfter: 28, reason: '销售出库', operatorId: 'admin-002', operatorName: '李主任', orderNo: 'DD2025020900002', createdAt: '2025-02-09T15:00:00Z' },
  { id: 'sm-023', bookId: 'book-002', type: 'sales_out', quantity: 2, stockBefore: 30, stockAfter: 28, reason: '销售出库', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'DD2025021100003', createdAt: '2025-02-11T10:45:00Z' },
  { id: 'sm-024', bookId: 'book-004', type: 'return_in', quantity: 1, stockBefore: 38, stockAfter: 39, reason: '读者7天无理由退货', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'RT202502120001', createdAt: '2025-02-12T09:00:00Z' },
  { id: 'sm-025', bookId: 'book-001', type: 'sales_out', quantity: 1, stockBefore: 45, stockAfter: 44, reason: '销售出库', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'DD202502010001', createdAt: '2025-02-01T10:30:00Z' },
  { id: 'sm-026', bookId: 'book-006', type: 'sales_out', quantity: 2, stockBefore: 32, stockAfter: 30, reason: '销售出库', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'DD202502010001', createdAt: '2025-02-01T10:30:00Z' },
  { id: 'sm-027', bookId: 'book-008', type: 'sales_out', quantity: 1, stockBefore: 30, stockAfter: 29, reason: '销售出库', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'DD202502020001', createdAt: '2025-02-02T14:20:00Z' },
  { id: 'sm-028', bookId: 'book-009', type: 'sales_out', quantity: 1, stockBefore: 8, stockAfter: 7, reason: '销售出库', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'DD202502030001', createdAt: '2025-02-03T09:50:00Z' },
  { id: 'sm-029', bookId: 'book-002', type: 'sales_out', quantity: 1, stockBefore: 28, stockAfter: 27, reason: '销售出库', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'DD202502050001', createdAt: '2025-02-05T13:45:00Z' },
  { id: 'sm-030', bookId: 'book-006', type: 'sales_out', quantity: 1, stockBefore: 30, stockAfter: 29, reason: '销售出库', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'DD202502060001', createdAt: '2025-02-06T11:20:00Z' },
  { id: 'sm-031', bookId: 'book-003', type: 'sales_out', quantity: 2, stockBefore: 15, stockAfter: 13, reason: '销售出库', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'DD202502100001', createdAt: '2025-02-10T10:05:00Z' },
  { id: 'sm-032', bookId: 'book-011', type: 'sales_out', quantity: 2, stockBefore: 62, stockAfter: 60, reason: '销售出库', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'DD202502120001', createdAt: '2025-02-12T15:20:00Z' },
  { id: 'sm-033', bookId: 'book-015', type: 'sales_out', quantity: 1, stockBefore: 28, stockAfter: 27, reason: '销售出库', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'DD202502130001', createdAt: '2025-02-13T11:30:00Z' },
  { id: 'sm-034', bookId: 'book-007', type: 'sales_out', quantity: 1, stockBefore: 18, stockAfter: 17, reason: '销售出库（后退款）', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'DD202502140001', createdAt: '2025-02-14T09:15:00Z' },
  { id: 'sm-035', bookId: 'book-007', type: 'return_in', quantity: 1, stockBefore: 17, stockAfter: 18, reason: '订单全额退款入库', operatorId: 'admin-001', operatorName: '管理员', orderNo: 'RF202502140001', createdAt: '2025-02-14T10:00:00Z' },
];

const initialMembers: Member[] = [
  { id: 'mem-001', memberNo: 'HY20240001', name: '张文静', phone: '13912345678', email: 'zhangwenjing@example.com', birthday: '1990-03-15', level: 'PLATINUM', totalSpent: 12580.50, points: 3580, storedValue: 500.00, preferenceTags: ['文学小说', '历史人文', '艺术设计'], joinDate: '2024-03-15' },
  { id: 'mem-002', memberNo: 'HY20240002', name: '李明远', phone: '13887654321', email: 'limingyuan@example.com', birthday: '1985-07-22', level: 'GOLD', totalSpent: 6890.00, points: 1890, storedValue: 200.00, preferenceTags: ['社会科学', '商业管理', '历史'], joinDate: '2024-05-20' },
  { id: 'mem-003', memberNo: 'HY20240003', name: '王雨萱', phone: '13678901234', email: 'wangyuxuan@example.com', birthday: '1995-11-08', level: 'GOLD', totalSpent: 5420.80, points: 1420, storedValue: 300.00, preferenceTags: ['文学', '艺术', '旅行'], joinDate: '2024-06-10' },
  { id: 'mem-004', memberNo: 'HY20240004', name: '陈思远', phone: '13567890123', email: 'chensiyuan@example.com', birthday: '1988-01-30', level: 'SILVER', totalSpent: 2890.50, points: 680, storedValue: 100.00, preferenceTags: ['科技科普', '哲学'], joinDate: '2024-08-05' },
  { id: 'mem-005', memberNo: 'HY20240005', name: '刘梦瑶', phone: '13456789012', email: 'liumengyao@example.com', birthday: '1992-09-12', level: 'SILVER', totalSpent: 2340.00, points: 520, storedValue: 50.00, preferenceTags: ['童书绘本', '亲子阅读'], joinDate: '2024-09-18' },
  { id: 'mem-006', memberNo: 'HY20240006', name: '赵海涛', phone: '13345678901', email: 'zhaohaitao@example.com', birthday: '1980-05-03', level: 'PLATINUM', totalSpent: 15680.00, points: 4280, storedValue: 800.00, preferenceTags: ['经典文学', '历史', '艺术收藏'], joinDate: '2024-01-20' },
  { id: 'mem-007', memberNo: 'HY20240007', name: '孙婉清', phone: '13234567890', email: 'sunwanqing@example.com', birthday: '1998-04-25', level: 'BRONZE', totalSpent: 680.00, points: 180, storedValue: 0.00, preferenceTags: ['青春文学', '悬疑推理'], joinDate: '2024-11-05' },
  { id: 'mem-008', memberNo: 'HY20240008', name: '周子豪', phone: '13123456789', email: 'zhouzihao@example.com', birthday: '1993-12-17', level: 'BRONZE', totalSpent: 450.00, points: 120, storedValue: 0.00, preferenceTags: ['科幻小说', '游戏'], joinDate: '2024-12-01' },
  { id: 'mem-009', memberNo: 'HY20250001', name: '吴雅琴', phone: '13012345678', email: 'wyq@example.com', birthday: '1987-06-28', level: 'SILVER', totalSpent: 3120.00, points: 720, storedValue: 150.00, preferenceTags: ['美食烹饪', '生活方式'], joinDate: '2025-01-08' },
  { id: 'mem-010', memberNo: 'HY20250002', name: '郑浩然', phone: '15987654321', email: 'zhenghaoran@example.com', birthday: '1991-02-14', level: 'GOLD', totalSpent: 8650.00, points: 2150, storedValue: 350.00, preferenceTags: ['经济学', '商业', '心理学'], joinDate: '2025-01-15' },
  { id: 'mem-011', memberNo: 'HY20250003', name: '黄诗琪', phone: '15876543210', email: 'huangshiqi@example.com', birthday: '1996-08-19', level: 'BRONZE', totalSpent: 320.00, points: 80, storedValue: 0.00, preferenceTags: ['绘本', '童书'], joinDate: '2025-02-01' },
  { id: 'mem-012', memberNo: 'HY20250004', name: '林志强', phone: '15765432109', email: 'linzhiqiang@example.com', birthday: '1982-10-05', level: 'SILVER', totalSpent: 2680.00, points: 580, storedValue: 80.00, preferenceTags: ['历史', '军事', '政治'], joinDate: '2025-02-10' },
  { id: 'mem-013', memberNo: 'HY20250005', name: '杨丽娜', phone: '15654321098', email: 'yanglina@example.com', birthday: '1989-05-23', level: 'PLATINUM', totalSpent: 18900.00, points: 5120, storedValue: 1000.00, preferenceTags: ['文学', '艺术', '哲学', '旅行'], joinDate: '2024-02-14' },
  { id: 'mem-014', memberNo: 'HY20250006', name: '徐宇航', phone: '15543210987', email: 'xuyuhang@example.com', birthday: '1997-07-08', level: 'BRONZE', totalSpent: 580.00, points: 150, storedValue: 0.00, preferenceTags: ['悬疑', '科幻', '游戏'], joinDate: '2025-02-20' },
  { id: 'mem-015', memberNo: 'HY20250007', name: '何美玲', phone: '15432109876', email: 'hemeiling@example.com', birthday: '1984-11-30', level: 'GOLD', totalSpent: 7820.00, points: 1980, storedValue: 280.00, preferenceTags: ['家居', '养生', '心理学'], joinDate: '2024-07-12' },
];

const initialOrders: Order[] = [
  { id: 'ord-001', orderNo: 'DD202502010001', memberId: 'mem-001', memberName: '张文静', items: [{ id: 'oi-001', bookId: 'book-001', bookTitle: '活着', price: 35.55, quantity: 1, subtotal: 35.55 }, { id: 'oi-002', bookId: 'book-006', bookTitle: '人类简史', price: 57.80, quantity: 2, subtotal: 115.60 }], totalAmount: 151.15, discountAmount: 15.12, couponAmount: 20.00, payAmount: 116.03, status: 'PAID', payMethod: 'WECHAT', createdAt: '2025-02-01T10:30:00Z' },
  { id: 'ord-002', orderNo: 'DD202502020001', memberId: 'mem-002', memberName: '李明远', items: [{ id: 'oi-003', bookId: 'book-008', bookTitle: '万历十五年', price: 26.82, quantity: 1, subtotal: 26.82 }], totalAmount: 67.62, discountAmount: 6.76, couponAmount: 0, payAmount: 60.86, status: 'PAID', payMethod: 'ALIPAY', createdAt: '2025-02-02T14:20:00Z' },
  { id: 'ord-003', orderNo: 'DD202502030001', memberId: 'mem-006', memberName: '赵海涛', items: [{ id: 'oi-004', bookId: 'book-009', bookTitle: '艺术的故事', price: 224.00, quantity: 1, subtotal: 224.00 }], totalAmount: 224.00, discountAmount: 22.40, couponAmount: 30.00, payAmount: 171.60, status: 'PAID', payMethod: 'CASH', createdAt: '2025-02-03T09:50:00Z' },
  { id: 'ord-004', orderNo: 'DD202502040001', memberId: 'mem-005', memberName: '刘梦瑶', items: [{ id: 'oi-005', bookId: 'book-013', bookTitle: '夏洛的网', price: 22.88, quantity: 2, subtotal: 45.76 }, { id: 'oi-006', bookId: 'book-011', bookTitle: '猜猜我有多爱你', price: 29.52, quantity: 3, subtotal: 88.56 }], totalAmount: 134.32, discountAmount: 13.43, couponAmount: 0, payAmount: 120.89, status: 'PAID', payMethod: 'WECHAT', createdAt: '2025-02-04T10:10:00Z' },
  { id: 'ord-005', orderNo: 'DD202502050001', memberId: 'mem-013', memberName: '杨丽娜', items: [{ id: 'oi-007', bookId: 'book-002', bookTitle: '百年孤独', price: 46.75, quantity: 1, subtotal: 46.75 }], totalAmount: 46.75, discountAmount: 4.68, couponAmount: 10.00, payAmount: 32.07, status: 'PAID', payMethod: 'ALIPAY', createdAt: '2025-02-05T13:45:00Z' },
  { id: 'ord-006', orderNo: 'DD202502060001', memberId: 'mem-010', memberName: '郑浩然', items: [{ id: 'oi-008', bookId: 'book-007', bookTitle: '未来简史', price: 59.84, quantity: 1, subtotal: 59.84 }], totalAmount: 59.84, discountAmount: 5.98, couponAmount: 15.00, payAmount: 38.86, status: 'PAID', payMethod: 'CARD', createdAt: '2025-02-06T11:20:00Z' },
  { id: 'ord-007', orderNo: 'DD202502070001', memberId: 'mem-002', memberName: '李明远', items: [{ id: 'oi-009', bookId: 'book-007', bookTitle: '未来简史', price: 59.84, quantity: 1, subtotal: 59.84 }], totalAmount: 59.84, discountAmount: 5.98, couponAmount: 0, payAmount: 53.86, status: 'REFUNDED', payMethod: 'WECHAT', createdAt: '2025-02-07T10:00:00Z' },
  { id: 'ord-008', orderNo: 'DD202502080001', memberId: 'mem-006', memberName: '赵海涛', items: [{ id: 'oi-010', bookId: 'book-014', bookTitle: '随园食单', price: 33.44, quantity: 1, subtotal: 33.44 }], totalAmount: 33.44, discountAmount: 5.02, couponAmount: 0, payAmount: 28.42, status: 'PAID', payMethod: 'STORED', createdAt: '2025-02-08T09:30:00Z' },
  { id: 'ord-009', orderNo: 'DD202502090001', memberId: 'mem-015', memberName: '何美玲', items: [{ id: 'oi-011', bookId: 'book-015', bookTitle: '断舍离', price: 33.83, quantity: 1, subtotal: 33.83 }], totalAmount: 33.83, discountAmount: 3.38, couponAmount: 10.00, payAmount: 20.45, status: 'PAID', payMethod: 'WECHAT', createdAt: '2025-02-09T11:40:00Z' },
  { id: 'ord-010', orderNo: 'DD202502100001', memberId: 'mem-001', memberName: '张文静', items: [{ id: 'oi-012', bookId: 'book-003', bookTitle: '红楼梦', price: 53.73, quantity: 2, subtotal: 107.46 }], totalAmount: 107.46, discountAmount: 16.12, couponAmount: 20.00, payAmount: 71.34, status: 'PAID', payMethod: 'ALIPAY', createdAt: '2025-02-10T10:05:00Z' },
  { id: 'ord-011', orderNo: 'DD202502110001', memberId: undefined, memberName: undefined, items: [{ id: 'oi-013', bookId: 'book-004', bookTitle: '挪威的森林', price: 31.68, quantity: 2, subtotal: 63.36 }], totalAmount: 63.36, discountAmount: 0, couponAmount: 0, payAmount: 63.36, status: 'PAID', payMethod: 'CASH', createdAt: '2025-02-11T13:20:00Z' },
  { id: 'ord-012', orderNo: 'DD202502120001', memberId: 'mem-003', memberName: '王雨萱', items: [{ id: 'oi-014', bookId: 'book-001', bookTitle: '活着', price: 35.55, quantity: 2, subtotal: 71.10 }], totalAmount: 71.10, discountAmount: 7.11, couponAmount: 15.00, payAmount: 48.99, status: 'PAID', payMethod: 'WECHAT', createdAt: '2025-02-12T15:20:00Z' },
  { id: 'ord-013', orderNo: 'DD202502130001', memberId: 'mem-005', memberName: '刘梦瑶', items: [{ id: 'oi-015', bookId: 'book-011', bookTitle: '猜猜我有多爱你', price: 29.52, quantity: 2, subtotal: 59.04 }], totalAmount: 59.04, discountAmount: 5.90, couponAmount: 0, payAmount: 53.14, status: 'PAID', payMethod: 'ALIPAY', createdAt: '2025-02-13T15:45:00Z' },
  { id: 'ord-014', orderNo: 'DD202502140001', memberId: 'mem-013', memberName: '杨丽娜', items: [{ id: 'oi-016', bookId: 'book-006', bookTitle: '人类简史', price: 57.80, quantity: 1, subtotal: 57.80 }], totalAmount: 57.80, discountAmount: 8.67, couponAmount: 30.00, payAmount: 19.13, status: 'PAID', payMethod: 'CARD', createdAt: '2025-02-14T10:20:00Z' },
  { id: 'ord-015', orderNo: 'DD202502150001', memberId: undefined, memberName: undefined, items: [{ id: 'oi-017', bookId: 'book-015', bookTitle: '断舍离', price: 33.83, quantity: 1, subtotal: 33.83 }], totalAmount: 33.83, discountAmount: 0, couponAmount: 0, payAmount: 33.83, status: 'PAID', payMethod: 'CASH', createdAt: '2025-02-15T17:10:00Z' },
  { id: 'ord-016', orderNo: 'DD202502160001', memberId: 'mem-009', memberName: '吴雅琴', items: [{ id: 'oi-018', bookId: 'book-014', bookTitle: '随园食单', price: 33.44, quantity: 1, subtotal: 33.44 }], totalAmount: 33.44, discountAmount: 3.34, couponAmount: 0, payAmount: 30.10, status: 'PAID', payMethod: 'WECHAT', createdAt: '2025-02-16T10:50:00Z' },
];

const initialEvents: EventItem[] = [
  { id: 'evt-001', title: '《活着》读书会：生命的意义', description: '共读余华经典作品《活着》，探讨苦难与生命的价值。', theme: '文学经典共读', date: '2025-01-18', time: '14:00-17:00', location: '书店二楼阅读区', maxParticipants: 20, currentParticipants: 18, host: '王店长', status: 'ENDED', createdAt: '2025-01-05T10:00:00Z', startTime: '2025-01-18T14:00:00Z', endTime: '2025-01-18T17:00:00Z', capacity: 20, fee: 0, summary: '本次活动有18位会员参与，大家围绕福贵的一生展开了热烈讨论。' },
  { id: 'evt-002', title: '人类简史：从动物到上帝', description: '共读尤瓦尔·赫拉利的《人类简史》，探索人类文明的演进历程。', theme: '历史人文', date: '2025-01-25', time: '14:00-17:00', location: '书店二楼阅读区', maxParticipants: 25, currentParticipants: 22, host: '李主任', status: 'ENDED', createdAt: '2025-01-10T10:00:00Z', startTime: '2025-01-25T14:00:00Z', endTime: '2025-01-25T17:00:00Z', capacity: 25, fee: 0 },
  { id: 'evt-003', title: '亲子绘本共读：猜猜我有多爱你', description: '专为3-6岁儿童设计的亲子绘本共读活动。', theme: '亲子阅读', date: '2025-02-01', time: '10:00-11:30', location: '书店一楼儿童区', maxParticipants: 15, currentParticipants: 12, status: 'ENDED', createdAt: '2025-01-15T10:00:00Z', startTime: '2025-02-01T10:00:00Z', endTime: '2025-02-01T11:30:00Z', capacity: 15, fee: 0 },
  { id: 'evt-004', title: '三体科幻沙龙', description: '刘慈欣《三体》系列深度研讨。', theme: '科幻文学', date: '2025-02-08', time: '14:00-17:00', location: '书店二楼阅读区', maxParticipants: 30, currentParticipants: 28, status: 'ENDED', createdAt: '2025-01-20T10:00:00Z', startTime: '2025-02-08T14:00:00Z', endTime: '2025-02-08T17:00:00Z', capacity: 30, fee: 20 },
  { id: 'evt-005', title: '艺术入门：如何欣赏西方绘画', description: '从文艺复兴到印象派，领略西方美术史的精彩。', theme: '艺术欣赏', date: '2025-02-15', time: '14:00-17:00', location: '书店二楼艺术区', maxParticipants: 20, currentParticipants: 3, status: 'PUBLISHED', createdAt: '2025-02-01T10:00:00Z', startTime: '2025-02-15T14:00:00Z', endTime: '2025-02-15T17:00:00Z', capacity: 20, fee: 30 },
  { id: 'evt-006', title: '平凡的世界：不平凡的人生', description: '路遥茅盾文学奖作品共读。', theme: '当代文学', date: '2025-02-22', time: '14:00-17:00', location: '书店二楼阅读区', maxParticipants: 25, currentParticipants: 2, status: 'PUBLISHED', createdAt: '2025-02-05T10:00:00Z', startTime: '2025-02-22T14:00:00Z', endTime: '2025-02-22T17:00:00Z', capacity: 25, fee: 0 },
  { id: 'evt-007', title: '断舍离：极简生活方式', description: '山下英子断舍离理念分享。', theme: '生活方式', date: '2025-03-08', time: '14:00-16:00', location: '书店一楼活动区', maxParticipants: 30, currentParticipants: 0, status: 'PUBLISHED', createdAt: '2025-02-12T10:00:00Z', startTime: '2025-03-08T14:00:00Z', endTime: '2025-03-08T16:00:00Z', capacity: 30, fee: 15 },
];

const initialEventRegistrations: EventRegistration[] = [
  { id: 'er-001', eventId: 'evt-003', memberId: 'mem-005', memberName: '刘梦瑶', registeredAt: '2025-01-20T10:00:00Z', checkedIn: true, checkedInAt: '2025-02-01T10:05:00Z' },
  { id: 'er-002', eventId: 'evt-003', memberId: 'mem-011', memberName: '黄诗琪', registeredAt: '2025-01-21T11:00:00Z', checkedIn: true, checkedInAt: '2025-02-01T10:02:00Z' },
  { id: 'er-003', eventId: 'evt-003', memberId: 'mem-013', memberName: '杨丽娜', registeredAt: '2025-01-22T09:30:00Z', checkedIn: true, checkedInAt: '2025-02-01T10:00:00Z' },
  { id: 'er-004', eventId: 'evt-001', memberId: 'mem-001', memberName: '张文静', registeredAt: '2025-01-08T10:00:00Z', checkedIn: true, checkedInAt: '2025-01-18T14:05:00Z' },
  { id: 'er-005', eventId: 'evt-001', memberId: 'mem-003', memberName: '王雨萱', registeredAt: '2025-01-09T14:00:00Z', checkedIn: true, checkedInAt: '2025-01-18T14:10:00Z' },
  { id: 'er-006', eventId: 'evt-001', memberId: 'mem-013', memberName: '杨丽娜', registeredAt: '2025-01-10T09:00:00Z', checkedIn: true, checkedInAt: '2025-01-18T14:00:00Z' },
  { id: 'er-007', eventId: 'evt-002', memberId: 'mem-002', memberName: '李明远', registeredAt: '2025-01-12T10:00:00Z', checkedIn: true, checkedInAt: '2025-01-25T14:05:00Z' },
  { id: 'er-008', eventId: 'evt-002', memberId: 'mem-010', memberName: '郑浩然', registeredAt: '2025-01-13T15:00:00Z', checkedIn: true, checkedInAt: '2025-01-25T14:00:00Z' },
  { id: 'er-009', eventId: 'evt-004', memberId: 'mem-007', memberName: '孙婉清', registeredAt: '2025-01-25T10:00:00Z', checkedIn: true, checkedInAt: '2025-02-08T14:10:00Z' },
  { id: 'er-010', eventId: 'evt-004', memberId: 'mem-008', memberName: '周子豪', registeredAt: '2025-01-26T11:00:00Z', checkedIn: true, checkedInAt: '2025-02-08T14:05:00Z' },
  { id: 'er-011', eventId: 'evt-004', memberId: 'mem-014', memberName: '徐宇航', registeredAt: '2025-01-27T16:00:00Z', checkedIn: false },
  { id: 'er-012', eventId: 'evt-005', memberId: 'mem-003', memberName: '王雨萱', registeredAt: '2025-02-02T10:00:00Z', checkedIn: false },
  { id: 'er-013', eventId: 'evt-005', memberId: 'mem-006', memberName: '赵海涛', registeredAt: '2025-02-03T14:00:00Z', checkedIn: false },
  { id: 'er-014', eventId: 'evt-005', memberId: 'mem-013', memberName: '杨丽娜', registeredAt: '2025-02-05T09:00:00Z', checkedIn: false },
  { id: 'er-015', eventId: 'evt-006', memberId: 'mem-001', memberName: '张文静', registeredAt: '2025-02-08T10:00:00Z', checkedIn: false },
  { id: 'er-016', eventId: 'evt-006', memberId: 'mem-015', memberName: '何美玲', registeredAt: '2025-02-10T11:00:00Z', checkedIn: false },
];

const initialPointsRecords: PointsRecord[] = [
  { id: 'pr-001', memberId: 'mem-001', points: 116, type: 'EARN', source: '订单消费DD202502010001', createdAt: '2025-02-01T10:30:00Z' },
  { id: 'pr-002', memberId: 'mem-002', points: 60, type: 'EARN', source: '订单消费DD202502020001', createdAt: '2025-02-02T14:20:00Z' },
  { id: 'pr-003', memberId: 'mem-006', points: 171, type: 'EARN', source: '订单消费DD202502030001', createdAt: '2025-02-03T09:50:00Z' },
  { id: 'pr-004', memberId: 'mem-005', points: 120, type: 'EARN', source: '订单消费DD202502040001', createdAt: '2025-02-04T10:10:00Z' },
  { id: 'pr-005', memberId: 'mem-013', points: 32, type: 'EARN', source: '订单消费DD202502050001', createdAt: '2025-02-05T13:45:00Z' },
  { id: 'pr-006', memberId: 'mem-010', points: 38, type: 'EARN', source: '订单消费DD202502060001', createdAt: '2025-02-06T11:20:00Z' },
  { id: 'pr-007', memberId: 'mem-002', points: 53, type: 'EARN', source: '订单消费DD202502070001', createdAt: '2025-02-07T10:00:00Z' },
  { id: 'pr-008', memberId: 'mem-002', points: -53, type: 'SPEND', source: '退款DD202502070001', createdAt: '2025-02-07T11:00:00Z' },
];

const initialCoupons: Coupon[] = [
  { id: 'cp-001', memberId: 'mem-001', name: '新人满100减20', discountValue: 20, type: 'FIXED', validFrom: '2025-01-01', validTo: '2025-12-31', used: true },
  { id: 'cp-002', memberId: 'mem-006', name: '会员专享满200减30', discountValue: 30, type: 'FIXED', validFrom: '2025-01-01', validTo: '2025-12-31', used: true },
  { id: 'cp-003', memberId: 'mem-013', name: '生日礼券满50减10', discountValue: 10, type: 'FIXED', validFrom: '2025-01-01', validTo: '2025-12-31', used: true },
  { id: 'cp-004', memberId: 'mem-010', name: '新人满100减15', discountValue: 15, type: 'FIXED', validFrom: '2025-01-15', validTo: '2025-12-31', used: true },
  { id: 'cp-005', memberId: 'mem-015', name: '会员满50减10', discountValue: 10, type: 'FIXED', validFrom: '2025-01-01', validTo: '2025-12-31', used: true },
  { id: 'cp-006', memberId: 'mem-001', name: '会员专享满100减20', discountValue: 20, type: 'FIXED', validFrom: '2025-02-01', validTo: '2025-12-31', used: true },
  { id: 'cp-007', memberId: 'mem-003', name: '生日礼券满100减15', discountValue: 15, type: 'FIXED', validFrom: '2025-01-01', validTo: '2025-12-31', used: true },
  { id: 'cp-008', memberId: 'mem-013', name: '铂金会员满50减30', discountValue: 30, type: 'FIXED', validFrom: '2025-01-01', validTo: '2025-12-31', used: true },
];

const initialBorrowRecords: BorrowRecord[] = [
  { id: 'br-001', memberId: 'mem-001', bookId: 'book-001', bookTitle: '活着', memberName: '张文静', deposit: 20, borrowDate: '2025-02-01', dueDate: '2025-02-15', returnDate: '2025-02-14', overdueFee: 0, status: 'RETURNED' },
  { id: 'br-002', memberId: 'mem-003', bookId: 'book-004', bookTitle: '挪威的森林', memberName: '王雨萱', deposit: 20, borrowDate: '2025-02-05', dueDate: '2025-02-19', returnDate: null, overdueFee: 0, status: 'BORROWED' },
  { id: 'br-003', memberId: 'mem-005', bookId: 'book-013', bookTitle: '夏洛的网', memberName: '刘梦瑶', deposit: 15, borrowDate: '2025-02-08', dueDate: '2025-02-22', returnDate: null, overdueFee: 0, status: 'BORROWED' },
  { id: 'br-004', memberId: 'mem-007', bookId: 'book-002', bookTitle: '百年孤独', memberName: '孙婉清', deposit: 30, borrowDate: '2025-01-20', dueDate: '2025-02-03', returnDate: '2025-02-05', overdueFee: 4, status: 'RETURNED' },
  { id: 'br-005', memberId: 'mem-010', bookId: 'book-006', bookTitle: '人类简史', memberName: '郑浩然', deposit: 35, borrowDate: '2025-02-10', dueDate: '2025-02-24', returnDate: null, overdueFee: 0, status: 'BORROWED' },
];

const initialRedeemItems: RedeemItem[] = [
  { id: 'ri-001', name: '20元无门槛优惠券', description: '全场通用，无消费门槛', pointsRequired: 500, type: 'COUPON', discountValue: 20, discountType: 'FIXED', stock: 100 },
  { id: 'ri-002', name: '50元满200减优惠券', description: '满200元可用', pointsRequired: 800, type: 'COUPON', discountValue: 50, discountType: 'FIXED', stock: 50 },
  { id: 'ri-003', name: '精美书签套装', description: '书店定制金属书签4枚', pointsRequired: 300, type: 'GIFT', stock: 30 },
  { id: 'ri-004', name: '咖啡兑换券', description: '书店咖啡区任意饮品一杯', pointsRequired: 200, type: 'GIFT', stock: 80 },
  { id: 'ri-005', name: '帆布袋', description: '书店定制环保帆布包', pointsRequired: 600, type: 'GIFT', stock: 40 },
];

const initialStocktakeOrders: StocktakeOrder[] = [];

const initialAdmin: Admin = {
  id: 'admin-001',
  username: 'admin',
  name: '管理员',
  role: 'admin',
};

const formatDate = (d: Date): string => d.toISOString().slice(0, 10);
const formatDateTime = (d: Date): string => d.toISOString();
const todayStr = formatDate(new Date());
const getNow = () => new Date().toISOString();

const round2 = (n: number) => Math.round(n * 100) / 100;

const getEffectiveOrders = (orders: Order[]) =>
  orders.filter(o => o.status !== 'REFUNDED');

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      admin: initialAdmin,
      books: initialBooks,
      categories: initialCategories,
      suppliers: initialSuppliers,
      stockMovements: initialStockMovements,
      stocktakeOrders: initialStocktakeOrders,
      members: initialMembers,
      orders: initialOrders,
      pointsRecords: initialPointsRecords,
      coupons: initialCoupons,
      borrowRecords: initialBorrowRecords,
      events: initialEvents,
      eventRegistrations: initialEventRegistrations,
      redeemItems: initialRedeemItems,
      cartItems: [],
      currentMember: null,

      login: (admin) => set({ admin }),
      logout: () => set({ admin: null, currentMember: null, cartItems: [] }),

      addBook: (book) =>
        set((s) => ({
          books: [...s.books, { ...book, id: uid(), createdAt: getNow() } as Book],
        })),
      updateBook: (id, data) =>
        set((s) => ({
          books: s.books.map((b) => (b.id === id ? { ...b, ...data } : b),
        })),
      deleteBook: (id) =>
        set((s) => ({ books: s.books.filter((b) => b.id !== id) })),
      getBook: (id) => get().books.find((b) => b.id === id),

      addStockMovement: (movement) => {
        const book = get().books.find((b) => b.id === movement.bookId);
        if (!book) return null;
        const stockBefore = book.stock;
        const category = STOCK_MOVEMENT_TYPE_CATEGORY[movement.type];
        const stockAfter = category === 'in'
          ? stockBefore + movement.quantity
          : stockBefore - movement.quantity;
        if (stockAfter < 0) return null;

        const newMovement: StockMovement = {
          ...movement,
          id: uid(),
          createdAt: getNow(),
          stockBefore,
          stockAfter,
        };

        set((s) => ({
          books: s.books.map((b) =>
            b.id === movement.bookId ? { ...b, stock: stockAfter } : b
          ),
          stockMovements: [...s.stockMovements, newMovement],
        }));
        return newMovement;
      },

      createStocktakeOrder: (name) => {
        const admin = get().admin;
        const order: StocktakeOrder = {
          id: uid(),
          name: name || `盘点单-${new Date().toLocaleDateString('zh-CN')}`,
          status: 'in_progress',
          createdAt: getNow(),
          items: [],
          operatorId: admin?.id || 'admin-001',
          operatorName: admin?.name || '管理员',
          totalProfit: 0,
          totalLoss: 0,
          totalDiffAmount: 0,
        };
        set((s) => ({ stocktakeOrders: [...s.stocktakeOrders, order] }));
        return order;
      },

      addStocktakeItem: (orderId, bookId, actualQty) => {
        const order = get().stocktakeOrders.find((o) => o.id === orderId);
        if (!order || order.status !== 'in_progress') return false;
        const book = get().books.find((b) => b.id === bookId);
        if (!book) return false;

        const existing = order.items.find((i) => i.bookId === bookId);
        const diff = actualQty - book.stock;
        const item: StocktakeItem = {
          bookId,
          bookTitle: book.title,
          expectedQty: book.stock,
          actualQty,
          diff,
        };

        set((s) => ({
          stocktakeOrders: s.stocktakeOrders.map((o) => {
            if (o.id !== orderId) return o;
            const newItems = existing
              ? o.items.map((i) => (i.bookId === bookId ? item : i)
              : [...o.items, item];
            return { ...o, items: newItems };
          }),
        }));
        return true;
      },

      completeStocktakeOrder: (orderId) => {
        const order = get().stocktakeOrders.find((o) => o.id === orderId);
        if (!order || order.status !== 'in_progress' || order.items.length === 0) return null;

        const admin = get().admin;
        let totalProfit = 0;
        let totalLoss = 0;
        let totalDiffAmount = 0;
        const adjustments: Array<{ type: StockMovementType; bookId: string; qty: number; reason: string }> = [];

        order.items.forEach((item) => {
          const book = get().books.find((b) => b.id === item.bookId);
          if (!book) return;
          const diff = item.diff;
          if (diff > 0) {
            totalProfit += diff;
            totalDiffAmount += diff * book.costPrice;
            adjustments.push({ type: 'adjust_in', bookId: item.bookId, qty: diff, reason: `盘点盘盈: ${order.name}` });
          } else if (diff < 0) {
            totalLoss += Math.abs(diff);
            totalDiffAmount += Math.abs(diff) * book.costPrice;
            adjustments.push({ type: 'adjust_out', bookId: item.bookId, qty: Math.abs(diff), reason: `盘点盘亏: ${order.name}` });
          }
        });

        adjustments.forEach((adj) => {
          get().addStockMovement({
            bookId: adj.bookId,
            type: adj.type,
            quantity: adj.qty,
            reason: adj.reason,
            operatorId: admin?.id || 'admin-001',
            operatorName: admin?.name || '管理员',
            orderNo: order.id,
          });
        });

        const completed: StocktakeOrder = {
          ...order,
          status: 'completed',
          completedAt: getNow(),
          totalProfit,
          totalLoss,
          totalDiffAmount: round2(totalDiffAmount),
        };

        set((s) => ({
          stocktakeOrders: s.stocktakeOrders.map((o) =>
            o.id === orderId ? completed : o
          ),
        }));
        return completed;
      },

      deleteStocktakeOrder: (orderId) => {
        const order = get().stocktakeOrders.find((o) => o.id === orderId);
        if (!order || order.status === 'completed') return false;
        set((s) => ({
          stocktakeOrders: s.stocktakeOrders.filter((o) => o.id !== orderId),
        }));
        return true;
      },

      getBookMovements: (bookId) =>
        [...get().stockMovements]
          .filter((m) => m.bookId === bookId)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),

      getSalesByBook: (bookId, days = 30) => {
        const since = new Date();
        since.setDate(since.getDate() - days);
        return get()
          .stockMovements.filter(
            (m) =>
              m.bookId === bookId &&
              m.type === 'sales_out' &&
              new Date(m.createdAt) >= since
          )
          .reduce((sum, m) => sum + m.quantity, 0);
      },

      getLowStockBooks: () => {
        const { books, suppliers } = get();
        const result: LowStockBook[] = [];

        books.forEach((book) => {
          if (book.stock < book.minStock) {
            const supplier = suppliers.find((s) => s.id === book.supplierId);
            const supplyCycleDays = supplier?.supplyCycleDays || 7;
            const sales30 = get().getSalesByBook(book.id, 30);
            const avgDailySales = round2(sales30 / 30);
            const shortage = book.minStock - book.stock;
            const suggestedQty = Math.max(
              shortage,
              Math.ceil(avgDailySales * supplyCycleDays)
            );
            const estimatedDaysToOut =
              avgDailySales > 0 ? Math.floor(book.stock / avgDailySales) : 999;

            result.push({
              book,
              shortage,
              suggestedQty: Math.ceil(suggestedQty / 5) * 5,
              avgDailySales,
              estimatedDaysToOut,
              supplierName: supplier?.name || '未知供应商',
              supplyCycleDays,
            });
          }
        });

        return result.sort((a, b) => a.estimatedDaysToOut - b.estimatedDaysToOut);
      },

      exportReplenishmentList: (supplierId) => {
        let lowStock = get().getLowStockBooks();
        if (supplierId) {
          lowStock = lowStock.filter((l) => l.book.supplierId === supplierId);
        }

        const lines = ['图书ISBN,书名,分类,当前库存,安全库存,缺货量,建议补货量,供应商,供货周期(天),日均销量'];
        lowStock.forEach((l) => {
          const category = get().categories.find((c) => c.id === l.book.categoryId);
          lines.push([
            l.book.isbn,
            l.book.title,
            category?.name || '',
            l.book.stock,
            l.book.minStock,
            l.shortage,
            l.suggestedQty,
            l.supplierName,
            l.supplyCycleDays,
            l.avgDailySales,
          ].join(','));
        });

        return lines.join('\n');
      },

      addMember: (member) => {
        const newMember: Member = {
          ...member,
          id: uid(),
          memberNo: `HY${new Date().getFullYear()}${String(get().members.length + 1).padStart(4, '0')}`,
          joinDate: todayStr,
          level: 'BRONZE',
          points: 0,
          totalSpent: 0,
          storedValue: 0,
          preferenceTags: [],
        };
        set((s) => ({ members: [...s.members, newMember] }));
      },
      updateMember: (id, data) =>
        set((s) => ({
          members: s.members.map((m) => (m.id === id ? { ...m, ...data } : m)),
        })),
      deleteMember: (id) =>
        set((s) => ({ members: s.members.filter((m) => m.id !== id) })),
      addMemberPoints: (id, points, source) =>
        set((s) => ({
          members: s.members.map((m) =>
            m.id === id ? { ...m, points: Math.max(0, m.points + points) } : m
          ),
          pointsRecords: [
            ...s.pointsRecords,
            {
              id: uid(),
              memberId: id,
              points,
              type: points >= 0 ? 'EARN' : 'SPEND',
              source,
              createdAt: getNow(),
            },
          ],
        })),
      addStoredValue: (id, amount) =>
        set((s) => ({
          members: s.members.map((m) =>
            m.id === id ? { ...m, storedValue: m.storedValue + amount } : m
          ),
        })),

      addOrder: (order) => {
        const newOrder: Order = {
          ...order,
          id: uid(),
          createdAt: getNow(),
        };
        const admin = get().admin;

        set((s) => {
          let updatedMembers = s.members;
          const newPointsRecords = [...s.pointsRecords];
          if (newOrder.memberId && newOrder.status !== 'REFUNDED') {
            const pointsEarned = Math.floor(newOrder.payAmount);
            updatedMembers = s.members.map((m) =>
              m.id === newOrder.memberId
                ? {
                    ...m,
                    totalSpent: m.totalSpent + newOrder.payAmount,
                    points: m.points + pointsEarned,
                  }
                : m
            );
            newPointsRecords.push({
              id: uid(),
              memberId: newOrder.memberId,
              points: pointsEarned,
              type: 'EARN',
              source: `订单消费${newOrder.orderNo}`,
              createdAt: getNow(),
            });
          }
          return {
            orders: [...s.orders, newOrder],
            members: updatedMembers,
            pointsRecords: newPointsRecords,
          };
        });

        if (newOrder.status !== 'REFUNDED') {
          newOrder.items.forEach((item) => {
            get().addStockMovement({
              bookId: item.bookId,
              type: 'sales_out',
              quantity: item.quantity,
              reason: '销售出库',
              operatorId: admin?.id || 'admin-001',
              operatorName: admin?.name || '管理员',
              orderNo: newOrder.orderNo,
            });
          });
        }

        return newOrder;
      },

      updateOrder: (id, data) =>
        set((s) => ({
          orders: s.orders.map((o) => (o.id === id ? { ...o, ...data } : o)),
        })),

      refundOrder: (orderId, items) => {
        const order = get().orders.find((o) => o.id === orderId);
        if (!order) return false;
        const admin = get().admin;

        items.forEach((rItem) => {
          get().addStockMovement({
            bookId: rItem.bookId,
            type: 'return_in',
            quantity: rItem.quantity,
            reason: rItem.reason || '订单退款入库',
            operatorId: admin?.id || 'admin-001',
            operatorName: admin?.name || '管理员',
            orderNo: order.orderNo,
          });
        });

        const totalQty = items.reduce((s, i) => s + i.quantity, 0);
        const allItemsQty = order.items.reduce((s, i) => s + i.quantity, 0);
        const isFullRefund = totalQty >= allItemsQty;

        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId
              ? { ...o, status: isFullRefund ? 'REFUNDED' : 'PARTIAL_REFUNDED' }
              : o
          ),
        }));
        return true;
      },

      getDashboardStats: () => {
        const { orders } = get();
        const today = new Date();
        const todayISO = formatDate(today);
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayISO = formatDate(yesterday);

        const todayOrders = getEffectiveOrders(
          orders.filter((o) => formatDate(new Date(o.createdAt)) === todayISO)
        );
        const yesterdayOrders = getEffectiveOrders(
          orders.filter((o) => formatDate(new Date(o.createdAt)) === yesterdayISO)
        );

        const todayRevenue = round2(todayOrders.reduce((s, o) => s + o.payAmount, 0));
        const todayBooks = todayOrders.reduce(
          (s, o) => s + o.items.reduce((ss, i) => ss + i.quantity, 0),
          0
        );
        const todayOrdersCount = todayOrders.length;
        const avgOrderValue = todayOrdersCount > 0 ? round2(todayRevenue / todayOrdersCount) : 0;

        const memberRevenue = round2(
          todayOrders.filter((o) => o.memberId).reduce((s, o) => s + o.payAmount, 0)
        );
        const memberSpendRatio = todayRevenue > 0 ? round2(memberRevenue / todayRevenue) : 0;

        const yesterdayRevenue = round2(
          yesterdayOrders.reduce((s, o) => s + o.payAmount, 0)
        );

        return {
          todayRevenue,
          todayBooks,
          todayOrders: todayOrdersCount,
          avgOrderValue,
          memberSpendRatio,
          yesterdayRevenue,
        };
      },

      getSalesTrend: (months = 6) => {
        const { orders } = get();
        const result: Array<{
          month: string;
          monthLabel: string;
          revenue: number;
          orders: number;
          books: number;
          lastYearRevenue: number;
          lastYearOrders: number;
        }> = [];

        const now = new Date();
        for (let i = months - 1; i >= 0; i--) {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
          const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
          const monthLabel = `${d.getMonth() + 1}月`;
          const lastYearD = new Date(d.getFullYear() - 1, d.getMonth(), 1);
          const lastYearMonth = `${lastYearD.getFullYear()}-${String(lastYearD.getMonth() + 1).padStart(2, '0')}`;

          const monthOrders = getEffectiveOrders(
            orders.filter((o) => {
              const od = new Date(o.createdAt);
              return `${od.getFullYear()}-${String(od.getMonth() + 1).padStart(2, '0')}` === monthStr;
            })
          );
          const lastYearOrders = getEffectiveOrders(
            orders.filter((o) => {
              const od = new Date(o.createdAt);
              return `${od.getFullYear()}-${String(od.getMonth() + 1).padStart(2, '0')}` === lastYearMonth;
            })
          );

          result.push({
            month: monthStr,
            monthLabel,
            revenue: round2(monthOrders.reduce((s, o) => s + o.payAmount, 0)),
            orders: monthOrders.length,
            books: monthOrders.reduce((s, o) => s + o.items.reduce((ss, i) => ss + i.quantity, 0), 0),
            lastYearRevenue: round2(lastYearOrders.reduce((s, o) => s + o.payAmount, 0)),
            lastYearOrders: lastYearOrders.length,
          });
        }
        return result;
      },

      getTopBooks: (limit = 10, days = 30) => {
        const { orders, books, categories } = get();
        const since = new Date();
        since.setDate(since.getDate() - days);

        const bookSales = new Map<string, { quantity: number; revenue: number }>();

        getEffectiveOrders(orders)
          .filter((o) => new Date(o.createdAt) >= since)
          .forEach((o) => {
            o.items.forEach((item) => {
              const existing = bookSales.get(item.bookId) || { quantity: 0, revenue: 0 };
              bookSales.set(item.bookId, {
                quantity: existing.quantity + item.quantity,
                revenue: round2(existing.revenue + item.subtotal),
              });
            });
          });

        const ranked = Array.from(bookSales.entries())
          .map(([bookId, stats]) => {
            const book = books.find((b) => b.id === bookId);
            const category = categories.find((c) => c.id === book?.categoryId);
            return {
              bookId,
              title: book?.title || '未知图书',
              author: book?.author || '',
              isbn: book?.isbn || '',
              quantity: stats.quantity,
              revenue: stats.revenue,
              categoryName: category?.name || '',
            };
          })
          .sort((a, b) => b.quantity - a.quantity)
          .slice(0, limit)
          .map((item, idx) => ({ ...item, rank: idx + 1 }));

        return ranked;
      },

      getMemberAnalysis: () => {
        const { members, orders } = get();
        const totalMembers = members.length;
        const effectiveOrders = getEffectiveOrders(orders);

        const levels: MemberLevel[] = ['BRONZE', 'SILVER', 'GOLD', 'PLATINUM'];
        const levelDistribution = levels.map((level) => {
          const count = members.filter((m) => m.level === level).length;
          return {
            level,
            levelName: MEMBER_LEVEL_LABELS[level],
            count,
            ratio: totalMembers > 0 ? round2(count / totalMembers) : 0,
          };
        });

        const memberOrderCounts = new Map<string, number>();
        effectiveOrders.forEach((o) => {
          if (o.memberId) {
            memberOrderCounts.set(o.memberId, (memberOrderCounts.get(o.memberId) || 0) + 1);
          }
        });

        const membersWithOrder = memberOrderCounts.size;
        const repeatMembers = Array.from(memberOrderCounts.values()).filter((c) => c >= 2).length;
        const repeatPurchaseRate = membersWithOrder > 0 ? round2(repeatMembers / membersWithOrder) : 0;

        const totalOrderCount = effectiveOrders.filter((o) => o.memberId).length;
        const avgPurchaseFrequency = membersWithOrder > 0 ? round2(totalOrderCount / membersWithOrder) : 0;

        const totalConsumption = round2(
          members.reduce((s, m) => s + m.totalSpent, 0)
        );

        const now = new Date();
        const thisMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        const newMembersThisMonth = members.filter((m) => {
          const jd = new Date(m.joinDate);
          return `${jd.getFullYear()}-${String(jd.getMonth() + 1).padStart(2, '0')}` === thisMonthStr;
        }).length;

        return {
          totalMembers,
          levelDistribution,
          repeatPurchaseRate,
          avgPurchaseFrequency,
          totalConsumption,
          newMembersThisMonth,
          membersWithOrder,
        };
      },

      getEventStats: () => {
        const { events, eventRegistrations } = get();
        const totalEvents = events.length;

        const now = new Date();
        const thisMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        const thisMonthEvents = events.filter((e) => {
          const d = new Date(e.date);
          return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` === thisMonthStr;
        }).length;

        const totalRegistrations = eventRegistrations.length;
        const totalCheckins = eventRegistrations.filter((r) => r.checkedIn).length;
        const conversionRate = totalRegistrations > 0 ? round2(totalCheckins / totalRegistrations) : 0;

        let totalFeeRevenue = 0;
        events.forEach((e) => {
          if (e.fee > 0) {
            const paidCount = eventRegistrations.filter(
              (r) => r.eventId === e.id && r.checkedIn
            ).length;
            totalFeeRevenue += paidCount * e.fee;
          }
        });

        const thisMonthRegistrations = eventRegistrations.filter((r) => {
          const d = new Date(r.registeredAt);
          return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` === thisMonthStr;
        }).length;
        const thisMonthCheckins = eventRegistrations.filter((r) => {
          if (!r.checkedInAt) return false;
          const d = new Date(r.checkedInAt);
          return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` === thisMonthStr;
        }).length;

        return {
          totalEvents,
          thisMonthEvents,
          totalRegistrations,
          totalCheckins,
          totalFeeRevenue: round2(totalFeeRevenue),
          conversionRate,
          thisMonthRegistrations,
          thisMonthCheckins,
        };
      },

      filterOrders: (params) => {
        let result = [...get().orders];

        if (params.excludeRefunded) {
          result = result.filter((o) => o.status !== 'REFUNDED');
        }
        if (params.status) {
          result = result.filter((o) => o.status === params.status);
        }
        if (params.startDate) {
          result = result.filter((o) => new Date(o.createdAt) >= new Date(params.startDate!));
        }
        if (params.endDate) {
          const end = new Date(params.endDate);
          end.setHours(23, 59, 59, 999);
          result = result.filter((o) => new Date(o.createdAt) <= end);
        }
        if (params.payMethod) {
          result = result.filter((o) => o.payMethod === params.payMethod);
        }
        if (params.categoryId) {
          result = result.filter((o) =>
            o.items.some((item) => {
              const book = get().books.find((b) => b.id === item.bookId);
              return book?.categoryId === params.categoryId;
            })
          );
        }

        return result.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      },

      getOrderDetails: (orderIds) =>
        get().orders.filter((o) => orderIds.includes(o.id)),

      addCoupon: (coupon) =>
        set((s) => ({
          coupons: [...s.coupons, { ...coupon, id: uid() }],
        })),
      useCoupon: (couponId) =>
        set((s) => ({
          coupons: s.coupons.map((c) =>
            c.id === couponId ? { ...c, used: true } : c
          ),
        })),

      addBorrowRecord: (record) =>
        set((s) => ({
          borrowRecords: [...s.borrowRecords, { ...record, id: uid() }],
        })),
      returnBook: (borrowId, overdueFee = 0) =>
        set((s) => ({
          borrowRecords: s.borrowRecords.map((br) =>
            br.id === borrowId
              ? { ...br, status: 'RETURNED', returnDate: todayStr, overdueFee }
              : br
          ),
        })),

      addEvent: (event) =>
        set((s) => ({
          events: [
            ...s.events,
            { ...event, id: uid(), createdAt: getNow(), currentParticipants: 0 } as EventItem,
          ],
        })),
      updateEvent: (id, data) =>
        set((s) => ({
          events: s.events.map((e) => (e.id === id ? { ...e, ...data } : e)),
        })),
      deleteEvent: (id) =>
        set((s) => ({ events: s.events.filter((e) => e.id !== id) })),
      cancelEvent: (id) =>
        set((s) => ({
          events: s.events.map((e) =>
            e.id === id ? { ...e, status: 'CANCELLED' } : e
          ),
        })),
      registerEvent: (eventId, memberId, memberName) =>
        set((s) => {
          const event = s.events.find((e) => e.id === eventId);
          if (!event || event.currentParticipants >= event.maxParticipants) return s;
          const existing = s.eventRegistrations.find(
            (r) => r.eventId === eventId && r.memberId === memberId
          );
          if (existing) return s;
          const eventTitle = event.title;
          return {
            events: s.events.map((e) =>
              e.id === eventId
                ? { ...e, currentParticipants: e.currentParticipants + 1 }
                : e
            ),
            eventRegistrations: [
              ...s.eventRegistrations,
              {
                id: uid(),
                eventId,
                eventTitle,
                memberId,
                memberName,
                registeredAt: getNow(),
                checkedIn: false,
              },
            ],
          };
        }),
      checkInEvent: (registrationId) =>
        set((s) => ({
          eventRegistrations: s.eventRegistrations.map((r) =>
            r.id === registrationId
              ? { ...r, checkedIn: true, checkedInAt: getNow() }
              : r
          ),
        })),
      checkInByCode: (eventId, code) => {
        const reg = get().eventRegistrations.find(
          (r) => r.eventId === eventId && (r.memberId === code || r.memberName.includes(code))
        );
        if (!reg) return { success: false, message: '未找到预约记录' };
        if (reg.checkedIn) return { success: false, message: '已签到，请勿重复签到' };
        get().checkInEvent(reg.id);
        return { success: true, message: `签到成功：${reg.memberName}` };
      },
      getEventRegistrations: (eventId) =>
        get().eventRegistrations.filter((r) => r.eventId === eventId),

      addCartItem: (book, quantity = 1) =>
        set((s) => {
          const existing = s.cartItems.find((c) => c.bookId === book.id);
          if (existing) {
            return {
              cartItems: s.cartItems.map((c) =>
                c.bookId === book.id
                  ? { ...c, quantity: Math.min(c.quantity + quantity, book.stock) }
                  : c
              ),
            };
          }
          return {
            cartItems: [
              ...s.cartItems,
              {
                bookId: book.id,
                bookTitle: book.title,
                price: book.price,
                quantity: Math.min(quantity, book.stock),
                isbn: book.isbn,
                coverUrl: book.coverUrl,
              },
            ],
          };
        }),
      removeCartItem: (bookId) =>
        set((s) => ({ cartItems: s.cartItems.filter((c) => c.bookId !== bookId) })),
      updateCartItemQuantity: (bookId, quantity) =>
        set((s) => ({
          cartItems:
            quantity <= 0
              ? s.cartItems.filter((c) => c.bookId !== bookId)
              : s.cartItems.map((c) =>
                  c.bookId === bookId ? { ...c, quantity } : c
                ),
        })),
      clearCart: () => set({ cartItems: [] }),
      setCurrentMember: (member) => set({ currentMember: member }),

      redeemPoints: (memberId, redeemItemId) => {
        const member = get().members.find((m) => m.id === memberId);
        const item = get().redeemItems.find((r) => r.id === redeemItemId);
        if (!member || !item) return false;
        if (member.points < item.pointsRequired) return false;
        if (item.stock <= 0) return false;

        set((s) => ({
          members: s.members.map((m) =>
            m.id === memberId ? { ...m, points: m.points - item.pointsRequired } : m
          ),
          redeemItems: s.redeemItems.map((r) =>
            r.id === redeemItemId ? { ...r, stock: r.stock - 1 } : r
          ),
          pointsRecords: [
            ...s.pointsRecords,
            {
              id: uid(),
              memberId,
              points: -item.pointsRequired,
              type: 'SPEND',
              source: `积分兑换：${item.name}`,
              createdAt: getNow(),
            },
          ],
        }));
        return true;
      },
    }),
    {
      name: 'bookstore-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        books: state.books,
        stockMovements: state.stockMovements,
        stocktakeOrders: state.stocktakeOrders,
        members: state.members,
        orders: state.orders,
        pointsRecords: state.pointsRecords,
        coupons: state.coupons,
        borrowRecords: state.borrowRecords,
        events: state.events,
        eventRegistrations: state.eventRegistrations,
        redeemItems: state.redeemItems,
      }),
    }
  )
);