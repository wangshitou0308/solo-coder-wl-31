## 1. 架构设计

```mermaid
graph TD
    Client["前端 React 应用"] --> Router["React Router 路由"]
    Router --> Pages["页面组件层"]
    Pages --> Components["可复用组件"]
    Pages --> Store["Zustand 状态管理"]
    Store --> API["API 服务层"]
    API --> Express["Express 后端服务"]
    Express --> Services["业务逻辑层"]
    Services --> MockDB["Mock 数据层"]
    
    Style["Tailwind CSS 设计系统"] --> Components
    Icons["Lucide React 图标"] --> Components
```

## 2. 技术描述

- **前端**：React@18 + TypeScript + Vite
- **后端**：Express@4 + TypeScript
- **样式方案**：Tailwind CSS@3 + CSS 变量主题系统
- **状态管理**：Zustand
- **路由**：React Router DOM@6
- **图标库**：Lucide React
- **图表**：Recharts（React 图表库）
- **数据持久化**：前端 localStorage + 后端内存 Mock 数据
- **初始化工具**：vite-init

## 3. 路由定义

| 路由路径 | 页面名称 | 权限说明 |
|----------|----------|----------|
| `/login` | 登录页 | 公开 |
| `/` | 数据看板 | 需登录 |
| `/inventory` | 图书库存列表 | 需登录 |
| `/inventory/scan` | 扫码入库 | 需登录 |
| `/inventory/movements` | 库存变动记录 | 需登录 |
| `/inventory/alerts` | 库存预警 | 需登录 |
| `/inventory/stocktake` | 盘点管理 | 需登录 |
| `/pos` | 销售收银台 | 需登录 |
| `/pos/returns` | 退货退款 | 需登录 |
| `/pos/reports` | 销售汇总报表 | 需登录 |
| `/members` | 会员列表 | 需登录 |
| `/members/:id` | 会员档案详情 | 需登录 |
| `/members/points` | 积分管理 | 需登录 |
| `/members/borrow` | 图书借阅 | 需登录 |
| `/events` | 读书会活动列表 | 需登录 |
| `/events/calendar` | 活动日历 | 需登录 |
| `/events/:id` | 活动详情 | 需登录 |
| `/events/create` | 发起活动 | 需登录 |
| `/events/checkin` | 活动签到 | 需登录 |

## 4. 数据模型

### 4.1 ER 图

```mermaid
erDiagram
    BOOK ||--o{ INVENTORY_MOVEMENT : "产生"
    BOOK ||--o{ ORDER_ITEM : "包含"
    BOOK ||--o{ BORROW_RECORD : "被借阅"
    CATEGORY ||--o{ BOOK : "分类"
    SUPPLIER ||--o{ BOOK : "供应"
    MEMBER ||--o{ ORDER : "下单"
    MEMBER ||--o{ POINTS_RECORD : "产生"
    MEMBER ||--o{ BORROW_RECORD : "借阅"
    MEMBER ||--o{ EVENT_REGISTRATION : "预约"
    MEMBER ||--o{ COUPON : "持有"
    ORDER ||--o{ ORDER_ITEM : "包含"
    ORDER ||--o{ PAYMENT : "支付"
    EVENT ||--o{ EVENT_REGISTRATION : "被预约"
    EVENT ||--o{ EVENT_CHECKIN : "产生"

    BOOK {
        string id PK
        string isbn
        string title
        string author
        string publisher
        string categoryId FK
        string supplierId FK
        number purchasePrice
        number sellingPrice
        number discount
        string shelfLocation
        number stock
        number safetyStock
        boolean borrowable
        string coverUrl
        date createdAt
    }

    CATEGORY {
        string id PK
        string name
        string description
    }

    SUPPLIER {
        string id PK
        string name
        string contact
        string phone
    }

    INVENTORY_MOVEMENT {
        string id PK
        string bookId FK
        string type
        number quantity
        number stockBefore
        number stockAfter
        string operator
        string remark
        date createdAt
    }

    MEMBER {
        string id PK
        string memberNo
        string name
        string phone
        string email
        date birthday
        string level
        number totalSpent
        number points
        number storedValue
        string[] preferenceTags
        date joinDate
    }

    ORDER {
        string id PK
        string orderNo
        string memberId FK
        number totalAmount
        number discountAmount
        number couponAmount
        number payAmount
        string status
        date createdAt
    }

    ORDER_ITEM {
        string id PK
        string orderId FK
        string bookId FK
        number quantity
        number unitPrice
        number subtotal
    }

    PAYMENT {
        string id PK
        string orderId FK
        string method
        number amount
        string status
        date paidAt
    }

    POINTS_RECORD {
        string id PK
        string memberId FK
        number points
        string type
        string source
        date createdAt
    }

    COUPON {
        string id PK
        string memberId FK
        string name
        number discountValue
        string type
        date validFrom
        date validTo
        boolean used
    }

    BORROW_RECORD {
        string id PK
        string memberId FK
        string bookId FK
        number deposit
        date borrowDate
        date dueDate
        date returnDate
        number overdueFee
        string status
    }

    EVENT {
        string id PK
        string title
        string theme
        string bookId FK
        date startTime
        date endTime
        string location
        number capacity
        number fee
        string description
        string summary
        string[] photos
        string status
        date createdAt
    }

    EVENT_REGISTRATION {
        string id PK
        string eventId FK
        string memberId FK
        string checkinCode
        date registeredAt
    }

    EVENT_CHECKIN {
        string id PK
        string registrationId FK
        date checkinTime
    }
```

### 4.2 TypeScript 类型定义

```typescript
// 图书
interface Book {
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

// 分类
interface Category {
  id: string;
  name: string;
  description: string;
}

// 供应商
interface Supplier {
  id: string;
  name: string;
  contact: string;
  phone: string;
}

// 库存变动
interface InventoryMovement {
  id: string;
  bookId: string;
  type: 'IN' | 'OUT' | 'RETURN' | 'DAMAGE';
  quantity: number;
  stockBefore: number;
  stockAfter: number;
  operator: string;
  remark: string;
  createdAt: string;
}

// 会员
interface Member {
  id: string;
  memberNo: string;
  name: string;
  phone: string;
  email: string;
  birthday: string;
  level: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';
  totalSpent: number;
  points: number;
  storedValue: number;
  preferenceTags: string[];
  joinDate: string;
}

// 订单
interface Order {
  id: string;
  orderNo: string;
  memberId: string | null;
  items: OrderItem[];
  totalAmount: number;
  discountAmount: number;
  couponAmount: number;
  payAmount: number;
  status: 'PAID' | 'REFUNDED' | 'PARTIAL_REFUNDED';
  createdAt: string;
}

interface OrderItem {
  id: string;
  bookId: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

// 支付
interface Payment {
  id: string;
  orderId: string;
  method: 'CASH' | 'WECHAT' | 'ALIPAY' | 'CARD' | 'STORED';
  amount: number;
  status: 'SUCCESS' | 'FAILED';
  paidAt: string;
}

// 积分记录
interface PointsRecord {
  id: string;
  memberId: string;
  points: number;
  type: 'EARN' | 'SPEND';
  source: string;
  createdAt: string;
}

// 优惠券
interface Coupon {
  id: string;
  memberId: string;
  name: string;
  discountValue: number;
  type: 'FIXED' | 'PERCENT';
  validFrom: string;
  validTo: string;
  used: boolean;
}

// 借阅记录
interface BorrowRecord {
  id: string;
  memberId: string;
  bookId: string;
  deposit: number;
  borrowDate: string;
  dueDate: string;
  returnDate: string | null;
  overdueFee: number;
  status: 'BORROWED' | 'RETURNED' | 'OVERDUE';
}

// 读书会活动
interface BookEvent {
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
  status: 'DRAFT' | 'PUBLISHED' | 'ONGOING' | 'ENDED' | 'CANCELLED';
  createdAt: string;
}

interface EventRegistration {
  id: string;
  eventId: string;
  memberId: string;
  checkinCode: string;
  registeredAt: string;
}

interface EventCheckin {
  id: string;
  registrationId: string;
  checkinTime: string;
}
```

## 5. 项目结构

```
├── api/                          # 后端 Express 服务
│   ├── src/
│   │   ├── routes/               # API 路由
│   │   │   ├── books.ts
│   │   │   ├── inventory.ts
│   │   │   ├── pos.ts
│   │   │   ├── members.ts
│   │   │   └── events.ts
│   │   ├── data/                 # Mock 数据
│   │   │   └── mockData.ts
│   │   ├── services/             # 业务逻辑
│   │   └── index.ts              # Express 入口
│   └── tsconfig.json
├── src/                          # 前端 React 应用
│   ├── components/               # 可复用组件
│   │   ├── layout/               # 布局组件
│   │   ├── ui/                   # 基础 UI 组件
│   │   └── charts/               # 图表组件
│   ├── pages/                    # 页面组件
│   │   ├── Dashboard/
│   │   ├── Inventory/
│   │   ├── POS/
│   │   ├── Members/
│   │   └── Events/
│   ├── store/                    # Zustand 状态管理
│   │   └── index.ts
│   ├── types/                    # TypeScript 类型定义
│   │   └── index.ts
│   ├── utils/                    # 工具函数
│   │   └── api.ts
│   ├── hooks/                    # 自定义 Hooks
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── tailwind.config.js
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## 6. 设计系统配色

```
--color-primary: #8B5A2B;         /* 书店棕 */
--color-primary-dark: #6B4423;
--color-primary-light: #A67C52;
--color-secondary: #2F4F4F;       /* 深墨绿 */
--color-secondary-light: #3D6B6B;
--color-accent: #B8860B;          /* 墨金 */
--color-bg: #FDF8F3;              /* 米白背景 */
--color-bg-warm: #F5E6D3;         /* 羊皮纸黄 */
--color-surface: #FFFFFF;
--color-text-primary: #2C1810;
--color-text-secondary: #6B5B4F;
--color-text-muted: #9B8B7F;
--color-border: #E8DDD3;
--color-success: #3D7A5A;
--color-warning: #C77B3B;
--color-danger: #A94442;
```
