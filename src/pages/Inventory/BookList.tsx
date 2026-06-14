import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  ScanLine,
  Upload,
  Download,
  Printer,
  Edit3,
  PackagePlus,
  PackageMinus,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  X,
  ArrowUpCircle,
  ArrowDownCircle,
  Clock,
  User,
  Hash,
  FileText,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';
import { useStore, STOCK_MOVEMENT_TYPE_LABELS, STOCK_MOVEMENT_TYPE_CATEGORY, Book, StockMovement } from '@/store';
import { cn } from '@/lib/utils';

type StockStatus = 'all' | 'normal' | 'low' | 'out';

export default function BookList() {
  const { books, categories, suppliers, getBookMovements } = useStore();
  const navigate = useNavigate();

  const [searchKeyword, setSearchKeyword] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockStatus, setStockStatus] = useState<StockStatus>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const pageSize = 10;

  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      const matchSearch =
        searchKeyword === '' ||
        book.title.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        book.isbn.includes(searchKeyword) ||
        book.author.toLowerCase().includes(searchKeyword.toLowerCase());

      const matchCategory =
        categoryFilter === 'all' || book.categoryId === categoryFilter;

      let matchStatus = true;
      if (stockStatus === 'normal') {
        matchStatus = book.stock > (book.minStock || 5);
      } else if (stockStatus === 'low') {
        matchStatus = book.stock > 0 && book.stock <= (book.minStock || 5);
      } else if (stockStatus === 'out') {
        matchStatus = book.stock === 0;
      }

      return matchSearch && matchCategory && matchStatus;
    });
  }, [books, searchKeyword, categoryFilter, stockStatus]);

  const totalPages = Math.ceil(filteredBooks.length / pageSize);
  const paginatedBooks = filteredBooks.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const selectedBookMovements = useMemo(() => {
    if (!selectedBook) return [];
    return getBookMovements(selectedBook.id);
  }, [selectedBook, getBookMovements]);

  const getStockBadge = (stock: number, minStock: number) => {
    if (stock === 0) {
      return (
        <span className="badge bg-danger/10 text-danger border border-danger/20">
          缺货
        </span>
      );
    } else if (stock <= minStock) {
      return (
        <span className="badge bg-warning/10 text-warning border border-warning/20">
          低库存
        </span>
      );
    }
    return (
      <span className="badge bg-success/10 text-success border border-success/20">
        正常
      </span>
    );
  };

  const getCategoryName = (categoryId: string) => {
    return categories.find((c) => c.id === categoryId)?.name || '-';
  };

  const getSupplierName = (supplierId: string) => {
    return suppliers.find((s) => s.id === supplierId)?.name || '-';
  };

  const generateShelfLocation = (categoryId: string, index: number) => {
    const prefix = categories.find((c) => c.id === categoryId)?.name?.charAt(0) || 'A';
    return `${prefix}-${String(Math.floor(index / 10) + 1).padStart(2, '0')}-${String((index % 10) + 1).padStart(2, '0')}`;
  };

  const getMovementIcon = (movement: StockMovement) => {
    const category = STOCK_MOVEMENT_TYPE_CATEGORY[movement.type];
    if (movement.type.startsWith('adjust_')) {
      return <Hash className="w-4 h-4" />;
    }
    return category === 'in' ? (
      <ArrowDownCircle className="w-4 h-4" />
    ) : (
      <ArrowUpCircle className="w-4 h-4" />
    );
  };

  const getMovementColor = (movement: StockMovement) => {
    const category = STOCK_MOVEMENT_TYPE_CATEGORY[movement.type];
    if (movement.type.startsWith('adjust_')) return 'text-purple-500 bg-purple-50';
    return category === 'in'
      ? 'text-success bg-success/10'
      : 'text-danger bg-danger/10';
  };

  const getQuantityDelta = (movement: StockMovement) => {
    const category = STOCK_MOVEMENT_TYPE_CATEGORY[movement.type];
    return category === 'in' ? `+${movement.quantity}` : `-${movement.quantity}`;
  };

  const getDeltaColor = (movement: StockMovement) => {
    const category = STOCK_MOVEMENT_TYPE_CATEGORY[movement.type];
    return category === 'in' ? 'text-success' : 'text-danger';
  };

  const getTrendIcon = (before: number, after: number) => {
    if (after > before) return <TrendingUp className="w-3 h-3 text-success" />;
    if (after < before) return <TrendingDown className="w-3 h-3 text-danger" />;
    return <Minus className="w-3 h-3 text-ink-muted" />;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-ink-primary">
            图书列表
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            管理库存中的所有图书，共 {books.length} 种
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-secondary" onClick={() => navigate('/inventory/scan')}>
            <ScanLine className="w-4 h-4" />
            扫码入库
          </button>
          <button className="btn-outline">
            <Upload className="w-4 h-4" />
            批量导入
          </button>
          <button className="btn-outline">
            <Download className="w-4 h-4" />
            导出Excel
          </button>
          <button className="btn-outline">
            <Printer className="w-4 h-4" />
            打印价签
          </button>
        </div>
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[240px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted" />
            <input
              type="text"
              placeholder="搜索书名、ISBN、作者..."
              className="input pl-10"
              value={searchKeyword}
              onChange={(e) => {
                setSearchKeyword(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-ink-muted" />
            <select
              className="input w-auto min-w-[140px]"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="all">全部分类</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <select
              className="input w-auto min-w-[140px]"
              value={stockStatus}
              onChange={(e) => {
                setStockStatus(e.target.value as StockStatus);
                setCurrentPage(1);
              }}
            >
              <option value="all">全部状态</option>
              <option value="normal">库存正常</option>
              <option value="low">低库存</option>
              <option value="out">缺货</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="th">图书</th>
                <th className="th">ISBN</th>
                <th className="th">作者</th>
                <th className="th">分类</th>
                <th className="th">架位</th>
                <th className="th text-center">库存</th>
                <th className="th text-center">安全库存</th>
                <th className="th text-right">售价</th>
                <th className="th">状态</th>
                <th className="th text-center">操作</th>
              </tr>
            </thead>
            <tbody>
              {paginatedBooks.length === 0 ? (
                <tr>
                  <td colSpan={10} className="td text-center py-12">
                    <div className="flex flex-col items-center gap-3">
                      <BookOpen className="w-12 h-12 text-ink-muted" />
                      <p className="text-ink-secondary">暂无符合条件的图书</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedBooks.map((book, idx) => (
                  <tr
                    key={book.id}
                    className="hover:bg-bg-warm/30 transition-colors cursor-pointer"
                    onClick={() => setSelectedBook(book)}
                  >
                    <td className="td">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-16 rounded-md bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center shadow-paper flex-shrink-0">
                          <BookOpen className="w-6 h-6 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-ink-primary truncate max-w-[180px]">
                            {book.title}
                          </p>
                          <p className="text-xs text-ink-muted truncate">
                            {book.publisher}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="td font-mono text-xs text-ink-secondary">
                      {book.isbn}
                    </td>
                    <td className="td text-ink-secondary">{book.author}</td>
                    <td className="td">
                      <span className="badge bg-bg-warm text-ink-secondary">
                        {getCategoryName(book.categoryId)}
                      </span>
                    </td>
                    <td className="td font-mono text-sm text-primary">
                      {generateShelfLocation(book.categoryId, idx)}
                    </td>
                    <td className="td text-center">
                      <span
                        className={cn(
                          'font-semibold',
                          book.stock === 0
                            ? 'text-danger'
                            : book.stock <= book.minStock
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
                    <td className="td text-right font-medium text-ink-primary">
                      ¥{book.price.toFixed(2)}
                    </td>
                    <td className="td">{getStockBadge(book.stock, book.minStock || 5)}</td>
                    <td className="td" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-center gap-1">
                        <button
                          className="p-1.5 rounded-lg hover:bg-bg-warm text-ink-secondary hover:text-primary transition-colors"
                          title="编辑"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          className="p-1.5 rounded-lg hover:bg-success/10 text-ink-secondary hover:text-success transition-colors"
                          title="入库"
                        >
                          <PackagePlus className="w-4 h-4" />
                        </button>
                        <button
                          className="p-1.5 rounded-lg hover:bg-warning/10 text-ink-secondary hover:text-warning transition-colors"
                          title="退货"
                        >
                          <PackageMinus className="w-4 h-4" />
                        </button>
                        <button
                          className="p-1.5 rounded-lg hover:bg-danger/10 text-ink-secondary hover:text-danger transition-colors"
                          title="报损"
                        >
                          <AlertTriangle className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-border bg-bg-warm/30">
            <p className="text-sm text-ink-secondary">
              共 {filteredBooks.length} 条记录，第 {currentPage} / {totalPages} 页
            </p>
            <div className="flex items-center gap-1">
              <button
                className="p-2 rounded-lg hover:bg-surface text-ink-secondary hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  className={cn(
                    'w-9 h-9 rounded-lg text-sm font-medium transition-colors',
                    page === currentPage
                      ? 'bg-primary text-white'
                      : 'text-ink-secondary hover:bg-surface hover:text-primary'
                  )}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ))}
              <button
                className="p-2 rounded-lg hover:bg-surface text-ink-secondary hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {selectedBook && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="absolute inset-0 bg-ink-primary/30 backdrop-blur-sm"
            onClick={() => setSelectedBook(null)}
          />
          <div className="relative w-full max-w-[560px] h-full bg-surface shadow-2xl animate-slide-in-right overflow-y-auto">
            <div className="sticky top-0 z-10 bg-surface border-b border-border px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-serif font-semibold text-ink-primary">
                图书详情
              </h2>
              <button
                className="p-2 rounded-lg hover:bg-bg-warm text-ink-secondary transition-colors"
                onClick={() => setSelectedBook(null)}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex gap-4">
                <div className="w-24 h-32 rounded-lg bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center shadow-paper flex-shrink-0">
                  <BookOpen className="w-10 h-10 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-ink-primary truncate">
                    {selectedBook.title}
                  </h3>
                  <p className="text-sm text-ink-secondary mt-1">
                    {selectedBook.author} · {selectedBook.publisher}
                  </p>
                  <p className="text-xs text-ink-muted font-mono mt-1">
                    ISBN: {selectedBook.isbn}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="badge bg-bg-warm text-ink-secondary">
                      {getCategoryName(selectedBook.categoryId)}
                    </span>
                    {getStockBadge(selectedBook.stock, selectedBook.minStock || 5)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="card p-4">
                  <p className="text-xs text-ink-secondary">当前库存</p>
                  <p className="text-2xl font-serif font-semibold text-ink-primary mt-1">
                    {selectedBook.stock}
                  </p>
                  <p className="text-xs text-ink-muted mt-0.5">
                    安全库存 {selectedBook.minStock || 5}
                  </p>
                </div>
                <div className="card p-4">
                  <p className="text-xs text-ink-secondary">售价 / 成本</p>
                  <p className="text-2xl font-serif font-semibold text-ink-primary mt-1">
                    ¥{selectedBook.price.toFixed(2)}
                  </p>
                  <p className="text-xs text-ink-muted mt-0.5">
                    成本 ¥{selectedBook.costPrice.toFixed(2)}
                  </p>
                </div>
                <div className="card p-4">
                  <p className="text-xs text-ink-secondary">供应商</p>
                  <p className="text-sm font-medium text-ink-primary mt-1">
                    {getSupplierName(selectedBook.supplierId)}
                  </p>
                </div>
                <div className="card p-4">
                  <p className="text-xs text-ink-secondary">入库时间</p>
                  <p className="text-sm font-medium text-ink-primary mt-1">
                    {selectedBook.createdAt.split('T')[0]}
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-serif font-semibold text-ink-primary flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" />
                    库存流水时间线
                  </h4>
                  <span className="text-xs text-ink-secondary">
                    共 {selectedBookMovements.length} 条记录
                  </span>
                </div>

                {selectedBookMovements.length === 0 ? (
                  <div className="card p-8 text-center">
                    <FileText className="w-10 h-10 text-ink-muted mx-auto mb-2" />
                    <p className="text-sm text-ink-secondary">暂无库存变动记录</p>
                  </div>
                ) : (
                  <div className="relative">
                    <div className="absolute left-[15px] top-0 bottom-0 w-px bg-border" />
                    <div className="space-y-4">
                      {selectedBookMovements.map((movement) => (
                        <div key={movement.id} className="relative pl-10">
                          <div
                            className={cn(
                              'absolute left-0 top-1 w-8 h-8 rounded-full flex items-center justify-center border-2 border-surface',
                              getMovementColor(movement)
                            )}
                          >
                            {getMovementIcon(movement)}
                          </div>
                          <div className="card p-4 hover:shadow-lg transition-shadow">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-medium text-ink-primary">
                                    {STOCK_MOVEMENT_TYPE_LABELS[movement.type]}
                                  </span>
                                  <span
                                    className={cn(
                                      'text-sm font-semibold',
                                      getDeltaColor(movement)
                                    )}
                                  >
                                    {getQuantityDelta(movement)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-3 mt-2 text-xs text-ink-muted flex-wrap">
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {movement.createdAt.replace('T', ' ').slice(0, 19)}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <User className="w-3 h-3" />
                                    {movement.operatorName}
                                  </span>
                                  {movement.orderNo && (
                                    <span className="flex items-center gap-1">
                                      <Hash className="w-3 h-3" />
                                      单号: {movement.orderNo}
                                    </span>
                                  )}
                                </div>
                                {movement.reason && (
                                  <p className="text-xs text-ink-secondary mt-2 bg-bg-warm/50 px-2 py-1 rounded">
                                    备注：{movement.reason}
                                  </p>
                                )}
                              </div>
                              <div className="text-right flex-shrink-0">
                                <div className="text-xs text-ink-muted mb-1">
                                  变动前
                                </div>
                                <div className="text-sm text-ink-secondary">
                                  {movement.stockBefore} 册
                                </div>
                                <div className="flex items-center justify-end gap-1 my-1">
                                  {getTrendIcon(movement.stockBefore, movement.stockAfter)}
                                </div>
                                <div className="text-xs text-ink-muted mb-1">
                                  变动后
                                </div>
                                <div className="text-sm font-semibold text-ink-primary">
                                  {movement.stockAfter} 册
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
