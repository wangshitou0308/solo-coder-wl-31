import { useState, useMemo, useRef, useEffect } from 'react';
import {
  Minus,
  Plus,
  Trash2,
  Search,
  User,
  CreditCard,
  Smartphone,
  Banknote,
  Landmark,
  Wallet,
  CheckCircle,
  X,
  ScanLine,
  Tag,
  Receipt,
  Coins,
  ShoppingCart,
  ArrowRight,
} from 'lucide-react';
import { useStore, type CartItem, type Member } from '@/store';
import { cn } from '@/lib/utils';

type PayMethod = 'cash' | 'wechat' | 'alipay' | 'card' | 'stored';

const levelMap: Record<string, { label: string; color: string; discount: number }> = {
  PLATINUM: { label: '铂金会员', color: 'bg-purple-100 text-purple-700', discount: 0.85 },
  GOLD: { label: '黄金会员', color: 'bg-yellow-100 text-yellow-700', discount: 0.9 },
  SILVER: { label: '白银会员', color: 'bg-gray-100 text-gray-700', discount: 0.95 },
  BRONZE: { label: '青铜会员', color: 'bg-orange-100 text-orange-700', discount: 0.98 },
};

const payMethods: Array<{
  key: PayMethod;
  label: string;
  icon: typeof Banknote;
  color: string;
}> = [
  { key: 'cash', label: '现金', icon: Banknote, color: 'bg-green-50 border-green-200 text-green-700' },
  { key: 'wechat', label: '微信', icon: Smartphone, color: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
  { key: 'alipay', label: '支付宝', icon: CreditCard, color: 'bg-blue-50 border-blue-200 text-blue-700' },
  { key: 'card', label: '银行卡', icon: Landmark, color: 'bg-indigo-50 border-indigo-200 text-indigo-700' },
  { key: 'stored', label: '储值卡', icon: Wallet, color: 'bg-amber-50 border-amber-200 text-amber-700' },
];

const mockCoupons = [
  { id: '1', name: '满100减20优惠券', value: 20, type: 'fixed' as const, minAmount: 100 },
  { id: '2', name: '新购书9折券', value: 10, type: 'percent' as const, minAmount: 0 },
];

export default function Checkout() {
  const {
    books,
    members,
    cartItems,
    currentMember,
    addCartItem,
    removeCartItem,
    updateCartItemQuantity,
    clearCart,
    setCurrentMember,
    addOrder,
    addMemberPoints,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [memberQuery, setMemberQuery] = useState('');
  const [selectedPayMethod, setSelectedPayMethod] = useState<PayMethod>('wechat');
  const [cashReceived, setCashReceived] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [selectedCouponId, setSelectedCouponId] = useState<string | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastOrderNo, setLastOrderNo] = useState('');

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    searchInputRef.current?.focus();
  }, []);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return books
      .filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.isbn.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [searchQuery, books]);

  const memberResults = useMemo(() => {
    if (!memberQuery.trim()) return [];
    const q = memberQuery.toLowerCase();
    return members
      .filter((m) => m.phone.includes(q) || m.name.toLowerCase().includes(q))
      .slice(0, 5);
  }, [memberQuery, members]);

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems]
  );

  const memberDiscount = useMemo(() => {
    if (!currentMember) return 0;
    const discount = levelMap[currentMember.level]?.discount ?? 1;
    return subtotal * (1 - discount);
  }, [subtotal, currentMember]);

  const couponDiscount = useMemo(() => {
    if (!selectedCouponId) return 0;
    const coupon = mockCoupons.find((c) => c.id === selectedCouponId);
    if (!coupon) return 0;
    const effectiveTotal = subtotal - memberDiscount;
    if (effectiveTotal < coupon.minAmount) return 0;
    if (coupon.type === 'fixed') return coupon.value;
    return effectiveTotal * (coupon.value / 100);
  }, [selectedCouponId, subtotal, memberDiscount]);

  const payAmount = Math.max(0, subtotal - memberDiscount - couponDiscount);

  const change = useMemo(() => {
    if (selectedPayMethod !== 'cash' || !cashReceived) return 0;
    const received = parseFloat(cashReceived) || 0;
    return Math.max(0, received - payAmount);
  }, [cashReceived, selectedPayMethod, payAmount]);

  const handleAddToCart = (bookId: string) => {
    const book = books.find((b) => b.id === bookId);
    if (book && book.stock > 0) {
      addCartItem(book);
      setSearchQuery('');
      searchInputRef.current?.focus();
    }
  };

  const handleSelectMember = (member: Member) => {
    setCurrentMember(member);
    setMemberQuery('');
  };

  const handleClearMember = () => {
    setCurrentMember(null);
    setSelectedCouponId(null);
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    if (selectedPayMethod === 'cash') {
      const received = parseFloat(cashReceived) || 0;
      if (received < payAmount) return;
    }

    const orderNo = 'DD' + Date.now().toString().slice(-10);
    addOrder({
      orderNo,
      memberId: currentMember?.id,
      memberName: currentMember?.name,
      items: cartItems.map((item, index) => ({
        id: Date.now().toString() + index,
        bookId: item.bookId,
        bookTitle: item.bookTitle,
        price: item.price,
        quantity: item.quantity,
        subtotal: item.price * item.quantity,
      })),
      totalAmount: subtotal,
      discountAmount: memberDiscount + couponDiscount,
      couponAmount: couponDiscount,
      payAmount,
      payMethod: selectedPayMethod.toUpperCase() as 'CASH' | 'WECHAT' | 'ALIPAY' | 'CARD' | 'STORED',
      status: 'PAID',
    });

    if (currentMember) {
      addMemberPoints(currentMember.id, Math.floor(payAmount), `订单消费 ${orderNo}`);
    }

    setLastOrderNo(orderNo);
    setShowSuccess(true);
    setShowReceipt(true);
  };

  const handleNewOrder = () => {
    clearCart();
    setCurrentMember(null);
    setSelectedCouponId(null);
    setCashReceived('');
    setShowSuccess(false);
    setShowReceipt(false);
    setLastOrderNo('');
    searchInputRef.current?.focus();
  };

  return (
    <div className="h-full flex flex-col gap-4 -m-6">
      <div className="flex-1 flex gap-4 p-6 pb-0 min-h-0">
        <div className="w-[420px] flex flex-col card shrink-0">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-primary" />
              <h2 className="font-serif text-lg font-semibold text-ink-primary">购物车</h2>
              <span className="badge bg-primary/10 text-primary">
                {cartItems.reduce((sum, i) => sum + i.quantity, 0)} 件
              </span>
            </div>
            {cartItems.length > 0 && (
              <button
                onClick={clearCart}
                className="text-sm text-ink-muted hover:text-danger transition-colors"
              >
                清空
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {cartItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-ink-muted">
                <ShoppingCart className="w-16 h-16 mb-3 opacity-30" />
                <p className="text-sm">购物车为空</p>
                <p className="text-xs mt-1">扫码或搜索添加图书</p>
              </div>
            ) : (
              cartItems.map((item) => (
                <CartItemRow
                  key={item.bookId}
                  item={item}
                  onMinus={() => {
                    if (item.quantity <= 1) {
                      removeCartItem(item.bookId);
                    } else {
                      updateCartItemQuantity(item.bookId, item.quantity - 1);
                    }
                  }}
                  onPlus={() => updateCartItemQuantity(item.bookId, item.quantity + 1)}
                  onRemove={() => removeCartItem(item.bookId)}
                />
              ))
            )}
          </div>
        </div>

        <div className="flex-1 flex flex-col gap-4 min-w-0">
          <div className="card">
            <div className="px-5 py-4 border-b border-border flex items-center gap-2">
              <ScanLine className="w-5 h-5 text-primary" />
              <h2 className="font-serif text-lg font-semibold text-ink-primary">扫码/搜索</h2>
            </div>
            <div className="p-5">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-muted" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="扫描条码或输入 ISBN / 书名 / 作者..."
                  className="input pl-12 py-4 text-lg"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && searchResults.length > 0) {
                      handleAddToCart(searchResults[0].id);
                    }
                  }}
                />
              </div>

              {searchResults.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {searchResults.map((book) => (
                    <button
                      key={book.id}
                      onClick={() => handleAddToCart(book.id)}
                      disabled={book.stock <= 0}
                      className={cn(
                        'flex items-start gap-3 p-3 rounded-xl border transition-all text-left',
                        book.stock > 0
                          ? 'border-border hover:border-primary hover:bg-primary/5 cursor-pointer'
                          : 'border-border bg-bg-warm/50 opacity-60 cursor-not-allowed'
                      )}
                    >
                      <div className="w-12 h-16 bg-bg-warm rounded-md flex items-center justify-center shrink-0">
                        <span className="text-2xl">📖</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-ink-primary truncate">{book.title}</p>
                        <p className="text-xs text-ink-muted truncate">{book.author}</p>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-primary font-semibold">
                            ¥{book.price.toFixed(2)}
                          </span>
                          <span className={cn(
                            'text-xs',
                            book.stock > 0 ? 'text-success' : 'text-danger'
                          )}>
                            库存 {book.stock}
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="card flex-1 flex flex-col min-h-0">
            <div className="px-5 py-4 border-b border-border flex items-center gap-2">
              <Receipt className="w-5 h-5 text-primary" />
              <h2 className="font-serif text-lg font-semibold text-ink-primary">结算</h2>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <div>
                <label className="label flex items-center gap-1">
                  <User className="w-4 h-4" />
                  会员信息
                </label>
                {currentMember ? (
                  <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-full bg-primary text-white flex items-center justify-center font-serif text-lg">
                          {currentMember.name.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-ink-primary">{currentMember.name}</p>
                            <span
                              className={cn(
                                'badge',
                                levelMap[currentMember.level]?.color
                              )}
                            >
                              {levelMap[currentMember.level]?.label}
                            </span>
                          </div>
                          <p className="text-sm text-ink-muted">{currentMember.phone}</p>
                        </div>
                      </div>
                      <button
                        onClick={handleClearMember}
                        className="p-1.5 rounded-lg hover:bg-surface text-ink-muted hover:text-danger transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-3 mt-4 pt-3 border-t border-primary/10">
                      <div>
                        <p className="text-xs text-ink-muted">可用积分</p>
                        <p className="font-semibold text-ink-primary flex items-center gap-1">
                          <Coins className="w-4 h-4 text-accent" />
                          {currentMember.points}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-ink-muted">储值余额</p>
                        <p className="font-semibold text-ink-primary">¥0.00</p>
                      </div>
                      <div>
                        <p className="text-xs text-ink-muted">可用优惠券</p>
                        <p className="font-semibold text-ink-primary flex items-center gap-1">
                          <Tag className="w-4 h-4 text-warning" />
                          {mockCoupons.length} 张
                        </p>
                      </div>
                    </div>

                    {mockCoupons.length > 0 && (
                      <div className="mt-4 space-y-2">
                        <p className="text-xs text-ink-muted font-medium">选择优惠券</p>
                        {mockCoupons.map((coupon) => {
                          const canUse = subtotal - memberDiscount >= coupon.minAmount;
                          const isSelected = selectedCouponId === coupon.id;
                          return (
                            <button
                              key={coupon.id}
                              onClick={() =>
                                canUse && setSelectedCouponId(isSelected ? null : coupon.id)
                              }
                              disabled={!canUse}
                              className={cn(
                                'w-full flex items-center justify-between p-3 rounded-lg border transition-all text-left',
                                isSelected
                                  ? 'border-primary bg-primary/5'
                                  : canUse
                                  ? 'border-border hover:border-primary/50'
                                  : 'border-border bg-bg-warm/50 opacity-50 cursor-not-allowed'
                              )}
                            >
                              <div className="flex items-center gap-3">
                                <div
                                  className={cn(
                                    'w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors',
                                    isSelected
                                      ? 'border-primary bg-primary'
                                      : 'border-border'
                                  )}
                                >
                                  {isSelected && (
                                    <CheckCircle className="w-3 h-3 text-white" />
                                  )}
                                </div>
                                <div>
                                  <p className="text-sm font-medium text-ink-primary">
                                    {coupon.name}
                                  </p>
                                  {coupon.minAmount > 0 && (
                                    <p className="text-xs text-ink-muted">
                                      满 ¥{coupon.minAmount} 可用
                                    </p>
                                  )}
                                </div>
                              </div>
                              <span className="text-primary font-semibold">
                                {coupon.type === 'fixed'
                                  ? `-¥${coupon.value}`
                                  : `${coupon.value}% OFF`}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted" />
                    <input
                      type="text"
                      value={memberQuery}
                      onChange={(e) => setMemberQuery(e.target.value)}
                      placeholder="输入手机号或会员姓名..."
                      className="input pl-11"
                    />
                    {memberResults.length > 0 && (
                      <div className="absolute top-full left-0 right-0 mt-2 bg-surface border border-border rounded-xl shadow-paper-lg overflow-hidden z-10">
                        {memberResults.map((member) => (
                          <button
                            key={member.id}
                            onClick={() => handleSelectMember(member)}
                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-bg-warm transition-colors text-left"
                          >
                            <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-serif">
                              {member.name.charAt(0)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="font-medium text-ink-primary truncate">
                                  {member.name}
                                </p>
                                <span
                                  className={cn(
                                    'badge text-xs',
                                    levelMap[member.level]?.color
                                  )}
                                >
                                  {levelMap[member.level]?.label}
                                </span>
                              </div>
                              <p className="text-sm text-ink-muted">{member.phone}</p>
                            </div>
                            <ArrowRight className="w-4 h-4 text-ink-muted" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-2 p-4 rounded-xl bg-bg-warm/30">
                <div className="flex justify-between text-sm">
                  <span className="text-ink-secondary">商品总额</span>
                  <span className="text-ink-primary">¥{subtotal.toFixed(2)}</span>
                </div>
                {memberDiscount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-ink-secondary">
                      会员折扣 ({levelMap[currentMember?.level]?.label || currentMember?.level})
                    </span>
                    <span className="text-success">-¥{memberDiscount.toFixed(2)}</span>
                  </div>
                )}
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-ink-secondary">优惠券抵扣</span>
                    <span className="text-success">-¥{couponDiscount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-border">
                  <span className="font-medium text-ink-primary">应付金额</span>
                  <span className="text-2xl font-serif font-bold text-primary">
                    ¥{payAmount.toFixed(2)}
                  </span>
                </div>
              </div>

              <div>
                <label className="label">支付方式</label>
                <div className="grid grid-cols-5 gap-3">
                  {payMethods.map((pm) => {
                    const Icon = pm.icon;
                    const isSelected = selectedPayMethod === pm.key;
                    return (
                      <button
                        key={pm.key}
                        onClick={() => setSelectedPayMethod(pm.key)}
                        className={cn(
                          'flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all',
                          isSelected
                            ? pm.color + ' border-current shadow-paper'
                            : 'border-border bg-surface hover:border-primary/30 text-ink-secondary'
                        )}
                      >
                        <Icon className="w-6 h-6" />
                        <span className="text-sm font-medium">{pm.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedPayMethod === 'cash' && (
                <div>
                  <label className="label">实收金额</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted text-lg">
                      ¥
                    </span>
                    <input
                      type="number"
                      value={cashReceived}
                      onChange={(e) => setCashReceived(e.target.value)}
                      placeholder="请输入实收金额"
                      className="input pl-10 py-3 text-lg font-semibold"
                    />
                  </div>
                  {change > 0 && (
                    <div className="mt-2 flex justify-between text-sm">
                      <span className="text-ink-secondary">找零金额</span>
                      <span className="text-success font-semibold text-lg">
                        ¥{change.toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <button
                onClick={handleCheckout}
                disabled={
                  cartItems.length === 0 ||
                  (selectedPayMethod === 'cash' &&
                    (parseFloat(cashReceived) || 0) < payAmount)
                }
                className={cn(
                  'w-full py-4 rounded-xl text-white font-semibold text-lg transition-all flex items-center justify-center gap-2',
                  cartItems.length > 0
                    ? 'bg-primary hover:bg-primary-dark shadow-warm hover:shadow-paper-lg hover:-translate-y-0.5'
                    : 'bg-ink-muted cursor-not-allowed'
                )}
              >
                <CheckCircle className="w-5 h-5" />
                确认收款 ¥{payAmount.toFixed(2)}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-6 mb-6 card px-8 py-5 flex items-center justify-between bg-gradient-to-r from-primary/5 via-accent/5 to-primary/5">
        <div className="text-center">
          <p className="text-sm text-ink-muted mb-1">商品总额</p>
          <p className="text-3xl font-serif font-bold text-ink-primary">
            ¥{subtotal.toFixed(2)}
          </p>
        </div>
        <div className="h-12 w-px bg-border" />
        <div className="text-center">
          <p className="text-sm text-ink-muted mb-1">优惠金额</p>
          <p className="text-3xl font-serif font-bold text-success">
            -¥{(memberDiscount + couponDiscount).toFixed(2)}
          </p>
        </div>
        <div className="h-12 w-px bg-border" />
        <div className="text-center">
          <p className="text-sm text-ink-muted mb-1">应付金额</p>
          <p className="text-4xl font-serif font-bold text-primary">
            ¥{payAmount.toFixed(2)}
          </p>
        </div>
        <div className="h-12 w-px bg-border" />
        <div className="text-center">
          <p className="text-sm text-ink-muted mb-1">
            {selectedPayMethod === 'cash' ? '实收/找零' : '支付方式'}
          </p>
          {selectedPayMethod === 'cash' ? (
            <p className="text-2xl font-serif font-bold text-ink-primary">
              {cashReceived ? `¥${parseFloat(cashReceived).toFixed(2)}` : '--'}
              {change > 0 && (
                <span className="text-success text-lg ml-2">/ ¥{change.toFixed(2)}</span>
              )}
            </p>
          ) : (
            <p className="text-2xl font-serif font-bold text-ink-primary capitalize">
              {payMethods.find((m) => m.key === selectedPayMethod)?.label}
            </p>
          )}
        </div>
      </div>

      {showSuccess && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-surface rounded-2xl shadow-paper-lg w-[480px] max-h-[90vh] overflow-hidden animate-slide-up">
            {showReceipt ? (
              <>
                <div className="p-6 border-b border-border text-center bg-primary/5">
                  <div className="w-16 h-16 mx-auto rounded-full bg-success/10 flex items-center justify-center mb-3">
                    <CheckCircle className="w-10 h-10 text-success" />
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-ink-primary">
                    收款成功
                  </h3>
                  <p className="text-sm text-ink-muted mt-1">
                    订单号：{lastOrderNo}
                  </p>
                </div>
                <div className="p-6 max-h-[50vh] overflow-y-auto">
                  <div className="text-center mb-4">
                    <p className="font-serif text-lg font-semibold">书香阁</p>
                    <p className="text-xs text-ink-muted">收银小票</p>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between text-ink-muted">
                      <span>时间</span>
                      <span>{new Date().toLocaleString('zh-CN')}</span>
                    </div>
                    <div className="flex justify-between text-ink-muted">
                      <span>收银员</span>
                      <span>管理员</span>
                    </div>
                    {currentMember && (
                      <div className="flex justify-between text-ink-muted">
                        <span>会员</span>
                        <span>{currentMember.name}</span>
                      </div>
                    )}
                  </div>
                  <div className="my-4 border-t border-dashed border-border" />
                  <div className="space-y-2 text-sm">
                    {cartItems.map((item) => (
                      <div key={item.bookId} className="flex justify-between">
                        <span className="text-ink-primary truncate flex-1">
                          {item.bookTitle} × {item.quantity}
                        </span>
                        <span className="text-ink-primary ml-2">
                          ¥{(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="my-4 border-t border-dashed border-border" />
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-ink-muted">合计</span>
                      <span className="text-ink-primary">¥{subtotal.toFixed(2)}</span>
                    </div>
                    {(memberDiscount + couponDiscount) > 0 && (
                      <div className="flex justify-between">
                        <span className="text-ink-muted">优惠</span>
                        <span className="text-success">
                          -¥{(memberDiscount + couponDiscount).toFixed(2)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-ink-muted">支付方式</span>
                      <span className="text-ink-primary capitalize">
                        {payMethods.find((m) => m.key === selectedPayMethod)?.label}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-border mt-2">
                      <span className="font-medium text-ink-primary">实收</span>
                      <span className="text-xl font-serif font-bold text-primary">
                        ¥{payAmount.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <div className="text-center mt-6 text-xs text-ink-muted">
                    <p>感谢您的光临，欢迎下次再来</p>
                    <p className="mt-1">📚 让阅读成为一种生活方式</p>
                  </div>
                </div>
                <div className="p-4 border-t border-border flex gap-3">
                  <button
                    onClick={() => setShowReceipt(false)}
                    className="btn-outline flex-1"
                  >
                    <Receipt className="w-4 h-4" />
                    隐藏小票
                  </button>
                  <button onClick={handleNewOrder} className="btn-primary flex-1">
                    新一笔订单
                  </button>
                </div>
              </>
            ) : (
              <div className="p-8 text-center">
                <div className="w-20 h-20 mx-auto rounded-full bg-success/10 flex items-center justify-center mb-4">
                  <CheckCircle className="w-12 h-12 text-success" />
                </div>
                <h3 className="font-serif text-2xl font-semibold text-ink-primary mb-2">
                  收款成功
                </h3>
                <p className="text-ink-muted mb-6">
                  订单号：{lastOrderNo} · 实收 ¥{payAmount.toFixed(2)}
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowReceipt(true)}
                    className="btn-outline flex-1"
                  >
                    <Receipt className="w-4 h-4" />
                    查看小票
                  </button>
                  <button onClick={handleNewOrder} className="btn-primary flex-1">
                    新一笔订单
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function CartItemRow({
  item,
  onMinus,
  onPlus,
  onRemove,
}: {
  item: CartItem;
  onMinus: () => void;
  onPlus: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-bg-warm/30 hover:bg-bg-warm/50 transition-colors">
      <div className="w-12 h-16 bg-surface rounded-md flex items-center justify-center shrink-0 border border-border/50">
        <span className="text-xl">📖</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-ink-primary truncate">{item.bookTitle}</p>
        <p className="text-xs text-ink-muted">ISBN: {item.isbn}</p>
        <p className="text-primary font-semibold mt-0.5">
          ¥{item.price.toFixed(2)}
        </p>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          onClick={onMinus}
          className="w-7 h-7 rounded-lg bg-surface border border-border flex items-center justify-center text-ink-secondary hover:bg-primary hover:text-white hover:border-primary transition-colors"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <span className="w-8 text-center font-semibold text-ink-primary">
          {item.quantity}
        </span>
        <button
          onClick={onPlus}
          className="w-7 h-7 rounded-lg bg-surface border border-border flex items-center justify-center text-ink-secondary hover:bg-primary hover:text-white hover:border-primary transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="w-20 text-right">
        <p className="font-semibold text-ink-primary">
          ¥{(item.price * item.quantity).toFixed(2)}
        </p>
      </div>
      <button
        onClick={onRemove}
        className="p-1.5 rounded-lg text-ink-muted hover:bg-danger/10 hover:text-danger transition-colors"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
