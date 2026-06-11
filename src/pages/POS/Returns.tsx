import { useState, useMemo } from 'react';
import {
  Search,
  RotateCcw,
  Package,
  User,
  Calendar,
  CreditCard,
  Banknote,
  Smartphone,
  Landmark,
  Wallet,
  AlertCircle,
  CheckCircle,
  X,
  Minus,
  Plus,
  FileText,
  ArrowLeft,
  ScanLine,
} from 'lucide-react';
import { useStore, type Order } from '@/store';
import { cn } from '@/lib/utils';

const returnReasons = [
  { id: 'quality', label: '商品质量问题' },
  { id: 'wrong', label: '发错商品' },
  { id: 'damaged', label: '运输损坏' },
  { id: 'unwanted', label: '不想要了' },
  { id: 'other', label: '其他原因' },
];

const payMethodLabels: Record<string, { label: string; icon: typeof Banknote; color: string }> = {
  CASH: { label: '现金', icon: Banknote, color: 'text-green-600 bg-green-50' },
  WECHAT: { label: '微信支付', icon: Smartphone, color: 'text-emerald-600 bg-emerald-50' },
  ALIPAY: { label: '支付宝', icon: CreditCard, color: 'text-blue-600 bg-blue-50' },
  CARD: { label: '银行卡', icon: Landmark, color: 'text-indigo-600 bg-indigo-50' },
  STORED: { label: '储值卡', icon: Wallet, color: 'text-amber-600 bg-amber-50' },
};

interface ReturnItem {
  bookId: string;
  bookTitle: string;
  price: number;
  originalQty: number;
  returnQty: number;
}

export default function Returns() {
  const { orders, books, addStockMovement, updateOrder } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [returnItems, setReturnItems] = useState<ReturnItem[]>([]);
  const [returnReason, setReturnReason] = useState('');
  const [returnNote, setReturnNote] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return orders
      .filter((o) => o.orderNo.toLowerCase().includes(q) || o.orderNo.includes(q))
      .slice(0, 5);
  }, [searchQuery, orders]);

  const handleSelectOrder = (order: Order) => {
    setSelectedOrder(order);
    setSearchQuery('');
    setReturnItems(
      order.items.map((item) => ({
        bookId: item.bookId,
        bookTitle: item.bookTitle,
        price: item.price,
        originalQty: item.quantity,
        returnQty: item.quantity,
      }))
    );
    setReturnReason('');
    setReturnNote('');
  };

  const handleBack = () => {
    setSelectedOrder(null);
    setReturnItems([]);
    setReturnReason('');
    setReturnNote('');
  };

  const updateReturnQty = (bookId: string, qty: number) => {
    setReturnItems((prev) =>
      prev.map((item) =>
        item.bookId === bookId
          ? { ...item, returnQty: Math.max(0, Math.min(item.originalQty, qty)) }
          : item
      )
    );
  };

  const returnTotal = useMemo(
    () =>
      returnItems.reduce((sum, item) => sum + item.price * item.returnQty, 0),
    [returnItems]
  );

  const hasItemsToReturn = returnItems.some((item) => item.returnQty > 0);

  const handleConfirmReturn = () => {
    if (!selectedOrder || !hasItemsToReturn || !returnReason) return;

    returnItems.forEach((item) => {
      if (item.returnQty > 0) {
        addStockMovement({
          bookId: item.bookId,
          type: 'return',
          quantity: item.returnQty,
          reason: `退货: ${returnReasons.find((r) => r.id === returnReason)?.label}`,
          operatorId: '1',
          operatorName: '管理员',
        });
      }
    });

    const allReturned = returnItems.every(
      (item) => item.returnQty >= item.originalQty
    );
    updateOrder(selectedOrder.id, {
      status: allReturned ? 'REFUNDED' : 'PARTIAL_REFUNDED',
    });

    setShowSuccess(true);
  };

  const handleReset = () => {
    setShowSuccess(false);
    handleBack();
  };

  if (!selectedOrder) {
    return (
      <div className="h-full flex flex-col">
        <div className="mb-6">
          <h1 className="text-2xl font-serif font-semibold text-ink-primary flex items-center gap-2">
            <RotateCcw className="w-6 h-6 text-primary" />
            退货退款
          </h1>
          <p className="text-sm text-ink-muted mt-1">输入订单号查找需要退货的订单</p>
        </div>

        <div className="card p-8 max-w-2xl mx-auto w-full">
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <ScanLine className="w-10 h-10 text-primary" />
            </div>
            <h2 className="font-serif text-xl font-semibold text-ink-primary">查找订单</h2>
            <p className="text-sm text-ink-muted mt-1">请输入或扫描订单号</p>
          </div>

          <div className="relative">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="请输入订单号..."
              className="input pl-14 py-4 text-lg"
              autoFocus
            />
          </div>

          {searchResults.length > 0 && (
            <div className="mt-4 space-y-2">
              {searchResults.map((order) => (
                <button
                  key={order.id}
                  onClick={() => handleSelectOrder(order)}
                  className="w-full flex items-center justify-between p-4 rounded-xl border border-border hover:border-primary hover:bg-primary/5 transition-all text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-bg-warm flex items-center justify-center">
                      <FileText className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-ink-primary">{order.orderNo}</p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-ink-muted flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(order.createdAt).toLocaleDateString('zh-CN')}
                        </span>
                        <span className="text-xs text-ink-muted">
                          {order.items.reduce((sum, i) => sum + i.quantity, 0)} 件商品
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-primary">
                      ¥{order.payAmount.toFixed(2)}
                    </p>
                    <span
                      className={cn(
                        'badge text-xs',
                        order.status === 'PAID'
                          ? 'bg-success/10 text-success'
                          : order.status === 'REFUNDED'
                          ? 'bg-danger/10 text-danger'
                          : 'bg-warning/10 text-warning'
                      )}
                    >
                      {order.status === 'PAID'
                        ? '已付款'
                        : order.status === 'REFUNDED'
                        ? '已退款'
                        : '部分退款'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {searchQuery && searchResults.length === 0 && (
            <div className="mt-8 text-center py-8">
              <AlertCircle className="w-12 h-12 text-ink-muted mx-auto mb-3 opacity-50" />
              <p className="text-ink-secondary">未找到相关订单</p>
              <p className="text-sm text-ink-muted mt-1">请检查订单号是否正确</p>
            </div>
          )}

          {!searchQuery && (
            <div className="mt-8 pt-8 border-t border-border">
              <p className="text-sm font-medium text-ink-secondary mb-3">最近订单</p>
              <div className="space-y-2">
                {orders.slice(0, 5).map((order) => (
                  <button
                    key={order.id}
                    onClick={() => handleSelectOrder(order)}
                    disabled={order.status === 'REFUNDED'}
                    className={cn(
                      'w-full flex items-center justify-between p-3 rounded-xl border transition-all text-left',
                      order.status === 'REFUNDED'
                        ? 'border-border bg-bg-warm/30 opacity-50 cursor-not-allowed'
                        : 'border-border hover:border-primary hover:bg-primary/5'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Package className="w-5 h-5 text-ink-muted" />
                      <span className="font-medium text-ink-primary">{order.orderNo}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-primary font-semibold">
                        ¥{order.payAmount.toFixed(2)}
                      </span>
                      <span
                        className={cn(
                          'badge text-xs',
                          order.status === 'PAID'
                            ? 'bg-success/10 text-success'
                            : order.status === 'REFUNDED'
                            ? 'bg-danger/10 text-danger'
                            : 'bg-warning/10 text-warning'
                        )}
                      >
                        {order.status === 'PAID'
                          ? '已付款'
                          : order.status === 'REFUNDED'
                          ? '已退款'
                          : '部分退款'}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="mb-6">
        <button
          onClick={handleBack}
          className="flex items-center gap-1 text-ink-secondary hover:text-primary transition-colors mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          返回查找
        </button>
        <h1 className="text-2xl font-serif font-semibold text-ink-primary flex items-center gap-2">
          <RotateCcw className="w-6 h-6 text-primary" />
          退货退款 - {selectedOrder.orderNo}
        </h1>
      </div>

      <div className="flex-1 grid grid-cols-5 gap-6 min-h-0">
        <div className="col-span-3 flex flex-col card min-h-0">
          <div className="px-5 py-4 border-b border-border flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" />
            <h2 className="font-serif text-lg font-semibold text-ink-primary">
              选择退货商品
            </h2>
            <span className="badge bg-primary/10 text-primary ml-auto">
              可退 {selectedOrder.items.reduce((sum, i) => sum + i.quantity, 0)} 件
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            {returnItems.map((item) => (
              <div
                key={item.bookId}
                className="flex items-center gap-4 p-4 rounded-xl bg-bg-warm/30"
              >
                <div className="w-14 h-18 bg-surface rounded-lg flex items-center justify-center shrink-0 border border-border/50">
                  <span className="text-2xl">📖</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-ink-primary truncate">{item.bookTitle}</p>
                  <p className="text-sm text-ink-muted mt-0.5">单价: ¥{item.price.toFixed(2)}</p>
                  <p className="text-xs text-ink-muted">
                    原购买数量: {item.originalQty} 件
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateReturnQty(item.bookId, item.returnQty - 1)}
                    disabled={item.returnQty <= 0}
                    className={cn(
                      'w-8 h-8 rounded-lg border flex items-center justify-center transition-colors',
                      item.returnQty <= 0
                        ? 'border-border text-ink-muted bg-bg-warm cursor-not-allowed'
                        : 'border-border bg-surface text-ink-secondary hover:bg-danger hover:text-white hover:border-danger'
                    )}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-semibold text-lg text-ink-primary">
                    {item.returnQty}
                  </span>
                  <button
                    onClick={() => updateReturnQty(item.bookId, item.returnQty + 1)}
                    disabled={item.returnQty >= item.originalQty}
                    className={cn(
                      'w-8 h-8 rounded-lg border flex items-center justify-center transition-colors',
                      item.returnQty >= item.originalQty
                        ? 'border-border text-ink-muted bg-bg-warm cursor-not-allowed'
                        : 'border-border bg-surface text-ink-secondary hover:bg-primary hover:text-white hover:border-primary'
                    )}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="w-24 text-right">
                  <p className="font-semibold text-primary text-lg">
                    ¥{(item.price * item.returnQty).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="px-5 py-4 border-t border-border space-y-4">
            <div>
              <label className="label">退货原因</label>
              <div className="grid grid-cols-5 gap-2">
                {returnReasons.map((reason) => (
                  <button
                    key={reason.id}
                    onClick={() => setReturnReason(reason.id)}
                    className={cn(
                      'px-3 py-2 rounded-lg text-sm font-medium transition-all border',
                      returnReason === reason.id
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border bg-surface text-ink-secondary hover:border-primary/50'
                    )}
                  >
                    {reason.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">备注说明（选填）</label>
              <textarea
                value={returnNote}
                onChange={(e) => setReturnNote(e.target.value)}
                placeholder="请输入退货备注..."
                rows={2}
                className="input resize-none"
              />
            </div>
          </div>
        </div>

        <div className="col-span-2 flex flex-col gap-6 min-h-0">
          <div className="card p-5">
            <h3 className="font-serif text-lg font-semibold text-ink-primary mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              订单信息
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-muted">订单号</span>
                <span className="font-medium text-ink-primary">{selectedOrder.orderNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">下单时间</span>
                <span className="text-ink-primary">
                  {new Date(selectedOrder.createdAt).toLocaleString('zh-CN')}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-ink-muted">会员</span>
                <span className="text-ink-primary flex items-center gap-1">
                  <User className="w-3.5 h-3.5" />
                  {selectedOrder.memberName || '散客'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-ink-muted">原支付方式</span>
                {(() => {
                  const pm = payMethodLabels[selectedOrder.payMethod];
                  const Icon = pm?.icon || Banknote;
                  return (
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium',
                        pm?.color
                      )}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {pm?.label || selectedOrder.payMethod}
                    </span>
                  );
                })()}
              </div>
            </div>
          </div>

          <div className="card p-5 flex-1 flex flex-col">
            <h3 className="font-serif text-lg font-semibold text-ink-primary mb-4 flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-primary" />
              退款确认
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-muted">商品件数</span>
                <span className="text-ink-primary">
                  {returnItems.reduce((sum, i) => sum + i.returnQty, 0)} 件
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">原订单金额</span>
                <span className="text-ink-primary">¥{selectedOrder.totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">原优惠金额</span>
                <span className="text-success">-¥{selectedOrder.discountAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">原实付金额</span>
                <span className="text-ink-primary">¥{selectedOrder.payAmount.toFixed(2)}</span>
              </div>
            </div>

            <div className="my-4 border-t border-dashed border-border" />

            <div className="space-y-2 p-4 rounded-xl bg-danger/5 border border-danger/20">
              <div className="flex justify-between">
                <span className="text-ink-secondary">预计退款金额</span>
                <span className="text-3xl font-serif font-bold text-danger">
                  ¥{returnTotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-ink-muted">退款方式</span>
                {(() => {
                  const pm = payMethodLabels[selectedOrder.payMethod];
                  const Icon = pm?.icon || Banknote;
                  return (
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium',
                        pm?.color
                      )}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      原路退回 - {pm?.label}
                    </span>
                  );
                })()}
              </div>
            </div>

            <div className="mt-auto pt-4 space-y-3">
              <div className="p-3 rounded-lg bg-warning/5 border border-warning/20 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
                <p className="text-xs text-ink-secondary">
                  确认退款后，商品库存将自动恢复，退款将原路返回至客户支付账户。
                </p>
              </div>
              <button
                onClick={handleConfirmReturn}
                disabled={!hasItemsToReturn || !returnReason}
                className={cn(
                  'w-full py-3.5 rounded-xl text-white font-semibold text-lg transition-all flex items-center justify-center gap-2',
                  hasItemsToReturn && returnReason
                    ? 'bg-danger hover:bg-red-700 shadow-warm hover:shadow-paper-lg'
                    : 'bg-ink-muted cursor-not-allowed'
                )}
              >
                <RotateCcw className="w-5 h-5" />
                确认退款 ¥{returnTotal.toFixed(2)}
              </button>
            </div>
          </div>
        </div>
      </div>

      {showSuccess && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-surface rounded-2xl shadow-paper-lg w-[440px] overflow-hidden animate-slide-up">
            <div className="p-8 text-center">
              <div className="w-20 h-20 mx-auto rounded-full bg-success/10 flex items-center justify-center mb-4">
                <CheckCircle className="w-12 h-12 text-success" />
              </div>
              <h3 className="font-serif text-2xl font-semibold text-ink-primary mb-2">
                退款成功
              </h3>
              <p className="text-ink-muted mb-2">
                订单号：{selectedOrder.orderNo}
              </p>
              <p className="text-3xl font-serif font-bold text-success mb-6">
                ¥{returnTotal.toFixed(2)}
              </p>
              <div className="space-y-2 text-sm text-ink-muted bg-bg-warm/50 rounded-xl p-4 text-left">
                <div className="flex justify-between">
                  <span>退款商品</span>
                  <span className="text-ink-primary">
                    {returnItems.reduce((sum, i) => sum + i.returnQty, 0)} 件
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>退货原因</span>
                  <span className="text-ink-primary">
                    {returnReasons.find((r) => r.id === returnReason)?.label}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>退款方式</span>
                  <span className="text-ink-primary">原路退回</span>
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-border flex gap-3">
              <button onClick={handleBack} className="btn-outline flex-1">
                <X className="w-4 h-4" />
                关闭
              </button>
              <button onClick={handleReset} className="btn-primary flex-1">
                <RotateCcw className="w-4 h-4" />
                继续退货
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
