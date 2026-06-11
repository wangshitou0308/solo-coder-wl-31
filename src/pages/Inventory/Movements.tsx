import { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Calendar,
  ArrowDownCircle,
  ArrowUpCircle,
  RotateCcw,
  AlertTriangle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useStore } from '@/store';
import { cn } from '@/lib/utils';
import type { StockMovement } from '@/store';

type MovementTypeFilter = 'all' | 'in' | 'out' | 'return' | 'adjust';

const mockMovements: StockMovement[] = [
  {
    id: 'm1',
    bookId: '1',
    type: 'in',
    quantity: 20,
    reason: '采购入库 - 供应商: 博库图书',
    operatorId: '1',
    operatorName: '王店长',
    createdAt: '2024-12-10T09:30:00.000Z',
  },
  {
    id: 'm2',
    bookId: '2',
    type: 'out',
    quantity: 2,
    reason: '销售出库 - 订单: ORD20241210001',
    operatorId: '1',
    operatorName: '李店员',
    createdAt: '2024-12-10T14:20:00.000Z',
  },
  {
    id: 'm3',
    bookId: '3',
    type: 'adjust',
    quantity: 2,
    reason: '盘点调整 - 原库存5, 实盘2',
    operatorId: '1',
    operatorName: '王店长',
    createdAt: '2024-12-09T16:45:00.000Z',
  },
  {
    id: 'm4',
    bookId: '1',
    type: 'return',
    quantity: 1,
    reason: '顾客退货 - 书角磨损',
    operatorId: '1',
    operatorName: '李店员',
    createdAt: '2024-12-09T11:15:00.000Z',
  },
  {
    id: 'm5',
    bookId: '2',
    type: 'in',
    quantity: 15,
    reason: '采购入库 - 供应商: 新华书店',
    operatorId: '1',
    operatorName: '王店长',
    createdAt: '2024-12-08T10:00:00.000Z',
  },
];

export default function Movements() {
  const { books, stockMovements } = useStore();

  const allMovements = useMemo(() => {
    if (stockMovements.length === 0) return mockMovements;
    return [...stockMovements, ...mockMovements];
  }, [stockMovements]);

  const [searchKeyword, setSearchKeyword] = useState('');
  const [typeFilter, setTypeFilter] = useState<MovementTypeFilter>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const getBookInfo = (bookId: string) => {
    return books.find((b) => b.id === bookId);
  };

  const filteredMovements = useMemo(() => {
    return allMovements
      .filter((m) => {
        const book = getBookInfo(m.bookId);
        const matchSearch =
          searchKeyword === '' ||
          (book &&
            (book.title.toLowerCase().includes(searchKeyword.toLowerCase()) ||
              book.isbn.includes(searchKeyword)));

        const matchType = typeFilter === 'all' || m.type === typeFilter;

        let matchDate = true;
        const movementDate = new Date(m.createdAt).toISOString().split('T')[0];
        if (startDate) {
          matchDate = matchDate && movementDate >= startDate;
        }
        if (endDate) {
          matchDate = matchDate && movementDate <= endDate;
        }

        return matchSearch && matchType && matchDate;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [allMovements, searchKeyword, typeFilter, startDate, endDate]);

  const totalPages = Math.ceil(filteredMovements.length / pageSize);
  const paginatedMovements = filteredMovements.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const getTypeBadge = (type: StockMovement['type']) => {
    switch (type) {
      case 'in':
        return (
          <span className="badge bg-success/10 text-success border border-success/20">
            <ArrowDownCircle className="w-3 h-3 mr-1" />
            入库
          </span>
        );
      case 'out':
        return (
          <span className="badge bg-primary/10 text-primary border border-primary/20">
            <ArrowUpCircle className="w-3 h-3 mr-1" />
            出库
          </span>
        );
      case 'return':
        return (
          <span className="badge bg-warning/10 text-warning border border-warning/20">
            <RotateCcw className="w-3 h-3 mr-1" />
            退货
          </span>
        );
      case 'adjust':
        return (
          <span className="badge bg-danger/10 text-danger border border-danger/20">
            <AlertTriangle className="w-3 h-3 mr-1" />
            报损
          </span>
        );
    }
  };

  const getStockBefore = (movement: StockMovement) => {
    const book = getBookInfo(movement.bookId);
    if (!book) return 0;
    switch (movement.type) {
      case 'in':
        return Math.max(0, book.stock - movement.quantity);
      case 'out':
      case 'return':
        return book.stock + movement.quantity;
      case 'adjust':
        return book.stock + 3;
      default:
        return book.stock;
    }
  };

  const getStockAfter = (movement: StockMovement) => {
    const book = getBookInfo(movement.bookId);
    if (!book) return 0;
    return book.stock;
  };

  const formatDateTime = (iso: string) => {
    const d = new Date(iso);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(
      d.getMinutes()
    ).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-serif font-semibold text-ink-primary">
          库存变动记录
        </h1>
        <p className="text-sm text-ink-secondary mt-1">
          查看所有库存变动的历史记录，共 {filteredMovements.length} 条
        </p>
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[240px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted" />
            <input
              type="text"
              placeholder="搜索书名或ISBN..."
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
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as MovementTypeFilter);
                setCurrentPage(1);
              }}
            >
              <option value="all">全部类型</option>
              <option value="in">入库</option>
              <option value="out">出库</option>
              <option value="return">退货</option>
              <option value="adjust">报损</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-ink-muted" />
            <input
              type="date"
              className="input w-auto"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setCurrentPage(1);
              }}
            />
            <span className="text-ink-muted">至</span>
            <input
              type="date"
              className="input w-auto"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: '入库次数',
            value: allMovements.filter((m) => m.type === 'in').length,
            color: 'success',
            icon: ArrowDownCircle,
          },
          {
            label: '出库次数',
            value: allMovements.filter((m) => m.type === 'out').length,
            color: 'primary',
            icon: ArrowUpCircle,
          },
          {
            label: '退货次数',
            value: allMovements.filter((m) => m.type === 'return').length,
            color: 'warning',
            icon: RotateCcw,
          },
          {
            label: '报损次数',
            value: allMovements.filter((m) => m.type === 'adjust').length,
            color: 'danger',
            icon: AlertTriangle,
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="card p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-ink-secondary">{stat.label}</p>
                  <p className="text-2xl font-serif font-semibold text-ink-primary mt-1">
                    {stat.value}
                  </p>
                </div>
                <div
                  className={cn(
                    'w-10 h-10 rounded-lg flex items-center justify-center',
                    stat.color === 'success' && 'bg-success/10 text-success',
                    stat.color === 'primary' && 'bg-primary/10 text-primary',
                    stat.color === 'warning' && 'bg-warning/10 text-warning',
                    stat.color === 'danger' && 'bg-danger/10 text-danger'
                  )}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="th">时间</th>
                <th className="th">图书</th>
                <th className="th">类型</th>
                <th className="th text-center">变动数量</th>
                <th className="th text-center">变动前库存</th>
                <th className="th text-center">变动后库存</th>
                <th className="th">操作人</th>
                <th className="th">备注</th>
              </tr>
            </thead>
            <tbody>
              {paginatedMovements.length === 0 ? (
                <tr>
                  <td colSpan={8} className="td text-center py-12">
                    <div className="flex flex-col items-center gap-3">
                      <BookOpen className="w-12 h-12 text-ink-muted" />
                      <p className="text-ink-secondary">暂无库存变动记录</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedMovements.map((movement) => {
                  const book = getBookInfo(movement.bookId);
                  return (
                    <tr
                      key={movement.id}
                      className="hover:bg-bg-warm/30 transition-colors"
                    >
                      <td className="td text-ink-secondary whitespace-nowrap">
                        {formatDateTime(movement.createdAt)}
                      </td>
                      <td className="td">
                        {book ? (
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-10 rounded bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center flex-shrink-0">
                              <BookOpen className="w-4 h-4 text-primary" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-ink-primary truncate max-w-[160px]">
                                {book.title}
                              </p>
                              <p className="text-xs text-ink-muted font-mono">
                                {book.isbn}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <span className="text-ink-muted">未知图书</span>
                        )}
                      </td>
                      <td className="td">{getTypeBadge(movement.type)}</td>
                      <td className="td text-center">
                        <span
                          className={cn(
                            'font-semibold',
                            movement.type === 'in'
                              ? 'text-success'
                              : movement.type === 'out' || movement.type === 'return'
                              ? 'text-danger'
                              : 'text-warning'
                          )}
                        >
                          {movement.type === 'in' ? '+' : '-'}
                          {movement.quantity}
                        </span>
                      </td>
                      <td className="td text-center text-ink-secondary">
                        {getStockBefore(movement)}
                      </td>
                      <td className="td text-center font-medium text-ink-primary">
                        {getStockAfter(movement)}
                      </td>
                      <td className="td text-ink-secondary">{movement.operatorName}</td>
                      <td className="td text-ink-muted text-sm max-w-[200px] truncate">
                        {movement.reason || '-'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-border bg-bg-warm/30">
            <p className="text-sm text-ink-secondary">
              共 {filteredMovements.length} 条记录，第 {currentPage} / {totalPages} 页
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
    </div>
  );
}
