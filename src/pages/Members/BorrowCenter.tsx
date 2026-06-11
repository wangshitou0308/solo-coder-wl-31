import { useState, useMemo } from 'react';
import {
  Search,
  BookMarked,
  User,
  Calendar,
  CreditCard,
  AlertTriangle,
  CheckCircle,
  Clock,
  RotateCcw,
  Plus,
  Info,
  BookOpen,
  Filter,
} from 'lucide-react';
import { useStore, type BorrowStatus, type Member } from '@/store';
import { cn } from '@/lib/utils';

const BORROW_PERIODS = [
  { days: 7, label: '7天' },
  { days: 14, label: '14天（推荐）' },
  { days: 30, label: '30天' },
  { days: 60, label: '60天' },
];

const BORROW_STATUS: Record<BorrowStatus, { label: string; className: string }> = {
  BORROWED: { label: '借阅中', className: 'bg-primary/10 text-primary' },
  RETURNED: { label: '已归还', className: 'bg-success/10 text-success' },
  OVERDUE: { label: '已逾期', className: 'bg-danger/10 text-danger' },
};

export default function BorrowCenter() {
  const { members, books, borrowRecords, addBorrowRecord, returnBook } = useStore();

  const [memberSearch, setMemberSearch] = useState('');
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [bookSearch, setBookSearch] = useState('');
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [borrowDays, setBorrowDays] = useState(14);
  const [statusFilter, setStatusFilter] = useState<'all' | BorrowStatus>('all');

  const filteredMembers = useMemo(() => {
    if (!memberSearch.trim()) return [];
    const keyword = memberSearch.toLowerCase();
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(keyword) ||
        m.phone.includes(keyword) ||
        m.memberNo.toLowerCase().includes(keyword)
    ).slice(0, 5);
  }, [members, memberSearch]);

  const filteredBooks = useMemo(() => {
    if (!bookSearch.trim()) return [];
    const keyword = bookSearch.toLowerCase();
    return books.filter(
      (b) =>
        b.title.toLowerCase().includes(keyword) ||
        b.author.toLowerCase().includes(keyword) ||
        b.isbn.includes(keyword)
    ).slice(0, 5);
  }, [books, bookSearch]);

  const selectedBook = useMemo(() => books.find((b) => b.id === selectedBookId), [books, selectedBookId]);

  const activeBorrows = useMemo(
    () => borrowRecords.filter((b) => b.status === 'BORROWED' || b.status === 'OVERDUE'),
    [borrowRecords]
  );

  const filteredHistory = useMemo(() => {
    if (statusFilter === 'all') return borrowRecords;
    return borrowRecords.filter((b) => b.status === statusFilter);
  }, [borrowRecords, statusFilter]);

  const deposit = selectedBook ? Math.max(20, Math.round(selectedBook.price * 0.5)) : 0;

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('zh-CN');
  };

  const formatDateTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getDueDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + borrowDays);
    return date.toLocaleDateString('zh-CN');
  };

  const handleBorrow = () => {
    if (!selectedMember || !selectedBook) return;
    const borrowDate = new Date().toISOString().split('T')[0];
    const dueDateObj = new Date();
    dueDateObj.setDate(dueDateObj.getDate() + borrowDays);
    const dueDate = dueDateObj.toISOString().split('T')[0];

    addBorrowRecord({
      memberId: selectedMember.id,
      memberName: selectedMember.name,
      bookId: selectedBook.id,
      bookTitle: selectedBook.title,
      borrowDate,
      dueDate,
      deposit,
      status: 'BORROWED',
      returnDate: null,
      overdueFee: 0,
    });

    setSelectedMember(null);
    setSelectedBookId(null);
    setMemberSearch('');
    setBookSearch('');
    setBorrowDays(14);
  };

  const handleReturn = (borrowId: string) => {
    returnBook(borrowId);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-serif font-semibold text-ink-primary">图书借阅中心</h1>
        <p className="text-sm text-ink-secondary mt-1">登记会员借阅、管理归还记录与逾期追踪</p>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-3 mb-5">
          <BookMarked className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-serif font-semibold text-ink-primary">借阅登记</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-ink-secondary mb-2">选择会员</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted" />
              <input
                type="text"
                className="input pl-10"
                placeholder="搜索姓名、手机号或会员号"
                value={memberSearch}
                onChange={(e) => {
                  setMemberSearch(e.target.value);
                  setSelectedMember(null);
                }}
              />
            </div>
            {filteredMembers.length > 0 && !selectedMember && (
              <div className="mt-2 border border-border rounded-xl overflow-hidden bg-white shadow-paper">
                {filteredMembers.map((member) => (
                  <button
                    key={member.id}
                    className="w-full flex items-center gap-3 p-3 hover:bg-bg-warm transition-colors text-left border-b border-border last:border-b-0"
                    onClick={() => {
                      setSelectedMember(member);
                      setMemberSearch(member.name);
                    }}
                  >
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-ink-primary">{member.name}</p>
                      <p className="text-xs text-ink-muted">{member.memberNo} · {member.phone}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
            {selectedMember && (
              <div className="mt-3 p-3 rounded-xl bg-primary/5 border border-primary/20 flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-ink-primary">{selectedMember.name}</p>
                  <p className="text-xs text-ink-muted">{selectedMember.memberNo} · {selectedMember.phone}</p>
                </div>
                <button
                  className="text-ink-muted hover:text-danger transition-colors p-1"
                  onClick={() => {
                    setSelectedMember(null);
                    setMemberSearch('');
                  }}
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-secondary mb-2">选择图书</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted" />
              <input
                type="text"
                className="input pl-10"
                placeholder="搜索书名、作者或ISBN"
                value={bookSearch}
                onChange={(e) => {
                  setBookSearch(e.target.value);
                  setSelectedBookId(null);
                }}
              />
            </div>
            {filteredBooks.length > 0 && !selectedBook && (
              <div className="mt-2 border border-border rounded-xl overflow-hidden bg-white shadow-paper">
                {filteredBooks.map((book) => (
                  <button
                    key={book.id}
                    className={cn(
                      'w-full flex items-center gap-3 p-3 hover:bg-bg-warm transition-colors text-left border-b border-border last:border-b-0',
                      book.stock <= 0 && 'opacity-50 cursor-not-allowed'
                    )}
                    onClick={() => {
                      if (book.stock > 0) {
                        setSelectedBookId(book.id);
                        setBookSearch(book.title);
                      }
                    }}
                    disabled={book.stock <= 0}
                  >
                    <div className="w-9 h-9 rounded-lg bg-secondary/10 flex items-center justify-center flex-shrink-0">
                      <BookOpen className="w-4 h-4 text-secondary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-ink-primary truncate">{book.title}</p>
                      <p className="text-xs text-ink-muted">{book.author} · 库存 {book.stock}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
            {selectedBook && (
              <div className="mt-3 p-3 rounded-xl bg-secondary/5 border border-secondary/20 flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-secondary/15 flex items-center justify-center flex-shrink-0">
                  <BookOpen className="w-4 h-4 text-secondary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-ink-primary truncate">{selectedBook.title}</p>
                  <p className="text-xs text-ink-muted">{selectedBook.author} · ¥{selectedBook.price.toFixed(2)}</p>
                </div>
                <button
                  className="text-ink-muted hover:text-danger transition-colors p-1"
                  onClick={() => {
                    setSelectedBookId(null);
                    setBookSearch('');
                  }}
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-ink-secondary mb-2">借阅期限</label>
            <div className="grid grid-cols-2 gap-2">
              {BORROW_PERIODS.map((period) => (
                <button
                  key={period.days}
                  className={cn(
                    'px-4 py-2.5 rounded-xl text-sm font-medium transition-all border',
                    borrowDays === period.days
                      ? 'bg-primary text-white border-primary shadow-paper'
                      : 'bg-white text-ink-secondary border-border hover:border-primary/40 hover:text-primary'
                  )}
                  onClick={() => setBorrowDays(period.days)}
                >
                  {period.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-secondary mb-2">应还日期</label>
            <div className="p-3 rounded-xl bg-bg-warm/50 border border-border flex items-center gap-3">
              <Calendar className="w-5 h-5 text-primary flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-ink-primary">{getDueDate()}</p>
                <p className="text-xs text-ink-muted">借阅 {borrowDays} 天后到期</p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-secondary mb-2">押金金额</label>
            <div className="p-3 rounded-xl bg-accent/8 border border-accent/25 flex items-center gap-3">
              <CreditCard className="w-5 h-5 text-accent flex-shrink-0" />
              <div>
                <p className="text-lg font-bold font-serif text-accent">¥{deposit.toFixed(2)}</p>
                <p className="text-xs text-ink-muted">按书价 50% 收取，归还时退还</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-4">
          <div className="flex items-start gap-2 text-xs text-ink-muted">
            <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <p>逾期费用：每天 0.5 元，逾期超过 30 天将扣除押金</p>
          </div>
          <button
            className={cn(
              'btn-primary gap-2',
              (!selectedMember || !selectedBook) && 'opacity-50 cursor-not-allowed'
            )}
            onClick={handleBorrow}
            disabled={!selectedMember || !selectedBook}
          >
            <Plus className="w-4 h-4" />
            确认借阅
          </button>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-warning" />
            <h2 className="text-lg font-serif font-semibold text-ink-primary">
              当前借阅中
              <span className="ml-2 text-sm font-normal text-ink-muted">({activeBorrows.length} 本)</span>
            </h2>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="th">会员</th>
                <th className="th">图书</th>
                <th className="th">借阅日期</th>
                <th className="th">应还日期</th>
                <th className="th">押金</th>
                <th className="th">状态</th>
                <th className="th text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {activeBorrows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="td text-center py-12 text-ink-secondary">
                    当前没有借阅中的图书
                  </td>
                </tr>
              ) : (
                activeBorrows.map((borrow) => {
                  const member = members.find((m) => m.id === borrow.memberId);
                  const statusCfg = BORROW_STATUS[borrow.status];
                  return (
                    <tr key={borrow.id} className="hover:bg-bg-warm/30 transition-colors">
                      <td className="td">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                            <User className="w-4 h-4 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium text-ink-primary">{borrow.memberName}</p>
                            <p className="text-xs text-ink-muted">{member?.phone}</p>
                          </div>
                        </div>
                      </td>
                      <td className="td font-medium">{borrow.bookTitle}</td>
                      <td className="td text-sm">{formatDate(borrow.borrowDate)}</td>
                      <td className="td text-sm">
                        <span className={borrow.status === 'OVERDUE' ? 'text-danger font-medium' : ''}>
                          {formatDate(borrow.dueDate)}
                        </span>
                      </td>
                      <td className="td font-mono">¥{borrow.deposit.toFixed(2)}</td>
                      <td className="td">
                        <span className={cn('badge', statusCfg.className)}>
                          {borrow.status === 'OVERDUE' && <AlertTriangle className="w-3 h-3 mr-1" />}
                          {statusCfg.label}
                        </span>
                      </td>
                      <td className="td text-right">
                        <button
                          className="btn-secondary text-sm py-1.5 px-3 gap-1"
                          onClick={() => handleReturn(borrow.id)}
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          归还
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <BookMarked className="w-5 h-5 text-secondary" />
            <h2 className="text-lg font-serif font-semibold text-ink-primary">借阅历史</h2>
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-ink-muted" />
            {(['all', 'BORROWED', 'RETURNED', 'OVERDUE'] as const).map((status) => (
              <button
                key={status}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                  statusFilter === status
                    ? 'bg-primary text-white'
                    : 'bg-bg-warm text-ink-secondary hover:bg-border'
                )}
                onClick={() => setStatusFilter(status)}
              >
                {status === 'all' ? '全部' : BORROW_STATUS[status].label}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="th">会员</th>
                <th className="th">图书</th>
                <th className="th">借阅日期</th>
                <th className="th">应还日期</th>
                <th className="th">归还日期</th>
                <th className="th">押金</th>
                <th className="th">逾期费用</th>
                <th className="th">状态</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={8} className="td text-center py-12 text-ink-secondary">
                    暂无借阅记录
                  </td>
                </tr>
              ) : (
                filteredHistory.map((borrow) => {
                  const statusCfg = BORROW_STATUS[borrow.status];
                  return (
                    <tr key={borrow.id} className="hover:bg-bg-warm/30 transition-colors">
                      <td className="td font-medium">{borrow.memberName}</td>
                      <td className="td">{borrow.bookTitle}</td>
                      <td className="td text-sm">{formatDate(borrow.borrowDate)}</td>
                      <td className="td text-sm">{formatDate(borrow.dueDate)}</td>
                      <td className="td text-sm">
                        {borrow.returnDate ? formatDate(borrow.returnDate) : <span className="text-ink-muted">-</span>}
                      </td>
                      <td className="td font-mono">¥{borrow.deposit.toFixed(2)}</td>
                      <td className="td">
                        {borrow.overdueFee > 0 ? (
                          <span className="text-danger font-semibold">¥{borrow.overdueFee.toFixed(2)}</span>
                        ) : (
                          <span className="text-ink-muted">-</span>
                        )}
                      </td>
                      <td className="td">
                        <span className={cn('badge', statusCfg.className)}>
                          {borrow.status === 'OVERDUE' && <AlertTriangle className="w-3 h-3 mr-1" />}
                          {statusCfg.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card p-5 bg-gradient-to-r from-amber-50/60 to-orange-50/60 border-amber-200">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-5 h-5 text-amber-700" />
          </div>
          <div>
            <h3 className="font-semibold text-ink-primary mb-1">逾期规则说明</h3>
            <ul className="text-sm text-ink-secondary space-y-1">
              <li>• 图书逾期归还：每逾期 1 天收取 <span className="font-semibold text-primary">0.5 元</span> 逾期费用</li>
              <li>• 逾期超过 <span className="font-semibold text-primary">30 天</span> 未归还，将扣除全额押金并暂停借阅权限</li>
              <li>• 归还时需检查图书状况，如有严重损坏将按书价的 50%~100% 收取赔偿费</li>
              <li>• 会员可在到期前申请续借一次（需图书无其他预约），续借期限与原借阅期限相同</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
