import { useState, useMemo } from 'react';
import {
  BarChart3,
  TrendingUp,
  Package,
  ShoppingCart,
  DollarSign,
  ArrowDownUp,
  Calendar,
  RotateCcw,
  FileText,
  ChevronDown,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { useStore, PAYMENT_METHOD_LABELS } from '@/store';
import { cn } from '@/lib/utils';

type DateRange = 'today' | 'week' | 'month' | 'custom';

const COLORS = ['#8B5A2B', '#B8860B', '#3D7A5A', '#2F4F4F', '#A94442', '#C77B3B'];

export default function Reports() {
  const {
    orders,
    books,
    members,
    categories,
    filterOrders,
  } = useStore();
  const [dateRange, setDateRange] = useState<DateRange>('month');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedPayMethod, setSelectedPayMethod] = useState<string>('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');

  const getDateRangeBounds = () => {
    const now = new Date();
    const start = new Date();
    const end = new Date();

    switch (dateRange) {
      case 'today':
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        break;
      case 'week':
        start.setDate(now.getDate() - 7);
        start.setHours(0, 0, 0, 0);
        break;
      case 'month':
        start.setMonth(now.getMonth() - 1);
        start.setHours(0, 0, 0, 0);
        break;
      case 'custom':
        if (customStart) start.setTime(new Date(customStart).getTime());
        if (customEnd) {
          end.setTime(new Date(customEnd).getTime());
          end.setHours(23, 59, 59, 999);
        }
        break;
    }
    return { start, end };
  };

  const { start: startDate, end: endDate } = getDateRangeBounds();

  const filteredOrders = useMemo(
    () =>
      filterOrders({
        startDate: dateRange !== 'custom' ? startDate.toISOString() : customStart || undefined,
        endDate: dateRange !== 'custom' ? endDate.toISOString() : customEnd || undefined,
        payMethod: selectedPayMethod || undefined,
        categoryId: selectedCategoryId || undefined,
        excludeRefunded: true,
      }),
    [filterOrders, dateRange, customStart, customEnd, selectedPayMethod, selectedCategoryId, startDate, endDate]
  );

  const refundedOrders = useMemo(
    () =>
      filterOrders({
        startDate: dateRange !== 'custom' ? startDate.toISOString() : customStart || undefined,
        endDate: dateRange !== 'custom' ? endDate.toISOString() : customEnd || undefined,
        payMethod: selectedPayMethod || undefined,
        categoryId: selectedCategoryId || undefined,
        status: 'REFUNDED',
      }),
    [filterOrders, dateRange, customStart, customEnd, selectedPayMethod, selectedCategoryId, startDate, endDate]
  );

  const stats = useMemo(() => {
    const totalRevenue = filteredOrders.reduce((sum, o) => sum + o.payAmount, 0);
    const totalBooks = filteredOrders.reduce(
      (sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0),
      0
    );
    const orderCount = filteredOrders.length;
    const avgOrderValue = orderCount > 0 ? totalRevenue / orderCount : 0;
    const refundAmount = refundedOrders.reduce((sum, o) => sum + o.payAmount, 0);

    return { totalRevenue, totalBooks, orderCount, avgOrderValue, refundAmount };
  }, [filteredOrders, refundedOrders]);

  const salesTrendData = useMemo(() => {
    const dailyData: Record<string, { sales: number; orders: number; books: number }> = {};
    filteredOrders.forEach((order) => {
      const date = new Date(order.createdAt).toLocaleDateString('zh-CN', {
        month: '2-digit',
        day: '2-digit',
      });
      if (!dailyData[date]) {
        dailyData[date] = { sales: 0, orders: 0, books: 0 };
      }
      dailyData[date].sales += order.payAmount;
      dailyData[date].orders += 1;
      dailyData[date].books += order.items.reduce((s, i) => s + i.quantity, 0);
    });
    return Object.entries(dailyData)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, data]) => ({ date, ...data }));
  }, [filteredOrders]);

  const categoryData = useMemo(() => {
    const catSales: Record<string, number> = {};
    filteredOrders.forEach((order) => {
      order.items.forEach((item) => {
        const book = books.find((b) => b.id === item.bookId);
        if (book) {
          const cat = categories.find((c) => c.id === book.categoryId);
          const catName = cat?.name || '其他';
          catSales[catName] = (catSales[catName] || 0) + item.price * item.quantity;
        }
      });
    });
    return Object.entries(catSales)
      .map(([name, value]) => ({ name, value: Math.round(value) }))
      .filter((d) => d.value > 0);
  }, [filteredOrders, books, categories]);

  const paymentMethodData = useMemo(() => {
    const pmCount: Record<string, number> = {};
    filteredOrders.forEach((order) => {
      if (!order.payMethod) return;
      const label = PAYMENT_METHOD_LABELS[order.payMethod] || order.payMethod;
      pmCount[label] = (pmCount[label] || 0) + 1;
    });
    return Object.entries(pmCount).map(([name, count]) => ({ name, count }));
  }, [filteredOrders]);

  const dateRangeOptions: Array<{ key: DateRange; label: string }> = [
    { key: 'today', label: '今日' },
    { key: 'week', label: '本周' },
    { key: 'month', label: '本月' },
    { key: 'custom', label: '自定义' },
  ];

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-ink-primary flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-primary" />
            销售汇总报表
          </h1>
          <p className="text-sm text-ink-muted mt-1">查看销售数据、趋势和分析</p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {dateRange === 'custom' && (
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="input w-auto"
              />
              <span className="text-ink-muted">至</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="input w-auto"
              />
            </div>
          )}

          <select
            value={selectedPayMethod}
            onChange={(e) => setSelectedPayMethod(e.target.value)}
            className="input w-auto"
          >
            <option value="">全部支付方式</option>
            {Object.entries(PAYMENT_METHOD_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>

          <select
            value={selectedCategoryId}
            onChange={(e) => setSelectedCategoryId(e.target.value)}
            className="input w-auto"
          >
            <option value="">全部图书分类</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="btn-outline flex items-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              {dateRangeOptions.find((o) => o.key === dateRange)?.label}
              <ChevronDown
                className={cn(
                  'w-4 h-4 transition-transform',
                  showDropdown ? 'rotate-180' : ''
                )}
              />
            </button>
            {showDropdown && (
              <div className="absolute right-0 top-full mt-2 bg-surface border border-border rounded-xl shadow-paper-lg overflow-hidden z-10 min-w-[140px]">
                {dateRangeOptions.map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => {
                      setDateRange(opt.key);
                      setShowDropdown(false);
                    }}
                    className={cn(
                      'w-full px-4 py-2.5 text-sm text-left transition-colors',
                      dateRange === opt.key
                        ? 'bg-primary/10 text-primary font-medium'
                        : 'text-ink-primary hover:bg-bg-warm'
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-4 mb-6">
        <StatCard
          label="营业额"
          value={`¥${stats.totalRevenue.toFixed(2)}`}
          icon={DollarSign}
          color="text-primary bg-primary/10"
        />
        <StatCard
          label="售出册数"
          value={stats.totalBooks.toString()}
          icon={Package}
          color="text-accent bg-accent/10"
        />
        <StatCard
          label="订单数"
          value={stats.orderCount.toString()}
          icon={ShoppingCart}
          color="text-secondary bg-secondary/10"
        />
        <StatCard
          label="客单价"
          value={`¥${stats.avgOrderValue.toFixed(2)}`}
          icon={TrendingUp}
          color="text-success bg-success/10"
        />
        <StatCard
          label="退款金额"
          value={`¥${stats.refundAmount.toFixed(2)}`}
          icon={RotateCcw}
          color="text-danger bg-danger/10"
        />
      </div>

      <div className="grid grid-cols-3 gap-6 flex-1 min-h-0">
        <div className="col-span-2 card flex flex-col min-h-0">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-ink-primary flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              销售趋势
            </h2>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1">
                <span className="w-3 h-0.5 bg-primary rounded" />
                营业额
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-0.5 bg-accent rounded" />
                订单数
              </span>
            </div>
          </div>
          <div className="flex-1 p-5 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesTrendData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8DDD3" />
                <XAxis
                  dataKey="date"
                  stroke="#9B8B7F"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#9B8B7F"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `¥${v}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E8DDD3',
                    borderRadius: '12px',
                    boxShadow: '0 4px 20px rgba(139, 90, 43, 0.15)',
                  }}
                  labelStyle={{ color: '#2C1810', fontWeight: 600 }}
                  formatter={(value: number, name: string) => [
                    name === 'sales' ? `¥${value.toFixed(2)}` : value,
                    name === 'sales' ? '营业额' : name === 'orders' ? '订单数' : '册数',
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="sales"
                  name="营业额"
                  stroke="#8B5A2B"
                  strokeWidth={2.5}
                  dot={{ fill: '#8B5A2B', strokeWidth: 0, r: 4 }}
                  activeDot={{ r: 6, fill: '#8B5A2B' }}
                />
                <Line
                  type="monotone"
                  dataKey="orders"
                  name="订单数"
                  stroke="#B8860B"
                  strokeWidth={2.5}
                  dot={{ fill: '#B8860B', strokeWidth: 0, r: 4 }}
                  activeDot={{ r: 6, fill: '#B8860B' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card flex flex-col min-h-0">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="font-serif text-lg font-semibold text-ink-primary flex items-center gap-2">
              <ArrowDownUp className="w-5 h-5 text-primary" />
              分类销售占比
            </h2>
          </div>
          <div className="flex-1 p-5 min-h-0">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                        stroke="#FFFFFF"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => [`¥${value.toFixed(2)}`, '销售额']}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E8DDD3',
                      borderRadius: '12px',
                      boxShadow: '0 4px 20px rgba(139, 90, 43, 0.15)',
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-ink-muted text-sm">
                暂无数据
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6 mt-6 flex-1 min-h-0">
        <div className="card flex flex-col min-h-0">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="font-serif text-lg font-semibold text-ink-primary flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-primary" />
              支付方式分布
            </h2>
          </div>
          <div className="flex-1 p-5 min-h-0">
            {paymentMethodData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={paymentMethodData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8DDD3" vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke="#9B8B7F"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#9B8B7F"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    formatter={(value: number) => [value, '订单数']}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E8DDD3',
                      borderRadius: '12px',
                      boxShadow: '0 4px 20px rgba(139, 90, 43, 0.15)',
                    }}
                  />
                  <Bar dataKey="count" name="订单数" radius={[6, 6, 0, 0]}>
                    {paymentMethodData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-ink-muted text-sm">
                暂无数据
              </div>
            )}
          </div>
        </div>

        <div className="col-span-2 card flex flex-col min-h-0">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-ink-primary flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              订单明细
            </h2>
            <span className="text-sm text-ink-muted">
              共 {filteredOrders.length} 条记录
            </span>
          </div>
          <div className="flex-1 overflow-auto min-h-0">
            <table className="w-full">
              <thead className="sticky top-0 bg-surface">
                <tr>
                  <th className="th">订单号</th>
                  <th className="th">时间</th>
                  <th className="th">会员</th>
                  <th className="th text-center">商品数</th>
                  <th className="th text-right">金额</th>
                  <th className="th text-center">支付方式</th>
                  <th className="th text-center">状态</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="td text-center py-12 text-ink-muted">
                      暂无订单数据
                    </td>
                  </tr>
                ) : (
                  filteredOrders.slice(0, 50).map((order) => {
                    const member = members.find((m) => m.id === order.memberId);
                    return (
                      <tr key={order.id} className="hover:bg-bg-warm/30 transition-colors">
                        <td className="td font-medium text-ink-primary">{order.orderNo}</td>
                        <td className="td text-ink-secondary text-sm">
                          {new Date(order.createdAt).toLocaleString('zh-CN', {
                            month: '2-digit',
                            day: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="td text-ink-primary">
                          {member?.name || order.memberName || '散客'}
                        </td>
                        <td className="td text-center">
                          {order.items.reduce((s, i) => s + i.quantity, 0)}
                        </td>
                        <td className="td text-right font-semibold text-primary">
                          ¥{order.payAmount.toFixed(2)}
                        </td>
                        <td className="td text-center">
                          <span className="badge bg-bg-warm text-ink-secondary">
                            {order.payMethod
                              ? PAYMENT_METHOD_LABELS[order.payMethod] || order.payMethod
                              : '-'}
                          </span>
                        </td>
                        <td className="td text-center">
                          <span
                            className={cn(
                              'badge',
                              order.status === 'PAID'
                                ? 'bg-success/10 text-success'
                                : order.status === 'REFUNDED'
                                ? 'bg-danger/10 text-danger'
                                : 'bg-warning/10 text-warning'
                            )}
                          >
                            {order.status === 'PAID'
                              ? '已完成'
                              : order.status === 'REFUNDED'
                              ? '已退款'
                              : '部分退款'}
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
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}) {
  return (
    <div className="card p-5 hover:shadow-paper-lg transition-all duration-300 hover:-translate-y-0.5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-ink-muted mb-1">{label}</p>
          <p className="text-2xl font-serif font-bold text-ink-primary">{value}</p>
        </div>
        <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center', color)}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
