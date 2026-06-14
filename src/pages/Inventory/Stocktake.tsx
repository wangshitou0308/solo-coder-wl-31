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
  ArrowRightLeft,
  FileText,
  Trash2,
  ChevronRight,
  Download,
  AlertCircle,
} from 'lucide-react';
import { useStore, type StocktakeOrder, STOCK_MOVEMENT_TYPE_LABELS } from '@/store';
import { cn } from '@/lib/utils';

export default function Stocktake() {
  const {
    books,
    categories,
    stocktakeOrders,
    admin,
    createStocktakeOrder,
    addStocktakeItem,
    completeStocktakeOrder,
    deleteStocktakeOrder,
  } = useStore();

  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [isbn, setIsbn] = useState('');
  const [actualQty, setActualQty] = useState('');
  const [scanMessage, setScanMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const getBookInfo = (bookId: string) => books.find((b) => b.id === bookId);

  const activeOrder = useMemo(() => {
    return stocktakeOrders.find((o) => o.id === activeOrderId) || null;
  }, [stocktakeOrders, activeOrderId]);

  const diffItems = useMemo(() => {
    if (!activeOrder) return [];
    return activeOrder.items.filter((item) => item.diff !== 0);
  }, [activeOrder]);

  const profitItems = useMemo(() => diffItems.filter((i) => i.diff > 0), [diffItems]);
  const lossItems = useMemo(() => diffItems.filter((i) => i.diff < 0), [diffItems]);

  const handleCreateOrder = () => {
    const order = createStocktakeOrder();
    setActiveOrderId(order.id);
    showMessage('success', `已创建盘点单：${order.name}`);
  };

  const handleCompleteOrder = (orderId: string) => {
    const order = stocktakeOrders.find((o) => o.id === orderId);
    if (!order || order.items.length === 0) {
      showMessage('error', '请先录入盘点数据');
      return;
    }
    const result = completeStocktakeOrder(orderId);
    if (result) {
      showMessage('success', `盘点完成！盘盈 ${result.totalProfit} 种，盘亏 ${result.totalLoss} 种，差异金额 ¥${result.totalDiffAmount.toFixed(2)}`);
    }
  };

  const handleDeleteOrder = (orderId: string) => {
    if (deleteStocktakeOrder(orderId)) {
      if (activeOrderId === orderId) {
        setActiveOrderId(null);
      }
      showMessage('info', '已删除盘点单');
    } else {
      showMessage('error', '无法删除已完成的盘点单');
    }
  };

  const showMessage = (type: 'success' | 'error' | 'info', text: string) => {
    setScanMessage({ type, text });
    setTimeout(() => setScanMessage(null), 3000);
  };

  const handleScanOrLookup = () => {
    if (!activeOrder) {
      showMessage('error', '请先选择或创建盘点单');
      return;
    }
    if (!isbn.trim()) {
      showMessage('error', '请输入ISBN或扫码');
      return;
    }
    const book = books.find((b) => b.isbn === isbn.trim());
    if (!book) {
      showMessage('error', '未找到该图书');
      return;
    }
    showMessage('success', `已找到：${book.title}，账面库存：${book.stock}`);
  };

  const handleAddItem = () => {
    if (!activeOrder || !activeOrderId) return;
    if (!isbn.trim() || actualQty === '') {
      showMessage('error', '请填写完整信息');
      return;
    }
    const book = books.find((b) => b.isbn === isbn.trim());
    if (!book) {
      showMessage('error', '未找到该图书');
      return;
    }
    const qty = parseInt(actualQty);
    if (isNaN(qty) || qty < 0) {
      showMessage('error', '请输入有效数量');
      return;
    }
    const existing = activeOrder.items.find((i) => i.bookId === book.id);
    const success = addStocktakeItem(activeOrderId, book.id, qty);
    if (success) {
      const diff = qty - book.stock;
      if (existing) {
        showMessage('success', `已更新：${book.title} 实盘数量 ${qty}，差异 ${diff > 0 ? '+' : ''}${diff}`);
      } else {
        showMessage('success', `已添加：${book.title}，差异 ${diff > 0 ? '+' : ''}${diff}`);
      }
      setIsbn('');
      setActualQty('');
    }
  };

  const handleExportReport = () => {
    if (!activeOrder) return;
    const header = ['图书', 'ISBN', '分类', '账面库存', '实盘数量', '差异', '差异金额'];
    const rows = diffItems.map((item) => {
      const book = getBookInfo(item.bookId);
      const category = categories.find((c) => c.id === book?.categoryId)?.name || '-';
      return [
        item.bookTitle,
        book?.isbn || '-',
        category,
        item.expectedQty.toString(),
        item.actualQty.toString(),
        item.diff > 0 ? `+${item.diff}` : item.diff.toString(),
        `¥${(Math.abs(item.diff) * (book?.costPrice || 0)).toFixed(2)}`,
      ];
    });
    const csv = [header, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `盘点差异报告_${activeOrder.name}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const formatDateTime = (iso: string) => {
    const d = new Date(iso);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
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
            创建盘点单，扫码录入实盘数据，自动生成盘盈盘亏差异报告
          </p>
        </div>
        <button className="btn-primary" onClick={handleCreateOrder}>
          <Plus className="w-4 h-4" />
          新建盘点单
        </button>
      </div>

      {activeOrder && activeOrder.status === 'in_progress' && (
        <div className="card p-4 bg-primary/5 border-primary/20">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-primary" />
            <div>
              <p className="font-medium text-primary">当前盘点：{activeOrder.name}</p>
              <p className="text-sm text-ink-secondary">
                已录入 {activeOrder.items.length} 种图书，差异 {diffItems.length} 种
                {diffItems.length > 0 && `（盘盈 ${profitItems.length}，盘亏 ${lossItems.length}）`}
              </p>
            </div>
            <button
              className="btn-primary ml-auto"
              onClick={() => handleCompleteOrder(activeOrder.id)}
            >
              <CheckCircle2 className="w-4 h-4" />
              完成盘点
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          <div className="card p-4">
            <h3 className="font-serif font-semibold text-ink-primary mb-3 flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-primary" />
              盘点单列表
            </h3>
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {stocktakeOrders.length === 0 ? (
                <p className="text-sm text-ink-muted text-center py-6">
                  暂无盘点单，点击上方按钮创建
                </p>
              ) : (
                stocktakeOrders.map((order) => (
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
                        {order.status === 'completed' && (
                          <> · 差异 {order.totalProfit + order.totalLoss} 种</>
                        )}
                      </span>
                      <div className="flex items-center gap-1">
                        {order.status === 'in_progress' && (
                          <button
                            className="p-1 rounded hover:bg-success/10 text-ink-muted hover:text-success transition-colors"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCompleteOrder(order.id);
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
                            handleDeleteOrder(order.id);
                          }}
                          title="删除"
                          disabled={order.status === 'completed'}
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

          {activeOrder && activeOrder.status === 'completed' && (
            <div className="card p-4">
              <h3 className="font-serif font-semibold text-ink-primary mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-success" />
                盘点结果
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-ink-secondary">完成时间</span>
                  <span className="font-medium text-ink-primary">
                    {activeOrder.completedAt ? formatDateTime(activeOrder.completedAt) : '-'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ink-secondary">盘盈品种</span>
                  <span className="font-semibold text-success">{activeOrder.totalProfit} 种</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ink-secondary">盘亏品种</span>
                  <span className="font-semibold text-danger">{activeOrder.totalLoss} 种</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <span className="text-ink-secondary">差异总金额</span>
                  <span className="font-semibold text-primary">
                    ¥{activeOrder.totalDiffAmount.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          )}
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
                          autoFocus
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
                        {diffItems.length > 0 && (
                          <>
                            （<span className="text-success">盘盈 {profitItems.length}</span>
                            <span className="mx-1">/</span>
                            <span className="text-danger">盘亏 {lossItems.length}</span>）
                          </>
                        )}
                      </p>
                    </div>
                    <div className="max-h-64 overflow-y-auto border border-border rounded-lg">
                      <table className="w-full">
                        <thead className="sticky top-0 bg-bg-warm">
                          <tr>
                            <th className="th text-xs py-2">图书</th>
                            <th className="th text-xs py-2 text-center">账面</th>
                            <th className="th text-xs py-2 text-center">实盘</th>
                            <th className="th text-xs py-2 text-center">差异</th>
                            <th className="th text-xs py-2 text-right">金额</th>
                          </tr>
                        </thead>
                        <tbody>
                          {activeOrder.items.map((item) => {
                            const book = getBookInfo(item.bookId);
                            return (
                              <tr key={item.bookId} className="hover:bg-bg-warm/30">
                                <td className="td py-2">
                                  <p className="text-sm font-medium text-ink-primary truncate max-w-[180px]">
                                    {item.bookTitle}
                                  </p>
                                </td>
                                <td className="td py-2 text-center text-ink-secondary">
                                  {item.expectedQty}
                                </td>
                                <td className="td py-2 text-center">
                                  <span className={cn(
                                    'font-medium',
                                    item.diff !== 0 ? 'text-primary' : 'text-ink-primary'
                                  )}>
                                    {item.actualQty}
                                  </span>
                                </td>
                                <td className="td py-2 text-center">
                                  {item.diff === 0 ? (
                                    <CheckCircle2 className="w-4 h-4 text-success mx-auto" />
                                  ) : (
                                    <span className={cn(
                                      'font-semibold',
                                      item.diff > 0 ? 'text-success' : 'text-danger'
                                    )}>
                                      {item.diff > 0 ? '+' : ''}{item.diff}
                                    </span>
                                  )}
                                </td>
                                <td className="td py-2 text-right">
                                  {item.diff !== 0 && (
                                    <span className={cn(
                                      'text-sm font-medium',
                                      item.diff > 0 ? 'text-success' : 'text-danger'
                                    )}>
                                      {item.diff > 0 ? '+' : '-'}¥{(Math.abs(item.diff) * (book?.costPrice || 0)).toFixed(2)}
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
                盘盈盘亏差异报告
                {activeOrder && diffItems.length > 0 && (
                  <span className="badge bg-danger/10 text-danger border border-danger/20 ml-2">
                    {diffItems.length} 项差异
                  </span>
                )}
              </h3>
              {activeOrder && diffItems.length > 0 && (
                <button className="btn-outline text-sm py-1.5" onClick={handleExportReport}>
                  <Download className="w-4 h-4" />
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
                      <th className="th text-center">差异类型</th>
                      <th className="th text-right">差异金额</th>
                    </tr>
                  </thead>
                  <tbody>
                    {diffItems.map((item) => {
                      const book = getBookInfo(item.bookId);
                      const isProfit = item.diff > 0;
                      return (
                        <tr key={item.bookId} className="hover:bg-bg-warm/30">
                          <td className="td">
                            <div className="flex items-center gap-3">
                              <div className={cn(
                                'w-10 h-14 rounded flex items-center justify-center flex-shrink-0',
                                isProfit
                                  ? 'bg-gradient-to-br from-success/20 to-success/10'
                                  : 'bg-gradient-to-br from-danger/20 to-danger/10'
                              )}>
                                <BookOpen className={cn('w-5 h-5', isProfit ? 'text-success' : 'text-danger')} />
                              </div>
                              <div className="min-w-0">
                                <p className="font-medium text-ink-primary truncate max-w-[180px]">
                                  {item.bookTitle}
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
                                isProfit ? 'text-success' : 'text-danger'
                              )}
                            >
                              {isProfit ? '+' : ''}
                              {item.diff}
                            </span>
                          </td>
                          <td className="td text-center">
                            <span className={cn(
                              'badge',
                              isProfit
                                ? 'bg-success/10 text-success border-success/20'
                                : 'bg-danger/10 text-danger border-danger/20'
                            )}>
                              {isProfit ? '盘盈' : '盘亏'}
                            </span>
                          </td>
                          <td className="td text-right">
                            <span
                              className={cn(
                                'font-semibold',
                                isProfit ? 'text-success' : 'text-danger'
                              )}
                            >
                              {isProfit ? '+' : '-'}¥
                              {(Math.abs(item.diff) * (book?.costPrice || 0)).toFixed(2)}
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
                      {profitItems.length} 种，¥{profitItems.reduce((sum, i) => sum + i.diff * (getBookInfo(i.bookId)?.costPrice || 0), 0).toFixed(2)}
                    </span>
                  </div>
                  <div>
                    <span className="text-ink-secondary">盘亏：</span>
                    <span className="font-semibold text-danger">
                      {lossItems.length} 种，¥{lossItems.reduce((sum, i) => sum + Math.abs(i.diff) * (getBookInfo(i.bookId)?.costPrice || 0), 0).toFixed(2)}
                    </span>
                  </div>
                  <div>
                    <span className="text-ink-secondary">差异总金额：</span>
                    <span className="font-semibold text-ink-primary">
                      ¥{diffItems.reduce((sum, i) => sum + Math.abs(i.diff) * (getBookInfo(i.bookId)?.costPrice || 0), 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {activeOrder && activeOrder.status === 'completed' && (
            <div className="card p-4">
              <h3 className="font-serif font-semibold text-ink-primary mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                库存调整记录
              </h3>
              <p className="text-sm text-ink-secondary mb-4">
                盘点完成后，系统已自动生成库存调整记录并写入图书库存流水。
              </p>
              <div className="bg-bg-warm/50 rounded-lg p-4">
                <p className="text-sm text-ink-primary">
                  <span className="font-medium">调整说明：</span>
                  盘盈图书已自动增加库存，盘亏图书已自动减少库存，所有调整均已记录在库存流水中，操作类型标注为"盘盈调整"或"盘亏调整"，操作人为 {activeOrder.operatorName}。
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
