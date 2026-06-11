import { useState, useMemo } from 'react';
import {
  useParams,
  useNavigate,
} from 'react-router-dom';
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  Cake,
  Calendar,
  Crown,
  Wallet,
  Gift,
  CreditCard,
  BookOpen,
  BookMarked,
  Users,
  Ticket,
  Plus,
  Minus,
  Edit3,
  TrendingUp,
  TrendingDown,
  ShoppingBag,
} from 'lucide-react';
import { useStore, type MemberLevel } from '@/store';
import { cn } from '@/lib/utils';

const LEVEL_CONFIG: Record<MemberLevel, { name: string; bgClass: string; textClass: string; borderClass: string; gradientClass: string }> = {
  BRONZE: { name: '青铜会员', bgClass: 'bg-amber-900/10', textClass: 'text-amber-800', borderClass: 'border-amber-700/30', gradientClass: 'from-amber-700 to-amber-900' },
  SILVER: { name: '白银会员', bgClass: 'bg-slate-400/15', textClass: 'text-slate-600', borderClass: 'border-slate-400/30', gradientClass: 'from-slate-500 to-slate-700' },
  GOLD: { name: '黄金会员', bgClass: 'bg-yellow-500/15', textClass: 'text-yellow-700', borderClass: 'border-yellow-500/30', gradientClass: 'from-yellow-500 to-amber-600' },
  PLATINUM: { name: '铂金会员', bgClass: 'bg-teal-500/15', textClass: 'text-teal-700', borderClass: 'border-teal-500/30', gradientClass: 'from-teal-500 to-cyan-700' },
};

type TabKey = 'orders' | 'points' | 'borrow' | 'coupons' | 'events';

const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: 'orders', label: '消费记录', icon: <ShoppingBag className="w-4 h-4" /> },
  { key: 'points', label: '积分明细', icon: <Gift className="w-4 h-4" /> },
  { key: 'borrow', label: '借阅记录', icon: <BookMarked className="w-4 h-4" /> },
  { key: 'coupons', label: '优惠券', icon: <Ticket className="w-4 h-4" /> },
  { key: 'events', label: '活动参与', icon: <Users className="w-4 h-4" /> },
];

export default function MemberDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabKey>('orders');
  const { members, orders, pointsRecords, coupons, borrowRecords, eventRegistrations, events } = useStore();

  const member = useMemo(() => members.find((m) => m.id === id), [members, id]);

  const memberOrders = useMemo(() => orders.filter((o) => o.memberId === id), [orders, id]);
  const memberPoints = useMemo(() => pointsRecords.filter((p) => p.memberId === id), [pointsRecords, id]);
  const memberBorrows = useMemo(() => borrowRecords.filter((b) => b.memberId === id), [borrowRecords, id]);
  const memberCoupons = useMemo(() => coupons.filter((c) => c.memberId === id), [coupons, id]);
  const memberRegistrations = useMemo(() => {
    return eventRegistrations
      .filter((r) => r.memberId === id)
      .map((r) => ({ ...r, event: events.find((e) => e.id === r.eventId) }));
  }, [eventRegistrations, events, id]);

  const totalBooks = useMemo(() => {
    return memberOrders.reduce((sum, order) => {
      return sum + order.items.reduce((s, item) => s + item.quantity, 0);
    }, 0);
  }, [memberOrders]);

  const borrowCount = memberBorrows.length;
  const eventCount = memberRegistrations.length;

  if (!member) {
    return (
      <div className="p-12 text-center">
        <User className="w-16 h-16 text-ink-muted mx-auto mb-4" />
        <p className="text-lg text-ink-secondary mb-4">会员不存在</p>
        <button className="btn-primary" onClick={() => navigate('/members')}>
          <ArrowLeft className="w-4 h-4" />
          返回会员列表
        </button>
      </div>
    );
  }

  const levelConfig = LEVEL_CONFIG[member.level];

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

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <button
          className="p-2 rounded-lg hover:bg-bg-warm text-ink-secondary hover:text-primary transition-colors"
          onClick={() => navigate('/members')}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-serif font-semibold text-ink-primary">会员档案</h1>
          <p className="text-sm text-ink-secondary mt-0.5">查看会员详细信息与消费记录</p>
        </div>
      </div>

      <div className={cn('card p-6 bg-gradient-to-r', levelConfig.gradientClass)}>
        <div className="flex items-start gap-6 text-white">
          <div className="w-24 h-24 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0 shadow-paper">
            <User className="w-12 h-12" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-2xl font-serif font-bold">{member.name}</h2>
              <span className={cn('badge border border-white/30 bg-white/20')}>
                <Crown className="w-3 h-3 mr-1" />
                {levelConfig.name}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 opacity-80" />
                <span className="opacity-80">会员号：</span>
                <span className="font-mono font-medium">{member.memberNo}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 opacity-80" />
                <span className="opacity-80">手机：</span>
                <span className="font-medium">{member.phone}</span>
              </div>
              {member.email && (
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 opacity-80" />
                  <span className="opacity-80">邮箱：</span>
                  <span className="font-medium truncate">{member.email}</span>
                </div>
              )}
              {member.birthday && (
                <div className="flex items-center gap-2">
                  <Cake className="w-4 h-4 opacity-80" />
                  <span className="opacity-80">生日：</span>
                  <span className="font-medium">{member.birthday}</span>
                </div>
              )}
            </div>
            <div className="mt-4 flex items-center gap-2 flex-wrap">
              <Calendar className="w-4 h-4 opacity-80" />
              <span className="opacity-80 text-sm">注册日期：{member.joinDate}</span>
            </div>
            {member.preferenceTags && member.preferenceTags.length > 0 && (
              <div className="mt-3 flex items-center gap-2 flex-wrap">
                <span className="text-sm opacity-80">阅读偏好：</span>
                {member.preferenceTags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-full text-xs font-medium bg-white/20 border border-white/20"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: '累计消费', value: `¥${member.totalSpent.toLocaleString()}`, icon: <Wallet className="w-5 h-5" />, color: 'text-primary' },
          { label: '当前积分', value: member.points.toLocaleString(), icon: <Gift className="w-5 h-5" />, color: 'text-accent' },
          { label: '储值余额', value: `¥${member.storedValue.toFixed(2)}`, icon: <CreditCard className="w-5 h-5" />, color: 'text-secondary' },
          { label: '购书册数', value: `${totalBooks}册`, icon: <BookOpen className="w-5 h-5" />, color: 'text-primary' },
          { label: '借阅次数', value: `${borrowCount}次`, icon: <BookMarked className="w-5 h-5" />, color: 'text-secondary' },
          { label: '活动参与', value: `${eventCount}次`, icon: <Users className="w-5 h-5" />, color: 'text-accent' },
        ].map((stat, idx) => (
          <div key={idx} className="card p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-ink-muted">{stat.label}</p>
              <div className={stat.color}>{stat.icon}</div>
            </div>
            <p className="text-xl font-bold font-serif text-ink-primary">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="border-b border-border">
          <div className="flex overflow-x-auto">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                className={cn(
                  'px-5 py-3.5 text-sm font-medium transition-colors whitespace-nowrap flex items-center gap-2 border-b-2 -mb-px',
                  activeTab === tab.key
                    ? 'text-primary border-primary'
                    : 'text-ink-secondary border-transparent hover:text-ink-primary hover:border-border'
                )}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'orders' && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="th">下单时间</th>
                    <th className="th">订单号</th>
                    <th className="th text-right">订单金额</th>
                    <th className="th text-right">商品数</th>
                    <th className="th">状态</th>
                  </tr>
                </thead>
                <tbody>
                  {memberOrders.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="td text-center py-12 text-ink-secondary">
                        暂无消费记录
                      </td>
                    </tr>
                  ) : (
                    memberOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-bg-warm/30 transition-colors">
                        <td className="td text-sm">{formatDateTime(order.createdAt)}</td>
                        <td className="td font-mono text-sm">{order.orderNo}</td>
                        <td className="td text-right font-semibold text-primary">
                          ¥{order.payAmount.toFixed(2)}
                        </td>
                        <td className="td text-right">
                          {order.items.reduce((s, i) => s + i.quantity, 0)}件
                        </td>
                        <td className="td">
                          <span className={cn(
                            'badge',
                            order.status === 'PAID' ? 'bg-success/10 text-success' :
                            order.status === 'REFUNDED' ? 'bg-danger/10 text-danger' :
                            'bg-warning/10 text-warning'
                          )}>
                            {order.status === 'PAID' ? '已支付' :
                             order.status === 'REFUNDED' ? '已退款' : '部分退款'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'points' && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="th">时间</th>
                    <th className="th">来源</th>
                    <th className="th text-right">获得积分</th>
                    <th className="th text-right">消耗积分</th>
                  </tr>
                </thead>
                <tbody>
                  {memberPoints.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="td text-center py-12 text-ink-secondary">
                        暂无积分记录
                      </td>
                    </tr>
                  ) : (
                    memberPoints.map((record) => (
                      <tr key={record.id} className="hover:bg-bg-warm/30 transition-colors">
                        <td className="td text-sm">{formatDateTime(record.createdAt)}</td>
                        <td className="td">{record.source}</td>
                        <td className="td text-right">
                          {record.type === 'EARN' ? (
                            <span className="text-success font-semibold flex items-center justify-end gap-1">
                              <TrendingUp className="w-3.5 h-3.5" />
                              +{record.points}
                            </span>
                          ) : '-'}
                        </td>
                        <td className="td text-right">
                          {record.type === 'SPEND' ? (
                            <span className="text-danger font-semibold flex items-center justify-end gap-1">
                              <TrendingDown className="w-3.5 h-3.5" />
                              -{record.points}
                            </span>
                          ) : '-'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'borrow' && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="th">图书</th>
                    <th className="th">借阅日期</th>
                    <th className="th">应还日期</th>
                    <th className="th">状态</th>
                    <th className="th text-right">逾期费用</th>
                  </tr>
                </thead>
                <tbody>
                  {memberBorrows.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="td text-center py-12 text-ink-secondary">
                        暂无借阅记录
                      </td>
                    </tr>
                  ) : (
                    memberBorrows.map((borrow) => (
                      <tr key={borrow.id} className="hover:bg-bg-warm/30 transition-colors">
                        <td className="td font-medium">{borrow.bookTitle}</td>
                        <td className="td">{formatDate(borrow.borrowDate)}</td>
                        <td className="td">{formatDate(borrow.dueDate)}</td>
                        <td className="td">
                          <span className={cn(
                            'badge',
                            borrow.status === 'BORROWED' ? 'bg-primary/10 text-primary' :
                            borrow.status === 'RETURNED' ? 'bg-success/10 text-success' :
                            'bg-danger/10 text-danger'
                          )}>
                            {borrow.status === 'BORROWED' ? '借阅中' :
                             borrow.status === 'RETURNED' ? '已归还' : '已逾期'}
                          </span>
                        </td>
                        <td className="td text-right">
                          {borrow.overdueFee > 0 ? (
                            <span className="text-danger font-semibold">¥{borrow.overdueFee.toFixed(2)}</span>
                          ) : (
                            <span className="text-ink-muted">-</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'coupons' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {memberCoupons.length === 0 ? (
                <div className="col-span-full text-center py-12 text-ink-secondary">
                  暂无优惠券
                </div>
              ) : (
                memberCoupons.map((coupon) => (
                  <div
                    key={coupon.id}
                    className={cn(
                      'relative overflow-hidden rounded-xl border transition-all',
                      coupon.used
                        ? 'bg-bg-warm/30 border-border opacity-60'
                        : 'bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200 hover:shadow-paper-lg'
                    )}
                  >
                    <div className="p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className={cn('font-semibold', coupon.used ? 'text-ink-muted line-through' : 'text-ink-primary')}>
                            {coupon.name}
                          </h4>
                          <p className="text-xs text-ink-muted mt-1">
                            {coupon.validFrom} 至 {coupon.validTo}
                          </p>
                        </div>
                        <span className={cn(
                          'badge',
                          coupon.used ? 'bg-ink-muted/10 text-ink-muted' : 'bg-accent/15 text-accent'
                        )}>
                          {coupon.used ? '已使用' : '未使用'}
                        </span>
                      </div>
                      <div className="mt-3 flex items-end gap-1">
                        <span className={cn(
                          'text-3xl font-bold font-serif',
                          coupon.used ? 'text-ink-muted' : 'text-primary'
                        )}>
                          {coupon.type === 'FIXED' ? `¥${coupon.discountValue}` : `${coupon.discountValue / 10}折`}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'events' && (
            <div className="space-y-3">
              {memberRegistrations.length === 0 ? (
                <div className="text-center py-12 text-ink-secondary">
                  暂无活动参与记录
                </div>
              ) : (
                memberRegistrations.map((reg) => (
                  <div
                    key={reg.id}
                    className="flex items-center gap-4 p-4 rounded-xl border border-border hover:bg-bg-warm/30 transition-colors"
                  >
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center flex-shrink-0">
                      <Users className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-ink-primary truncate">
                        {reg.event?.title || reg.eventTitle || '未知活动'}
                      </h4>
                      <div className="flex items-center gap-3 mt-1 text-sm text-ink-secondary">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {reg.event?.date} {reg.event?.time}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          {reg.event?.location}
                        </span>
                      </div>
                    </div>
                    <span className={cn(
                      'badge',
                      reg.checkedIn
                        ? 'bg-success/10 text-success'
                        : 'bg-warning/10 text-warning'
                    )}>
                      {reg.checkedIn ? '已签到' : '已报名'}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-serif font-semibold text-ink-primary">快捷操作</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <button className="btn-outline">
            <Wallet className="w-4 h-4" />
            <Plus className="w-3.5 h-3.5" />
            充值储值
          </button>
          <button className="btn-outline">
            <Ticket className="w-4 h-4" />
            发放优惠券
          </button>
          <button className="btn-outline">
            <Gift className="w-4 h-4" />
            <Plus className="w-3.5 h-3.5" />
            <Minus className="w-3.5 h-3.5" />
            调整积分
          </button>
          <button className="btn-outline">
            <Edit3 className="w-4 h-4" />
            编辑信息
          </button>
        </div>
      </div>
    </div>
  );
}
