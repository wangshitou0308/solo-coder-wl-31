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

export interface StockMovement {
  id: string;
  bookId: string;
  type: 'in' | 'out' | 'adjust' | 'return' | 'damage';
  quantity: number;
  reason?: string;
  operatorId: string;
  operatorName: string;
  createdAt: string;
}

export type MemberLevel = 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';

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

interface AppState {
  admin: Admin | null;
  books: Book[];
  categories: Category[];
  suppliers: Supplier[];
  stockMovements: StockMovement[];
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
  addStockMovement: (movement: Omit<StockMovement, 'id' | 'createdAt'>) => void;
  addMember: (member: Omit<Member, 'id' | 'joinDate' | 'points' | 'totalSpent' | 'storedValue' | 'level' | 'memberNo' | 'preferenceTags'>) => void;
  updateMember: (id: string, data: Partial<Member>) => void;
  deleteMember: (id: string) => void;
  addMemberPoints: (id: string, points: number, source: string) => void;
  addStoredValue: (id: string, amount: number) => void;
  addOrder: (order: Omit<Order, 'id' | 'createdAt'>) => void;
  updateOrder: (id: string, data: Partial<Order>) => void;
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
}

const initialCategories: Category[] = [
  { id: 'cat-001', name: '文学', description: '中外文学经典' },
  { id: 'cat-002', name: '社科', description: '历史哲学社会科学' },
  { id: 'cat-003', name: '艺术', description: '绘画音乐建筑' },
  { id: 'cat-004', name: '童书', description: '绘本儿童文学' },
  { id: 'cat-005', name: '生活', description: '美食旅行养生' },
];

const initialSuppliers: Supplier[] = [
  { id: '1', name: '博库图书', contact: '张经理', phone: '13800138001' },
  { id: '2', name: '新华书店', contact: '李主任', phone: '13800138002' },
  { id: '3', name: '当当网', contact: '王主管', phone: '13800138003' },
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
  { id: 'ord-003', orderNo: 'DD202502030001', memberId: 'mem-006', memberName: '赵海涛', items: [{ id: 'oi-004', bookId: 'book-009', bookTitle: '艺术的故事', price: 224.00, quantity: 1, subtotal: 224.00 }], totalAmount: 224.00, discountAmount: 22.40, couponAmount: 30.00, payAmount: 171.60, status: 'PAID', payMethod: 'CARD', createdAt: '2025-02-03T09:50:00Z' },
  { id: 'ord-004', orderNo: 'DD202502050001', memberId: 'mem-013', memberName: '杨丽娜', items: [{ id: 'oi-005', bookId: 'book-002', bookTitle: '百年孤独', price: 46.75, quantity: 1, subtotal: 46.75 }], totalAmount: 185.85, discountAmount: 27.88, couponAmount: 50.00, payAmount: 107.97, status: 'PAID', payMethod: 'STORED', createdAt: '2025-02-05T13:45:00Z' },
  { id: 'ord-005', orderNo: 'DD202502060001', memberId: 'mem-010', memberName: '郑浩然', items: [{ id: 'oi-006', bookId: 'book-006', bookTitle: '人类简史', price: 57.80, quantity: 1, subtotal: 57.80 }], totalAmount: 78.40, discountAmount: 7.84, couponAmount: 15.00, payAmount: 55.56, status: 'PAID', payMethod: 'WECHAT', createdAt: '2025-02-06T11:20:00Z' },
  { id: 'ord-006', orderNo: 'DD202502100001', memberId: 'mem-001', memberName: '张文静', items: [{ id: 'oi-007', bookId: 'book-003', bookTitle: '红楼梦', price: 33.15, quantity: 2, subtotal: 66.30 }], totalAmount: 66.30, discountAmount: 9.95, couponAmount: 20.00, payAmount: 36.35, status: 'PAID', payMethod: 'CASH', createdAt: '2025-02-10T10:05:00Z' },
  { id: 'ord-007', orderNo: 'DD202502120001', memberName: '散客', items: [{ id: 'oi-008', bookId: 'book-011', bookTitle: '猜猜我有多爱你', price: 32.80, quantity: 2, subtotal: 65.60 }], totalAmount: 65.60, discountAmount: 0, couponAmount: 0, payAmount: 65.60, status: 'PAID', payMethod: 'CASH', createdAt: '2025-02-12T15:20:00Z' },
  { id: 'ord-008', orderNo: 'DD202502130001', memberId: 'mem-015', memberName: '何美玲', items: [{ id: 'oi-009', bookId: 'book-015', bookTitle: '断舍离', price: 39.80, quantity: 1, subtotal: 39.80 }], totalAmount: 39.80, discountAmount: 3.98, couponAmount: 0, payAmount: 35.82, status: 'PAID', payMethod: 'ALIPAY', createdAt: '2025-02-13T11:30:00Z' },
  { id: 'ord-009', orderNo: 'DD202502140001', memberId: 'mem-004', memberName: '陈思远', items: [{ id: 'oi-010', bookId: 'book-007', bookTitle: '未来简史', price: 61.20, quantity: 1, subtotal: 61.20 }], totalAmount: 61.20, discountAmount: 6.12, couponAmount: 0, payAmount: 55.08, status: 'REFUNDED', payMethod: 'WECHAT', createdAt: '2025-02-14T09:15:00Z' },
];

const initialPointsRecords: PointsRecord[] = [
  { id: 'pr-001', memberId: 'mem-001', points: 116, type: 'EARN', source: '订单消费 DD202502010001', createdAt: '2025-02-01T10:35:00Z' },
  { id: 'pr-002', memberId: 'mem-002', points: 60, type: 'EARN', source: '订单消费 DD202502020001', createdAt: '2025-02-02T14:25:00Z' },
  { id: 'pr-003', memberId: 'mem-006', points: 171, type: 'EARN', source: '订单消费 DD202502030001', createdAt: '2025-02-03T09:55:00Z' },
  { id: 'pr-004', memberId: 'mem-013', points: 500, type: 'EARN', source: '会员升级奖励', createdAt: '2025-02-04T12:00:00Z' },
  { id: 'pr-005', memberId: 'mem-013', points: 200, type: 'SPEND', source: '积分兑换优惠券', createdAt: '2025-02-09T14:00:00Z' },
  { id: 'pr-006', memberId: 'mem-001', points: 36, type: 'EARN', source: '订单消费 DD202502100001', createdAt: '2025-02-10T10:10:00Z' },
  { id: 'pr-007', memberId: 'mem-010', points: 100, type: 'SPEND', source: '积分兑换礼品', createdAt: '2025-02-17T10:30:00Z' },
  { id: 'pr-008', memberId: 'mem-001', points: 50, type: 'EARN', source: '参与读书会活动', createdAt: '2025-02-16T15:00:00Z' },
  { id: 'pr-009', memberId: 'mem-003', points: 50, type: 'EARN', source: '参与读书会活动', createdAt: '2025-02-16T15:00:00Z' },
  { id: 'pr-010', memberId: 'mem-002', points: 50, type: 'EARN', source: '参与读书会活动', createdAt: '2025-02-18T14:00:00Z' },
];

const initialCoupons: Coupon[] = [
  { id: 'cp-001', memberId: 'mem-001', name: '满100减20优惠券', discountValue: 20, type: 'FIXED', validFrom: '2025-01-15', validTo: '2025-03-15', used: true },
  { id: 'cp-002', memberId: 'mem-001', name: '新购书9折券', discountValue: 10, type: 'PERCENT', validFrom: '2025-02-01', validTo: '2025-04-30', used: false },
  { id: 'cp-003', memberId: 'mem-003', name: '会员专享满80减10', discountValue: 10, type: 'FIXED', validFrom: '2025-01-20', validTo: '2025-03-20', used: true },
  { id: 'cp-004', memberId: 'mem-006', name: '铂金会员满200减30', discountValue: 30, type: 'FIXED', validFrom: '2025-01-01', validTo: '2025-12-31', used: true },
  { id: 'cp-005', memberId: 'mem-006', name: '艺术图书8折券', discountValue: 20, type: 'PERCENT', validFrom: '2025-02-01', validTo: '2025-03-31', used: false },
  { id: 'cp-006', memberId: 'mem-002', name: '社科精选85折券', discountValue: 15, type: 'PERCENT', validFrom: '2025-02-10', validTo: '2025-05-10', used: false },
  { id: 'cp-007', memberId: 'mem-009', name: '童书满100减15', discountValue: 15, type: 'FIXED', validFrom: '2025-02-01', validTo: '2025-06-01', used: false },
  { id: 'cp-008', memberId: 'mem-010', name: '满150减25优惠券', discountValue: 25, type: 'FIXED', validFrom: '2025-01-25', validTo: '2025-03-25', used: true },
];

const initialBorrowRecords: BorrowRecord[] = [
  { id: 'br-001', memberId: 'mem-001', memberName: '张文静', bookId: 'book-002', bookTitle: '百年孤独', deposit: 60.00, borrowDate: '2025-01-20', dueDate: '2025-02-20', returnDate: '2025-02-15', overdueFee: 0, status: 'RETURNED' },
  { id: 'br-002', memberId: 'mem-003', memberName: '王雨萱', bookId: 'book-010', bookTitle: '写给大家的西方美术史', deposit: 50.00, borrowDate: '2025-01-25', dueDate: '2025-02-25', returnDate: null, overdueFee: 0, status: 'BORROWED' },
  { id: 'br-003', memberId: 'mem-006', memberName: '赵海涛', bookId: 'book-009', bookTitle: '艺术的故事', deposit: 300.00, borrowDate: '2025-01-10', dueDate: '2025-02-10', returnDate: null, overdueFee: 30.00, status: 'OVERDUE' },
  { id: 'br-004', memberId: 'mem-002', memberName: '李明远', bookId: 'book-006', bookTitle: '人类简史', deposit: 70.00, borrowDate: '2025-02-01', dueDate: '2025-03-01', returnDate: '2025-02-20', overdueFee: 0, status: 'RETURNED' },
  { id: 'br-005', memberId: 'mem-013', memberName: '杨丽娜', bookId: 'book-003', bookTitle: '红楼梦', deposit: 60.00, borrowDate: '2025-02-05', dueDate: '2025-03-05', returnDate: null, overdueFee: 0, status: 'BORROWED' },
  { id: 'br-006', memberId: 'mem-004', memberName: '陈思远', bookId: 'book-007', bookTitle: '未来简史', deposit: 100.00, borrowDate: '2025-01-15', dueDate: '2025-02-15', returnDate: null, overdueFee: 20.00, status: 'OVERDUE' },
  { id: 'br-007', memberId: 'mem-015', memberName: '何美玲', bookId: 'book-014', bookTitle: '随园食单', deposit: 40.00, borrowDate: '2025-02-10', dueDate: '2025-03-10', returnDate: '2025-02-22', overdueFee: 0, status: 'RETURNED' },
  { id: 'br-008', memberId: 'mem-009', memberName: '吴雅琴', bookId: 'book-015', bookTitle: '断舍离', deposit: 40.00, borrowDate: '2025-02-12', dueDate: '2025-03-12', returnDate: null, overdueFee: 0, status: 'BORROWED' },
  { id: 'br-009', memberId: 'mem-005', memberName: '刘梦瑶', bookId: 'book-013', bookTitle: '夏洛的网', deposit: 30.00, borrowDate: '2025-02-08', dueDate: '2025-03-08', returnDate: null, overdueFee: 0, status: 'BORROWED' },
  { id: 'br-010', memberId: 'mem-010', memberName: '郑浩然', bookId: 'book-008', bookTitle: '万历十五年', deposit: 70.00, borrowDate: '2025-02-14', dueDate: '2025-03-14', returnDate: null, overdueFee: 0, status: 'BORROWED' },
];

const initialEvents: EventItem[] = [
  { id: 'evt-001', title: '《活着》读书会：生命的意义', description: '共读余华经典作品《活着》，探讨苦难与生命的价值。', theme: '文学经典共读', date: '2025-01-18', time: '14:00', location: '书店二楼阅读区', maxParticipants: 20, currentParticipants: 18, host: '店长小王', status: 'ENDED', createdAt: '2025-01-05', startTime: '2025-01-18T14:00:00', endTime: '2025-01-18T16:30:00', capacity: 20, fee: 0, bookTitle: '活着', bookAuthor: '余华', bannerColor: 'from-primary/80 to-primary-dark', photos: [], summary: '本次读书会共18位书友参与，大家围绕福贵的一生展开了热烈讨论，从苦难哲学谈到生命韧性，不少书友分享了自己的人生感悟。活动最后评选出3位最佳分享者并赠出书店书签。' },
  { id: 'evt-002', title: '人类简史：从动物到上帝', description: '共读尤瓦尔·赫拉利的《人类简史》。', theme: '历史人文', date: '2025-01-25', time: '14:00', location: '书店二楼阅读区', maxParticipants: 25, currentParticipants: 22, host: '李明远', status: 'ENDED', createdAt: '2025-01-10', startTime: '2025-01-25T14:00:00', endTime: '2025-01-25T17:00:00', capacity: 25, fee: 0, bookTitle: '人类简史', bookAuthor: '尤瓦尔·赫拉利', bannerColor: 'from-secondary/80 to-secondary-light', photos: [], summary: '' },
  { id: 'evt-003', title: '亲子绘本共读', description: '专为3-6岁儿童设计的亲子绘本共读活动。', theme: '亲子阅读', date: '2025-02-01', time: '10:00', location: '书店一楼儿童区', maxParticipants: 15, currentParticipants: 12, host: '刘梦瑶', status: 'ENDED', createdAt: '2025-01-15', startTime: '2025-02-01T10:00:00', endTime: '2025-02-01T11:30:00', capacity: 15, fee: 0, bookTitle: '猜猜我有多爱你', bookAuthor: '山姆·麦克布雷尼', bannerColor: 'from-accent/70 to-primary-light', photos: [], summary: '' },
  { id: 'evt-004', title: '三体科幻沙龙', description: '刘慈欣《三体》系列深度研讨。', theme: '科幻文学', date: '2025-02-08', time: '14:00', location: '书店二楼阅读区', maxParticipants: 30, currentParticipants: 28, host: '周子豪', status: 'ENDED', createdAt: '2025-01-20', startTime: '2025-02-08T14:00:00', endTime: '2025-02-08T17:30:00', capacity: 30, fee: 10, bookTitle: '三体', bookAuthor: '刘慈欣', bannerColor: 'from-secondary/70 to-ink-secondary', photos: [], summary: '' },
  { id: 'evt-005', title: '艺术入门：如何欣赏西方绘画', description: '从文艺复兴到印象派，领略西方美术史。', theme: '艺术欣赏', date: '2025-02-15', time: '14:00', location: '书店二楼艺术区', maxParticipants: 20, currentParticipants: 3, host: '王雨萱', status: 'PUBLISHED', createdAt: '2025-02-01', startTime: '2025-02-15T14:00:00', endTime: '2025-02-15T16:30:00', capacity: 20, fee: 30, bookTitle: '艺术的故事', bookAuthor: '贡布里希', bannerColor: 'from-primary/70 to-accent/60', photos: [], summary: '' },
  { id: 'evt-006', title: '平凡的世界：不平凡的人生', description: '路遥茅盾文学奖作品共读。', theme: '当代文学', date: '2025-02-22', time: '14:00', location: '书店二楼阅读区', maxParticipants: 25, currentParticipants: 2, host: '张文静', status: 'PUBLISHED', createdAt: '2025-02-05', startTime: '2025-02-22T14:00:00', endTime: '2025-02-22T16:30:00', capacity: 25, fee: 0, bookTitle: '平凡的世界', bookAuthor: '路遥', bannerColor: 'from-secondary-light/70 to-primary/60', photos: [], summary: '' },
  { id: 'evt-007', title: '长安的荔枝：大唐官场现形记', description: '马伯庸力作共读。', theme: '历史小说', date: '2025-03-01', time: '14:00', location: '书店二楼阅读区', maxParticipants: 25, currentParticipants: 0, status: 'PUBLISHED', createdAt: '2025-02-10', startTime: '2025-03-01T14:00:00', endTime: '2025-03-01T16:30:00', capacity: 25, fee: 20, bookTitle: '长安的荔枝', bookAuthor: '马伯庸', bannerColor: 'from-accent/60 to-secondary/70', photos: [], summary: '' },
];

const initialEventRegistrations: EventRegistration[] = [
  { id: 'er-001', eventId: 'evt-001', eventTitle: '《活着》读书会：生命的意义', memberId: 'mem-001', memberName: '张文静', registeredAt: '2025-01-10T09:00:00Z', checkedIn: true, checkedInAt: '2025-01-18T13:50:00Z' },
  { id: 'er-002', eventId: 'evt-001', eventTitle: '《活着》读书会：生命的意义', memberId: 'mem-003', memberName: '王雨萱', registeredAt: '2025-01-10T10:30:00Z', checkedIn: true, checkedInAt: '2025-01-18T13:55:00Z' },
  { id: 'er-003', eventId: 'evt-001', eventTitle: '《活着》读书会：生命的意义', memberId: 'mem-006', memberName: '赵海涛', registeredAt: '2025-01-11T11:00:00Z', checkedIn: true, checkedInAt: '2025-01-18T14:05:00Z' },
  { id: 'er-004', eventId: 'evt-001', eventTitle: '《活着》读书会：生命的意义', memberId: 'mem-013', memberName: '杨丽娜', registeredAt: '2025-01-12T14:00:00Z', checkedIn: true, checkedInAt: '2025-01-18T14:10:00Z' },
  { id: 'er-005', eventId: 'evt-002', eventTitle: '人类简史：从动物到上帝', memberId: 'mem-002', memberName: '李明远', registeredAt: '2025-01-15T10:00:00Z', checkedIn: true, checkedInAt: '2025-01-25T13:45:00Z' },
  { id: 'er-006', eventId: 'evt-002', eventTitle: '人类简史：从动物到上帝', memberId: 'mem-010', memberName: '郑浩然', registeredAt: '2025-01-17T09:00:00Z', checkedIn: true, checkedInAt: '2025-01-25T14:00:00Z' },
  { id: 'er-007', eventId: 'evt-005', eventTitle: '艺术入门：如何欣赏西方绘画', memberId: 'mem-003', memberName: '王雨萱', registeredAt: '2025-02-05T10:00:00Z', checkedIn: false },
  { id: 'er-008', eventId: 'evt-005', eventTitle: '艺术入门：如何欣赏西方绘画', memberId: 'mem-013', memberName: '杨丽娜', registeredAt: '2025-02-06T11:30:00Z', checkedIn: false },
  { id: 'er-009', eventId: 'evt-006', eventTitle: '平凡的世界：不平凡的人生', memberId: 'mem-001', memberName: '张文静', registeredAt: '2025-02-10T10:00:00Z', checkedIn: false },
];

const initialRedeemItems: RedeemItem[] = [
  { id: 'ri-001', name: '满100减10优惠券', description: '全场图书通用，满100元可用', pointsRequired: 100, type: 'COUPON', discountValue: 10, discountType: 'FIXED', stock: 100 },
  { id: 'ri-002', name: '满200减30优惠券', description: '全场图书通用，满200元可用', pointsRequired: 250, type: 'COUPON', discountValue: 30, discountType: 'FIXED', stock: 50 },
  { id: 'ri-003', name: '9折优惠券', description: '全场图书通用，最高优惠50元', pointsRequired: 200, type: 'COUPON', discountValue: 10, discountType: 'PERCENT', stock: 80 },
  { id: 'ri-004', name: '书店定制书签套装', description: '精美文艺书签一套5枚', pointsRequired: 300, type: 'GIFT', stock: 30 },
  { id: 'ri-005', name: '书店咖啡券', description: '可兑换任意咖啡一杯', pointsRequired: 150, type: 'GIFT', stock: 50 },
  { id: 'ri-006', name: '文学经典笔记本', description: '精装烫金笔记本', pointsRequired: 400, type: 'GIFT', stock: 20 },
];

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      admin: null,
      books: initialBooks,
      categories: initialCategories,
      suppliers: initialSuppliers,
      stockMovements: [],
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
      logout: () => set({ admin: null, cartItems: [], currentMember: null }),

      addBook: (book) => set((state) => ({
        books: [...state.books, { ...book, id: Date.now().toString(), createdAt: new Date().toISOString().split('T')[0] }]
      })),
      updateBook: (id, data) => set((state) => ({
        books: state.books.map((b) => b.id === id ? { ...b, ...data } : b)
      })),
      deleteBook: (id) => set((state) => ({
        books: state.books.filter((b) => b.id !== id)
      })),
      getBook: (id) => get().books.find((b) => b.id === id),

      addStockMovement: (movement) => set((state) => {
        const newMovement = {
          ...movement,
          id: Date.now().toString(),
          createdAt: new Date().toISOString()
        };
        const books = [...state.books];
        const bookIndex = books.findIndex((b) => b.id === movement.bookId);
        if (bookIndex !== -1) {
          const book = { ...books[bookIndex] };
          switch (movement.type) {
            case 'in':
            case 'return': book.stock += movement.quantity; break;
            case 'out':
            case 'damage': book.stock -= movement.quantity; break;
            case 'adjust': book.stock = movement.quantity; break;
          }
          books[bookIndex] = book;
        }
        return { stockMovements: [newMovement, ...state.stockMovements], books };
      }),

      addMember: (member) => set((state) => ({
        members: [...state.members, {
          ...member,
          id: Date.now().toString(),
          joinDate: new Date().toISOString().split('T')[0],
          points: 0,
          totalSpent: 0,
          storedValue: 0,
          level: 'BRONZE',
          memberNo: `HY${new Date().getFullYear()}${String(state.members.length + 1).padStart(4, '0')}`,
          preferenceTags: [],
        }]
      })),
      updateMember: (id, data) => set((state) => ({
        members: state.members.map((m) => m.id === id ? { ...m, ...data } : m)
      })),
      deleteMember: (id) => set((state) => ({
        members: state.members.filter((m) => m.id !== id)
      })),
      addMemberPoints: (id, points, source) => set((state) => {
        const newRecord: PointsRecord = {
          id: Date.now().toString(),
          memberId: id,
          points: Math.abs(points),
          type: points >= 0 ? 'EARN' : 'SPEND',
          source,
          createdAt: new Date().toISOString(),
        };
        return {
          members: state.members.map((m) => m.id === id ? { ...m, points: Math.max(0, m.points + points) } : m),
          pointsRecords: [newRecord, ...state.pointsRecords],
        };
      }),
      addStoredValue: (id, amount) => set((state) => ({
        members: state.members.map((m) => m.id === id ? { ...m, storedValue: m.storedValue + amount } : m)
      })),

      addOrder: (order) => set((state) => ({
        orders: [{ ...order, id: Date.now().toString(), createdAt: new Date().toISOString() }, ...state.orders]
      })),
      updateOrder: (id, data) => set((state) => ({
        orders: state.orders.map((o) => o.id === id ? { ...o, ...data } : o)
      })),

      addCoupon: (coupon) => set((state) => ({
        coupons: [...state.coupons, { ...coupon, id: Date.now().toString() }]
      })),
      useCoupon: (couponId) => set((state) => ({
        coupons: state.coupons.map((c) => c.id === couponId ? { ...c, used: true } : c)
      })),

      addBorrowRecord: (record) => set((state) => ({
        borrowRecords: [...state.borrowRecords, { ...record, id: Date.now().toString() }]
      })),
      returnBook: (borrowId, overdueFee = 0) => set((state) => ({
        borrowRecords: state.borrowRecords.map((r) =>
          r.id === borrowId
            ? { ...r, returnDate: new Date().toISOString().split('T')[0], overdueFee, status: 'RETURNED' }
            : r
        )
      })),

      addEvent: (event) => set((state) => ({
        events: [...state.events, {
          ...event,
          id: Date.now().toString(),
          currentParticipants: 0,
          createdAt: new Date().toISOString().split('T')[0]
        }]
      })),
      updateEvent: (id, data) => set((state) => ({
        events: state.events.map((e) => e.id === id ? { ...e, ...data } : e)
      })),
      deleteEvent: (id) => set((state) => ({
        events: state.events.filter((e) => e.id !== id)
      })),
      cancelEvent: (id) => set((state) => ({
        events: state.events.map((e) => e.id === id ? { ...e, status: 'CANCELLED' } : e)
      })),
      registerEvent: (eventId, memberId, memberName) => set((state) => {
        const events = state.events.map((e) => {
          const cap = e.capacity ?? (e as any).maxParticipants ?? 0;
          return e.id === eventId && (e.currentParticipants ?? 0) < cap
            ? { ...e, currentParticipants: (e.currentParticipants ?? 0) + 1 }
            : e;
        });
        const event = state.events.find((e) => e.id === eventId);
        const registration: EventRegistration = {
          id: Date.now().toString(),
          eventId,
          eventTitle: event?.title,
          memberId,
          memberName,
          registeredAt: new Date().toISOString(),
          checkedIn: false
        };
        return { events, eventRegistrations: [...state.eventRegistrations, registration] };
      }),
      checkInEvent: (registrationId) => set((state) => ({
        eventRegistrations: state.eventRegistrations.map((r) =>
          r.id === registrationId
            ? { ...r, checkedIn: true, checkedInAt: new Date().toISOString() }
            : r
        )
      })),
      checkInByCode: (eventId, code) => {
        const state = get();
        const generateCode = (mid: string, eid: string) => {
          const combined = `${mid}-${eid}`;
          let hash = 0;
          for (let i = 0; i < combined.length; i++) {
            hash = (hash << 5) - hash + combined.charCodeAt(i);
            hash = hash & hash;
          }
          return Math.abs(hash).toString(36).toUpperCase().slice(0, 6);
        };

        const reg = state.eventRegistrations.find(
          (r) => r.eventId === eventId && generateCode(r.memberId, r.eventId) === code
        );

        if (!reg) {
          return { success: false, message: '签到码无效，请核对后重试' };
        }
        if (reg.checkedIn) {
          return { success: false, message: `${reg.memberName} 已签到，请勿重复签到` };
        }

        set({
          eventRegistrations: state.eventRegistrations.map((r) =>
            r.id === reg.id
              ? { ...r, checkedIn: true, checkedInAt: new Date().toISOString() }
              : r
          )
        });
        return { success: true, message: `${reg.memberName} 签到成功` };
      },
      getEventRegistrations: (eventId) => {
        const state = get();
        return state.eventRegistrations.filter((r) => r.eventId === eventId);
      },

      addCartItem: (book, quantity = 1) => set((state) => {
        const existing = state.cartItems.find((item) => item.bookId === book.id);
        if (existing) {
          return {
            cartItems: state.cartItems.map((item) =>
              item.bookId === book.id ? { ...item, quantity: item.quantity + quantity } : item
            )
          };
        }
        return {
          cartItems: [...state.cartItems, {
            bookId: book.id,
            bookTitle: book.title,
            price: book.price,
            quantity,
            isbn: book.isbn,
            coverUrl: book.coverUrl
          }]
        };
      }),
      removeCartItem: (bookId) => set((state) => ({
        cartItems: state.cartItems.filter((item) => item.bookId !== bookId)
      })),
      updateCartItemQuantity: (bookId, quantity) => set((state) => ({
        cartItems: state.cartItems.map((item) =>
          item.bookId === bookId ? { ...item, quantity: Math.max(1, quantity) } : item
        )
      })),
      clearCart: () => set({ cartItems: [] }),

      setCurrentMember: (member) => set({ currentMember: member }),

      redeemPoints: (memberId, redeemItemId) => {
        const state = get();
        const member = state.members.find((m) => m.id === memberId);
        const item = state.redeemItems.find((r) => r.id === redeemItemId);
        if (!member || !item || member.points < item.pointsRequired || item.stock <= 0) {
          return false;
        }
        set((s) => {
          const pointsRecord: PointsRecord = {
            id: Date.now().toString(),
            memberId,
            points: item.pointsRequired,
            type: 'SPEND',
            source: `积分兑换：${item.name}`,
            createdAt: new Date().toISOString(),
          };
          const newCoupon: Coupon | null = item.type === 'COUPON' ? {
            id: Date.now().toString(),
            memberId,
            name: item.name,
            discountValue: item.discountValue || 0,
            type: item.discountType || 'FIXED',
            validFrom: new Date().toISOString().split('T')[0],
            validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            used: false,
          } : null;
          return {
            members: s.members.map((m) => m.id === memberId ? { ...m, points: m.points - item.pointsRequired } : m),
            redeemItems: s.redeemItems.map((r) => r.id === redeemItemId ? { ...r, stock: r.stock - 1 } : r),
            pointsRecords: [pointsRecord, ...s.pointsRecords],
            coupons: newCoupon ? [...s.coupons, newCoupon] : s.coupons,
          };
        });
        return true;
      },
    }),
    {
      name: 'bookstore-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        admin: state.admin,
        books: state.books,
        categories: state.categories,
        suppliers: state.suppliers,
        stockMovements: state.stockMovements,
        members: state.members,
        orders: state.orders,
        pointsRecords: state.pointsRecords,
        coupons: state.coupons,
        borrowRecords: state.borrowRecords,
        events: state.events,
        eventRegistrations: state.eventRegistrations,
      }),
    }
  )
);
