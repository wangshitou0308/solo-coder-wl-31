import { useState, useMemo } from 'react';
import {
  AlertTriangle,
  PackageX,
  ShoppingCart,
  FileText,
  BookOpen,
  TrendingDown,
  CalendarClock,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { useStore } from '@/store';
import { cn } from '@/lib/utils';

export default function Alerts() {
  const { books, categories, suppliers } = useStore();
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);

  const alertBooks = useMemo(() => {
    return books.filter((b) => b.stock <= (b.minStock || 5));
  }, [books]);

  const lowStockBooks = useMemo(() => {
    return alertBooks.filter((b) => b.stock > 0 && b.stock <= (b.minStock || 5));
  }, [alertBooks]);

  const outOfStockBooks = useMemo(() => {
    return alertBooks.filter((b) => b.stock === 0);
  }, [alertBooks]);

  const needRestockBooks = useMemo(() => {
    return alertBooks.filter((b) => {
      const suggestQty = Math.max((b.minStock || 5) * 2 - b.stock, 5);
      return suggestQty > 0;
    });
  }, [alertBooks]);

  const getCategoryName = (categoryId: string) => {
    return categories.find((c) => c.id === categoryId)?.name || '-';
  };

  const getSuggestedQuantity = (stock: number, minStock: number) => {
    return Math.max(minStock * 2 - stock, 5);
  };

  const getLastPurchaseDate = (bookId: string) => {
    const baseDate = new Date();
    const daysAgo = (parseInt(bookId) || 1) * 7;
    baseDate.setDate(baseDate.getDate() - daysAgo);
    return baseDate.toISOString().split('T')[0];
  };

  const handleGeneratePurchaseOrder = () => {
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      setGenerated(true);
      setTimeout(() => setGenerated(false), 3000);
    }, 1500);
  };

  const totalSuggestedQty = needRestockBooks.reduce(
    (sum, b) => sum + getSuggestedQuantity(b.stock, b.minStock || 5),
    0
  );

  const totalEstimatedCost = needRestockBooks.reduce(
    (sum, b) => sum + getSuggestedQuantity(b.stock, b.minStock || 5) * b.costPrice,
    0
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-ink-primary">
            库存预警
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            实时监控库存状态，及时发现缺货风险
          </p>
        </div>
        <button
          className={cn(
            'btn-primary',
            (generating || needRestockBooks.length === 0) && 'opacity-50 cursor-not-allowed'
          )}
          onClick={handleGeneratePurchaseOrder}
          disabled={generating || needRestockBooks.length === 0}
        >
          {generating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              生成中...
            </>
          ) : generated ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              生成成功
            </>
          ) : (
            <>
              <FileText className="w-4 h-4" />
              一键生成采购单
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-6 border-l-4 border-warning">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-ink-secondary">低库存图书</p>
              <p className="text-3xl font-serif font-semibold text-warning mt-2">
                {lowStockBooks.length}
              </p>
              <p className="text-xs text-ink-muted mt-1">
                库存低于安全线但未缺货
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-warning" />
            </div>
          </div>
        </div>

        <div className="card p-6 border-l-4 border-danger">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-ink-secondary">缺货图书</p>
              <p className="text-3xl font-serif font-semibold text-danger mt-2">
                {outOfStockBooks.length}
              </p>
              <p className="text-xs text-ink-muted mt-1">库存为0，急需补货</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-danger/10 flex items-center justify-center">
              <PackageX className="w-6 h-6 text-danger" />
            </div>
          </div>
        </div>

        <div className="card p-6 border-l-4 border-primary">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-ink-secondary">需补货图书</p>
              <p className="text-3xl font-serif font-semibold text-primary mt-2">
                {needRestockBooks.length}
              </p>
              <p className="text-xs text-ink-muted mt-1">
                预计采购 {totalSuggestedQty} 册，约 ¥{totalEstimatedCost.toFixed(0)}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <ShoppingCart className="w-6 h-6 text-primary" />
            </div>
          </div>
        </div>
      </div>

      {generated && (
        <div className="card p-4 bg-success/5 border-success/30 animate-slide-up">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-success" />
            <div>
              <p className="font-medium text-success">采购单已生成</p>
              <p className="text-sm text-ink-secondary">
                共 {needRestockBooks.length} 种图书，{totalSuggestedQty} 册，预估金额 ¥
                {totalEstimatedCost.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-border bg-bg-warm/30">
          <h2 className="font-serif font-semibold text-ink-primary flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-warning" />
            预警图书列表
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="th">图书信息</th>
                <th className="th text-center">当前库存</th>
                <th className="th text-center">安全库存</th>
                <th className="th text-center">差值</th>
                <th className="th">上次采购时间</th>
                <th className="th text-center">建议补货量</th>
                <th className="th text-right">预估金额</th>
              </tr>
            </thead>
            <tbody>
              {alertBooks.length === 0 ? (
                <tr>
                  <td colSpan={7} className="td text-center py-16">
                    <div className="flex flex-col items-center gap-3">
                      <CheckCircle2 className="w-14 h-14 text-success" />
                      <p className="text-ink-secondary">库存状态良好，暂无预警</p>
                    </div>
                  </td>
                </tr>
              ) : (
                alertBooks.map((book) => {
                  const diff = book.stock - (book.minStock || 5);
                  const suggestQty = getSuggestedQuantity(
                    book.stock,
                    book.minStock || 5
                  );
                  const estimatedCost = suggestQty * book.costPrice;

                  return (
                    <tr
                      key={book.id}
                      className="hover:bg-bg-warm/30 transition-colors"
                    >
                      <td className="td">
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              'w-12 h-16 rounded-md flex items-center justify-center flex-shrink-0',
                              book.stock === 0
                                ? 'bg-gradient-to-br from-danger/20 to-danger/10'
                                : 'bg-gradient-to-br from-warning/20 to-warning/10'
                            )}
                          >
                            <BookOpen
                              className={cn(
                                'w-6 h-6',
                                book.stock === 0 ? 'text-danger' : 'text-warning'
                              )}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-ink-primary truncate max-w-[200px]">
                              {book.title}
                            </p>
                            <p className="text-xs text-ink-muted">
                              {book.author} · {getCategoryName(book.categoryId)}
                            </p>
                            <p className="text-xs text-ink-muted font-mono mt-0.5">
                              ISBN: {book.isbn}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="td text-center">
                        <span
                          className={cn(
                            'text-lg font-semibold',
                            book.stock === 0
                              ? 'text-danger'
                              : book.stock <= (book.minStock || 5)
                              ? 'text-warning'
                              : 'text-ink-primary'
                          )}
                        >
                          {book.stock}
                        </span>
                      </td>
                      <td className="td text-center text-ink-secondary">
                        {book.minStock || 5}
                      </td>
                      <td className="td text-center">
                        <span className="text-danger font-medium">{diff}</span>
                      </td>
                      <td className="td">
                        <div className="flex items-center gap-1.5 text-ink-secondary">
                          <CalendarClock className="w-4 h-4 text-ink-muted" />
                          {getLastPurchaseDate(book.id)}
                        </div>
                      </td>
                      <td className="td text-center">
                        <span className="badge bg-primary/10 text-primary border border-primary/20 font-medium">
                          +{suggestQty} 册
                        </span>
                      </td>
                      <td className="td text-right font-semibold text-ink-primary">
                        ¥{estimatedCost.toFixed(2)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {alertBooks.length > 0 && (
          <div className="px-6 py-4 border-t border-border bg-bg-warm/30">
            <div className="flex items-center justify-between">
              <p className="text-sm text-ink-secondary">
                共 {alertBooks.length} 种预警图书
              </p>
              <div className="flex items-center gap-6 text-sm">
                <div>
                  <span className="text-ink-secondary">建议补货总量：</span>
                  <span className="font-semibold text-primary">
                    {totalSuggestedQty} 册
                  </span>
                </div>
                <div>
                  <span className="text-ink-secondary">预估总金额：</span>
                  <span className="font-semibold text-ink-primary">
                    ¥{totalEstimatedCost.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
