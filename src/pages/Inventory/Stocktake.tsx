import { useState, useMemo } from 'react';
import {
  ClipboardList,
  Plus,
  ScanLine,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  BookOpen,
  Minus,
  ArrowRightLeft,
  FileText,
  Trash2,
  ChevronRight,
} from 'lucide-react';
import { useStore } from '@/store';
import { cn } from '@/lib/utils';

interface StocktakeItem {
  bookId: string;
  expectedQty: number;
  actualQty: number;
}

interface StocktakeOrder {
  id: string;
  name: string;
  status: 'in_progress' | 'completed';
  createdAt: string;
  completedAt?: string;
  items: StocktakeItem[];
  operatorName: string;
}

const initialOrders: StocktakeOrder[] = [
  {
    id: 'st1',
    name: '2024年12月月末盘点',
    status: 'in_progress',
    createdAt: '2024-12-08T09:00:00.000Z',
    operatorName: '王店长',
    items: [
      { bookId: '1', expectedQty: 25, actualQty: 23 },
      { bookId: '2', expectedQty: 18, actualQty: 18 },
    ],
  },
  {
    id: 'st2',
    name: '2024年11月月末盘点',
    status: 'completed',
    createdAt: '2024-11-28T09:00:00.000Z',
    completedAt: '2024-11-30T18:00:00.000Z',
    operatorName: '王店长',
    items: [
      { bookId: '1', expectedQty: 30, actualQty: 28 },
      { bookId: '2', expectedQty: 20, actualQty: 20 },
      { bookId: '3', expectedQty: 8, actualQty: 5 },
    ],
  },
];

export default function Stocktake() {
  const { books, categories, addStockMovement, updateBook, admin } = useStore();
  const [orders, setOrders] = useState<StocktakeOrder[]>(initialOrders);
  const [activeOrderId, setActiveOrderId] = useState<string | null>('st1');

  const [isbn, setIsbn] = useState('');
  const [actualQty, setActualQty] = useState('');
  const [scanMessage, setScanMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const getBookInfo = (bookId: string) => books.find((b) => b.id === bookId);

  const activeOrder = useMemo(() => {
    return orders.find((o) => o.id === activeOrderId) || null;
  }, [orders, activeOrderId]);

  const diffItems = useMemo(() => {
    if (!activeOrder) return [];
    return activeOrder.items.filter((item) => item.expectedQty !== item.actualQty);
  }, [activeOrder]);

  const createNewOrder = () => {
    const newOrder: StocktakeOrder = {
      id: `st${Date.now()}`,
      name: `${new Date().toLocaleDateString('zh-CN')} 盘点单`,
      status: 'in_progress',
      createdAt: new Date().toISOString(),
      operatorName: admin?.name || '管理员',
      items: [],
    };
    setOrders((prev) => [newOrder, ...prev]);
    setActiveOrderId(newOrder.id);
  };

  const completeOrder = (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    order.items.forEach((item) => {
      if (item.expectedQty !== item.actualQty) {
        const diff = item.actualQty - item.expectedQty;
        addStockMovement({
          bookId: item.bookId,
          type: 'adjust',
          quantity: item.actualQty,
          reason: `盘点调整 - ${order.name}, 差异: ${diff > 0 ? '+' : ''}${diff}`,
          operatorId: admin?.id || '1',
          operatorName: admin?.name || '管理员',
        });
      }
    });

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, status: 'completed', completedAt: new Date().toISOString() }
          : o
      )
    );
  };

  const deleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    if (activeOrderId === orderId) {
      setActiveOrderId(null);
    }
  };

  const handleScanOrLookup = () => {
    if (!activeOrder) {
      setScanMessage({ type: 'error', text: '请先选择或创建盘点单' });
      return;
    }
    if (!isbn.trim()) {
      setScanMessage({ type: 'error', text: '请输入ISBN或扫码' });
      return;
    }

    const book = books.find((b) => b.isbn === isbn.trim());
    if (!book) {
      setScanMessage({ type: 'error', text: '未找到该图书' });
      return;
    }

    setScanMessage({
      type: 'success',
      text: `已找到：${book.title}`,
    });
  };

  const handleAddItem = () => {
    if (!activeOrder || !activeOrderId) return;
    if (!isbn.trim() || actualQty === '') {
      setScanMessage({ type: 'error', text: '请填写完整信息' });
      return;
    }

    const book = books.find((b) => b.isbn === isbn.trim());
    if (!book) {
      setScanMessage({ type: 'error', text: '未找到该图书' });
      return;
    }

    const qty = parseInt(actualQty);
    if (isNaN(qty) || qty < 0) {
      setScanMessage({ type: 'error', text: '请输入有效数量' });
      return;
    }

    const existing = activeOrder.items.find((i) => i.bookId === book.id);
    if (existing) {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === activeOrderId
            ? {
                ...o,
                items: o.items.map((i) =>
                  i.bookId === book.id ? { ...i, actualQty: qty } : i
                ),
              }
            : o
        )
      );
      setScanMessage({ type: 'success', text: `已更新：${book.title} 实盘数量` });
    } else {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === activeOrderId
            ? {
                ...o,
                items: [
                  ...o.items,
                  { bookId: book.id, expectedQty: book.stock, actualQty: qty },
                ],
              }
            : o
        )
      );
      setScanMessage({ type: 'success', text: `已添加：${book.title}` });
    }

    setIsbn('');
    setActualQty('');
    setTimeout(() => setScanMessage(null), 2500);
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
  };

  const getCategoryName = (categoryId: string) => {
    return categories.find((c) => c.id === categoryId)?.name || '-';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-ink-primary">
            盘点管理
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            创建盘点单，扫码录入实盘数据，生成差异报告
          </p>
        </div>
        <button className="btn-primary" onClick={createNewOrder}>
          <Plus className="w-4 h-4" />
          新建盘点单
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          <div className="card p-4">
            <h3 className="font-serif font-semibold text-ink-primary mb-3 flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-primary" />
              盘点单列表
            </h3>
            <div className="space-y-2">
              {orders.length === 0 ? (
                <p className="text-sm text-ink-muted text-center py-6">
                  暂无盘点单，点击上方按钮创建
                </p>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.id}
                    className={cn(
                      'p-3 rounded-lg border cursor-pointer transition-all',
                      activeOrderId === order.id
                        ? 'bg-primary/5 border-primary'
                        : 'border-border hover:border-primary/50 hover:bg-bg-warm/30'
                    )}
                    onClick={() => setActiveOrderId(order.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="min-w-0">
                        <p className="font-medium text-ink-primary truncate">
                          {order.name}
                        </p>
                        <p className="text-xs text-ink-muted mt-0.5">
                          {formatDate(order.createdAt)} · {order.operatorName}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {order.status === 'in_progress' ? (
                          <span className="badge bg-primary/10 text-primary border border-primary/20 text-xs">
                            <Clock className="w-3 h-3 mr-1" />
                            进行中
                          </span>
                        ) : (
                          <span className="badge bg-success/10 text-success border border-success/20 text-xs">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            已完成
                          </span>
                        )}
                        {activeOrderId === order.id && (
                          <ChevronRight className="w-4 h-4 text-primary" />
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/50">
                      <span className="text-xs text-ink-secondary">
                        {order.items.length} 种图书
                      </span>
                      <div className="flex items-center gap-1">
                        {order.status === 'in_progress' && (
                          <button
                            className="p-1 rounded hover:bg-success/10 text-ink-muted hover:text-success transition-colors"
                            onClick={(e) => {
                              e.stopPropagation();
                              completeOrder(order.id);
                            }}
                            title="完成盘点"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          className="p-1 rounded hover:bg-danger/10 text-ink-muted hover:text-danger transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteOrder(order.id);
                          }}
                          title="删除"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="card p-6">
            <h3 className="font-serif font-semibold text-ink-primary mb-4 flex items-center gap-2">
              <ScanLine className="w-5 h-5 text-primary" />
              扫码盘点
              {activeOrder && (
                <span className="text-sm font-normal text-ink-secondary ml-2">
                  - {activeOrder.name}
                </span>
              )}
            </h3>

            {!activeOrder ? (
              <div className="text-center py-12">
                <ClipboardList className="w-12 h-12 text-ink-muted mx-auto mb-3" />
                <p className="text-ink-secondary">请先选择或创建盘点单</p>
              </div>
            ) : activeOrder.status === 'completed' ? (
              <div className="text-center py-12">
                <CheckCircle2 className="w-12 h-12 text-success mx-auto mb-3" />
                <p className="text-success font-medium">该盘点单已完成</p>
                <p className="text-sm text-ink-muted mt-1">
                  完成时间：{activeOrder.completedAt ? formatDate(activeOrder.completedAt) : '-'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="label">ISBN 编码</label>
                    <div className="flex gap-2">
                      <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted" />
                        <input
                          type="text"
                          className="input pl-10 font-mono"
                          placeholder="扫码或输入ISBN..."
                          value={isbn}
                          onChange={(e) => setIsbn(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
                        />
                      </div>
                      <button className="btn-outline" onClick={handleScanOrLookup}>
                        <ScanLine className="w-4 h-4" />
                        扫码
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="label">实盘数量</label>
                    <input
                      type="number"
                      className="input"
                      min="0"
                      placeholder="输入实际数量"
                      value={actualQty}
                      onChange={(e) => setActualQty(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
                    />
                  </div>
                </div>

                {scanMessage && (
                  <div
                    className={cn(
                      'p-3 rounded-lg text-sm flex items-center gap-2',
                      scanMessage.type === 'success' && 'bg-success/10 text-success',
                      scanMessage.type === 'error' && 'bg-danger/10 text-danger',
                      scanMessage.type === 'info' && 'bg-primary/10 text-primary'
                    )}
                  >
                    {scanMessage.type === 'success' && (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    {scanMessage.type === 'error' && (
                      <AlertTriangle className="w-4 h-4" />
                    )}
                    {scanMessage.text}
                  </div>
                )}

                <button
                  className="btn-primary w-full"
                  onClick={handleAddItem}
                  disabled={!isbn.trim() || actualQty === ''}
                >
                  <Plus className="w-4 h-4" />
                  添加到盘点单
                </button>

                {activeOrder.items.length > 0 && (
                  <div className="mt-6">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm text-ink-secondary">
                        已盘点 <span className="font-semibold text-ink-primary">{activeOrder.items.length}</span> 种图书
                      </p>
                      <p className="text-sm text-ink-secondary">
                        差异 <span className="font-semibold text-danger">{diffItems.length}</span> 种
                      </p>
                    </div>
                    <div className="max-h-48 overflow-y-auto border border-border rounded-lg">
                      <table className="w-full">
                        <thead className="sticky top-0 bg-bg-warm">
                          <tr>
                            <th className="th text-xs py-2">图书</th>
                            <th className="th text-xs py-2 text-center">账面</th>
                            <th className="th text-xs py-2 text-center">实盘</th>
                            <th className="th text-xs py-2 text-center">差异</th>
                          </tr>
                        </thead>
                        <tbody>
                          {activeOrder.items.map((item) => {
                            const book = getBookInfo(item.bookId);
                            const diff = item.actualQty - item.expectedQty;
                            return (
                              <tr key={item.bookId} className="hover:bg-bg-warm/30">
                                <td className="td py-2">
                                  <p className="text-sm font-medium text-ink-primary truncate max-w-[160px]">
                                    {book?.title || '未知'}
                                  </p>
                                </td>
                                <td className="td py-2 text-center text-ink-secondary">
                                  {item.expectedQty}
                                </td>
                                <td className="td py-2 text-center">
                                  <span className={cn(
                                    'font-medium',
                                    diff !== 0 ? 'text-primary' : 'text-ink-primary'
                                  )}>
                                    {item.actualQty}
                                  </span>
                                </td>
                                <td className="td py-2 text-center">
                                  {diff === 0 ? (
                                    <CheckCircle2 className="w-4 h-4 text-success mx-auto" />
                                  ) : (
                                    <span className={cn(
                                      'font-semibold',
                                      diff > 0 ? 'text-success' : 'text-danger'
                                    )}>
                                      {diff > 0 ? '+' : ''}{diff}
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="card overflow-hidden">
            <div className="px-6 py-4 border-b border-border bg-bg-warm/30 flex items-center justify-between">
              <h3 className="font-serif font-semibold text-ink-primary flex items-center gap-2">
                <ArrowRightLeft className="w-5 h-5 text-warning" />
                差异报告
                {activeOrder && diffItems.length > 0 && (
                  <span className="badge bg-danger/10 text-danger border border-danger/20 ml-2">
                    {diffItems.length} 项差异
                  </span>
                )}
              </h3>
              {activeOrder && diffItems.length > 0 && (
                <button className="btn-outline text-sm py-1.5">
                  <FileText className="w-4 h-4" />
                  导出报告
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              {!activeOrder ? (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 text-ink-muted mx-auto mb-3" />
                  <p className="text-ink-secondary">请选择盘点单查看差异报告</p>
                </div>
              ) : diffItems.length === 0 ? (
                <div className="text-center py-12">
                  <CheckCircle2 className="w-12 h-12 text-success mx-auto mb-3" />
                  <p className="text-success font-medium">账面与实盘一致，无差异</p>
                </div>
              ) : (
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="th">图书</th>
                      <th className="th">分类</th>
                      <th className="th text-center">账面库存</th>
                      <th className="th text-center">实盘数量</th>
                      <th className="th text-center">差异数</th>
                      <th className="th text-right">差异金额</th>
                    </tr>
                  </thead>
                  <tbody>
                    {diffItems.map((item) => {
                      const book = getBookInfo(item.bookId);
                      const diff = item.actualQty - item.expectedQty;
                      return (
                        <tr key={item.bookId} className="hover:bg-bg-warm/30">
                          <td className="td">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-14 rounded bg-gradient-to-br from-warning/20 to-danger/10 flex items-center justify-center flex-shrink-0">
                                <BookOpen className="w-5 h-5 text-warning" />
                              </div>
                              <div className="min-w-0">
                                <p className="font-medium text-ink-primary truncate max-w-[180px]">
                                  {book?.title || '未知图书'}
                                </p>
                                <p className="text-xs text-ink-muted font-mono">
                                  {book?.isbn || '-'}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="td text-ink-secondary">
                            {book ? getCategoryName(book.categoryId) : '-'}
                          </td>
                          <td className="td text-center text-ink-secondary font-medium">
                            {item.expectedQty}
                          </td>
                          <td className="td text-center font-medium text-ink-primary">
                            {item.actualQty}
                          </td>
                          <td className="td text-center">
                            <span
                              className={cn(
                                'font-semibold text-lg',
                                diff > 0 ? 'text-success' : 'text-danger'
                              )}
                            >
                              {diff > 0 ? '+' : ''}
                              {diff}
                            </span>
                          </td>
                          <td className="td text-right">
                            <span
                              className={cn(
                                'font-semibold',
                                diff > 0 ? 'text-success' : 'text-danger'
                              )}
                            >
                              {diff > 0 ? '+' : '-'}¥
                              {(Math.abs(diff) * (book?.costPrice || 0)).toFixed(2)}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {activeOrder && diffItems.length > 0 && (
              <div className="px-6 py-4 border-t border-border bg-bg-warm/30">
                <div className="flex items-center justify-end gap-8 text-sm">
                  <div>
                    <span className="text-ink-secondary">盘盈：</span>
                    <span className="font-semibold text-success">
                      {diffItems.filter((i) => i.actualQty > i.expectedQty).length} 种
                    </span>
                  </div>
                  <div>
                    <span className="text-ink-secondary">盘亏：</span>
                    <span className="font-semibold text-danger">
                      {diffItems.filter((i) => i.actualQty < i.expectedQty).length} 种
                    </span>
                  </div>
                  <div>
                    <span className="text-ink-secondary">差异总金额：</span>
                    <span className="font-semibold text-ink-primary">
                      ¥
                      {diffItems
                        .reduce(
                          (sum, i) =>
                            sum +
                            Math.abs(i.actualQty - i.expectedQty) *
                              (getBookInfo(i.bookId)?.costPrice || 0),
                          0
                        )
                        .toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
