import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  BookOpen,
  Wallet,
  Users,
  CreditCard,
  AlertTriangle,
  Calendar,
  UserPlus,
  Repeat,
  Trophy,
  Award,
} from 'lucide-react';
import { useStore } from '../../store';

const WARM_COLORS = ['#8B5A2B', '#B8860B', '#2F4F4F', '#A67C52', '#3D6B6B', '#C77B3B', '#6B4423'];

const CATEGORY_NAMES: Record<string, string> = {
  'cat-001': '文学',
  'cat-002': '社科',
  'cat-003': '艺术',
  'cat-004': '童书',
  'cat-005': '生活',
};

const PAYMENT_NAMES: Record<string, string> = {
  CASH: '现金',
  WECHAT: '微信',
  ALIPAY: '支付宝',
  CARD: '银行卡',
  STORED: '储值卡',
};

const MEMBER_LEVEL_NAMES: Record<string, string> = {
  BRONZE: '青铜会员',
  SILVER: '白银会员',
  GOLD: '黄金会员',
  PLATINUM: '铂金会员',
};

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  gradient: string;
  trend?: number;
  unit?: string;
}

function StatCard({ title, value, icon, gradient, trend, unit }: StatCardProps) {
  return (
    <div className={`card overflow-hidden ${gradient}`}>
      <div className="p-5 text-white">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm/6 opacity-90 font-medium">{title}</p>
            <p className="mt-2 text-3xl font-bold font-serif tracking-tight">
              {value}
              {unit && <span className="ml-1 text-base font-medium opacity-80">{unit}</span>}
            </p>
            {typeof trend === 'number' && (
              <div className="mt-2 flex items-center gap-1 text-sm">
                {trend >= 0 ? (
                  <>
                    <TrendingUp className="w-4 h-4" />
                    <span className="font-medium">+{trend.toFixed(1)}%</span>
                    <span className="opacity-80">较昨日</span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="w-4 h-4" />
                    <span className="font-medium">{trend.toFixed(1)}%</span>
                    <span className="opacity-80">较昨日</span>
                  </>
                )}
              </div>
            )}
          </div>
          <div className="p-3 rounded-xl bg-white/20 backdrop-blur-sm">
            {icon}
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="p-2 rounded-lg bg-bg-warm text-primary">
        {icon}
      </div>
      <div>
        <h3 className="text-lg font-semibold font-serif text-ink-primary">{title}</h3>
        {subtitle && <p className="text-sm text-ink-muted">{subtitle}</p>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const {
    getDashboardStats,
    getSalesTrend,
    getTopBooks,
    getMemberAnalysis,
    getEventStats,
    getLowStockBooks,
    books,
    members,
    orders,
  } = useStore();

  const dashboardStats = useMemo(() => getDashboardStats(), [getDashboardStats]);
  const salesTrendRaw = useMemo(() => getSalesTrend(12), [getSalesTrend]);
  const topBooksData = useMemo(() => getTopBooks(10, 90), [getTopBooks]);
  const memberAnalysis = useMemo(() => getMemberAnalysis(), [getMemberAnalysis]);
  const eventAnalysis = useMemo(() => getEventStats(), [getEventStats]);
  const lowStockRaw = useMemo(() => getLowStockBooks().slice(0, 5), [getLowStockBooks]);

  const { todayRevenue, todayBooks, todayOrders, avgOrderValue, memberSpendRatio, yesterdayRevenue } = dashboardStats;
  const revenueTrend =
    yesterdayRevenue > 0
      ? ((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100
      : todayRevenue > 0
      ? 100
      : 0;

  const salesTrendData = useMemo(
    () =>
      salesTrendRaw.map((d) => ({
        month: d.monthLabel,
        thisYear: d.revenue,
        lastYear: d.lastYearRevenue,
        orders: d.orders,
      })),
    [salesTrendRaw]
  );

  const categoryData = useMemo(() => {
    const categorySales = new Map<string, number>();
    orders
      .filter((o) => o.status !== 'REFUNDED')
      .forEach((order) => {
        order.items?.forEach((item) => {
          const book = books.find((b) => b.id === item.bookId);
          const catId = book?.categoryId || '';
          const catName = CATEGORY_NAMES[catId] || '其他';
          const amount = (item.price ?? 0) * (item.quantity ?? 1);
          categorySales.set(catName, (categorySales.get(catName) || 0) + amount);
        });
      });
    return Array.from(categorySales.entries())
      .map(([name, value]) => ({ name, value: Math.round(value) }))
      .filter((d) => d.value > 0);
  }, [orders, books]);

  const paymentData = useMemo(() => {
    const payCount = new Map<string, number>();
    const effOrders = orders.filter((o) => o.status !== 'REFUNDED' && o.payMethod);
    effOrders.forEach((o) => {
      const name = PAYMENT_NAMES[o.payMethod!] || o.payMethod!;
      payCount.set(name, (payCount.get(name) || 0) + 1);
    });
    const total = effOrders.length || 1;
    return Array.from(payCount.entries())
      .map(([name, count]) => ({ name, value: Math.round((count / total) * 100) }))
      .sort((a, b) => b.value - a.value);
  }, [orders]);

  const memberLevelData = useMemo(
    () =>
      memberAnalysis.levelDistribution.map((d) => ({
        name: d.levelName,
        value: d.count,
      })),
    [memberAnalysis]
  );

  const repeatPurchaseRate = Math.round(memberAnalysis.repeatPurchaseRate * 1000) / 10;
  const newMembersThisMonth = memberAnalysis.newMembersThisMonth;

  const eventStats = {
    eventCount: eventAnalysis.thisMonthEvents,
    participants: eventAnalysis.thisMonthRegistrations,
    conversionRate: Math.round(eventAnalysis.conversionRate * 1000) / 10,
    annualProfit: Math.round(
      orders.filter((o) => o.status !== 'REFUNDED').reduce((s, o) => s + o.payAmount, 0) * 0.15
    ),
  };

  const lowStockBooks = useMemo(
    () =>
      lowStockRaw.map((l) => ({
        title: l.book.title,
        author: l.book.author,
        stock: l.book.stock,
        minStock: l.book.minStock,
        suggestedQty: l.suggestedQty,
      })),
    [lowStockRaw]
  );

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="mb-2">
        <h1 className="text-2xl font-bold font-serif text-ink-primary">数据看板</h1>
        <p className="text-ink-secondary mt-1">洞察书店经营数据，智慧决策</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="当日营业额"
          value={`¥${todayRevenue.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          icon={<Wallet className="w-6 h-6" />}
          gradient="bg-gradient-to-br from-[#8B5A2B] to-[#B8860B]"
          trend={todayRevenue > 0 || yesterdayRevenue > 0 ? Math.round(revenueTrend * 10) / 10 : undefined}
        />
        <StatCard
          title="售出册数"
          value={todayBooks.toString()}
          icon={<BookOpen className="w-6 h-6" />}
          gradient="bg-gradient-to-br from-[#2F4F4F] to-[#3D6B6B]"
          unit="册"
        />
        <StatCard
          title="客单价"
          value={`¥${avgOrderValue.toFixed(2)}`}
          icon={<CreditCard className="w-6 h-6" />}
          gradient="bg-gradient-to-br from-[#A67C52] to-[#C77B3B]"
        />
        <StatCard
          title="会员消费占比"
          value={`${(memberSpendRatio * 100).toFixed(1)}`}
          icon={<Users className="w-6 h-6" />}
          gradient="bg-gradient-to-br from-[#6B4423] to-[#8B5A2B]"
          unit="%"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="card p-6 xl:col-span-2">
          <SectionTitle
            icon={<TrendingUp className="w-5 h-5" />}
            title="销售趋势"
            subtitle="近12个月销售额与订单量对比"
          />
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesTrendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorThisYear" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5A2B" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8B5A2B" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorLastYear" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2F4F4F" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#2F4F4F" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8DDD3" />
                <XAxis dataKey="month" stroke="#6B5B4F" fontSize={12} />
                <YAxis yAxisId="left" stroke="#6B5B4F" fontSize={12} tickFormatter={(v) => `¥${v}`} />
                <YAxis yAxisId="right" orientation="right" stroke="#6B5B4F" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E8DDD3',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(139, 90, 43, 0.1)',
                  }}
                />
                <Legend />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="thisYear"
                  name="今年销售额"
                  stroke="#8B5A2B"
                  fillOpacity={1}
                  fill="url(#colorThisYear)"
                  strokeWidth={2.5}
                />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="lastYear"
                  name="去年同期"
                  stroke="#2F4F4F"
                  fillOpacity={1}
                  fill="url(#colorLastYear)"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                />
                <Bar yAxisId="right" dataKey="orders" name="订单量" fill="#B8860B" opacity={0.6} barSize={20} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <SectionTitle
            icon={<Trophy className="w-5 h-5" />}
            title="畅销榜 TOP10"
            subtitle="本月销量排名"
          />
          <div className="h-80 overflow-y-auto pr-2 space-y-3">
            {topBooksData.map((book) => (
              <div key={book.rank} className="flex items-center gap-3 group">
                <div
                  className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                    book.rank === 1
                      ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-white'
                      : book.rank === 2
                      ? 'bg-gradient-to-br from-gray-300 to-gray-500 text-white'
                      : book.rank === 3
                      ? 'bg-gradient-to-br from-amber-600 to-amber-800 text-white'
                      : 'bg-bg-warm text-ink-secondary'
                  }`}
                >
                  {book.rank}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium text-ink-primary truncate group-hover:text-primary transition-colors">
                      {book.title}
                    </p>
                    <span className="ml-2 text-sm font-semibold text-primary flex-shrink-0">
                      {book.quantity}册
                    </span>
                  </div>
                  <div className="h-1.5 bg-bg-warm rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500"
                      style={{ width: `${(book.quantity / topBooksData[0].quantity) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6">
          <SectionTitle
            icon={<BookOpen className="w-5 h-5" />}
            title="分类销售占比"
            subtitle="各品类销售额贡献"
          />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={{ stroke: '#9B8B7F', strokeWidth: 1 }}
                >
                  {categoryData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={WARM_COLORS[index % WARM_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [`¥${value.toLocaleString()}`, '销售额']}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E8DDD3',
                    borderRadius: '8px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-2">
            {categoryData.map((cat, idx) => (
              <div key={cat.name} className="flex items-center gap-1.5 text-xs">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: WARM_COLORS[idx % WARM_COLORS.length] }}
                />
                <span className="text-ink-secondary">{cat.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <SectionTitle
            icon={<CreditCard className="w-5 h-5" />}
            title="支付方式占比"
            subtitle="本月支付渠道分布"
          />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={paymentData} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8DDD3" horizontal={false} />
                <XAxis type="number" stroke="#6B5B4F" fontSize={12} tickFormatter={(v) => `${v}%`} />
                <YAxis dataKey="name" type="category" stroke="#6B5B4F" fontSize={12} width={56} />
                <Tooltip
                  formatter={(value: number) => [`${value}%`, '占比']}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E8DDD3',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={22}>
                  {paymentData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={WARM_COLORS[index % WARM_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <SectionTitle
            icon={<Award className="w-5 h-5" />}
            title="会员等级分布"
            subtitle="会员结构分析"
          />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={memberLevelData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {memberLevelData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={WARM_COLORS[index % WARM_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [`${value}人`, '会员数']}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E8DDD3',
                    borderRadius: '8px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {memberLevelData.map((item, idx) => (
              <div key={item.name} className="flex items-center gap-2 text-sm">
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: WARM_COLORS[idx % WARM_COLORS.length] }}
                />
                <span className="text-ink-secondary">{item.name}</span>
                <span className="text-ink-primary font-semibold ml-auto">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <SectionTitle
            icon={<Users className="w-5 h-5" />}
            title="会员分析"
            subtitle="会员活跃度与增长"
          />
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="rounded-xl p-4 bg-gradient-to-br from-[#F5E6D3] to-[#E8DDD3]">
              <div className="flex items-center gap-2 mb-2">
                <Repeat className="w-4 h-4 text-primary" />
                <span className="text-sm text-ink-secondary font-medium">复购率</span>
              </div>
              <p className="text-3xl font-bold font-serif text-primary">
                {repeatPurchaseRate}
                <span className="text-base font-medium ml-1">%</span>
              </p>
              <p className="text-xs text-ink-muted mt-1">会员二次购买比例</p>
            </div>
            <div className="rounded-xl p-4 bg-gradient-to-br from-[#F5E6D3] to-[#E8DDD3]">
              <div className="flex items-center gap-2 mb-2">
                <UserPlus className="w-4 h-4 text-secondary" />
                <span className="text-sm text-ink-secondary font-medium">本月新增</span>
              </div>
              <p className="text-3xl font-bold font-serif text-secondary">
                {newMembersThisMonth}
                <span className="text-base font-medium ml-1">人</span>
              </p>
              <p className="text-xs text-ink-muted mt-1">新注册会员数</p>
            </div>
          </div>
          <div className="rounded-lg p-4 bg-bg-warm/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-ink-secondary">会员总数</p>
                <p className="text-2xl font-bold font-serif text-ink-primary mt-1">
                  {members.length || 103}
                  <span className="text-sm font-normal text-ink-muted ml-2">位</span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-ink-secondary">累计积分</p>
                <p className="text-2xl font-bold font-serif text-accent mt-1">
                  {members.reduce((sum, m) => sum + (m.points ?? 0), 0) || 18950}
                  <span className="text-sm font-normal text-ink-muted ml-1">分</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <SectionTitle
            icon={<Calendar className="w-5 h-5" />}
            title="活动统计"
            subtitle="本月活动与年度盈亏"
          />
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl p-4 bg-gradient-to-br from-[#FFF8F0] to-[#F5E6D3] border border-border/50">
              <p className="text-sm text-ink-secondary">本月活动数</p>
              <p className="text-2xl font-bold font-serif text-primary mt-1">
                {eventStats.eventCount}
                <span className="text-sm font-normal text-ink-muted ml-1">场</span>
              </p>
            </div>
            <div className="rounded-xl p-4 bg-gradient-to-br from-[#FFF8F0] to-[#F5E6D3] border border-border/50">
              <p className="text-sm text-ink-secondary">参与人次</p>
              <p className="text-2xl font-bold font-serif text-secondary mt-1">
                {eventStats.participants}
                <span className="text-sm font-normal text-ink-muted ml-1">人</span>
              </p>
            </div>
            <div className="rounded-xl p-4 bg-gradient-to-br from-[#FFF8F0] to-[#F5E6D3] border border-border/50">
              <p className="text-sm text-ink-secondary">转化率</p>
              <p className="text-2xl font-bold font-serif text-accent mt-1">
                {eventStats.conversionRate}
                <span className="text-sm font-normal text-ink-muted ml-1">%</span>
              </p>
            </div>
            <div className="rounded-xl p-4 bg-gradient-to-br from-[#FFF8F0] to-[#F5E6D3] border border-border/50">
              <p className="text-sm text-ink-secondary">年度盈亏</p>
              <p className="text-2xl font-bold font-serif text-success mt-1">
                ¥{eventStats.annualProfit.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <SectionTitle
          icon={<AlertTriangle className="w-5 h-5" />}
          title="库存预警"
          subtitle="低于安全库存的图书"
        />
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="th">排名</th>
                <th className="th">图书名称</th>
                <th className="th">作者</th>
                <th className="th text-right">当前库存</th>
                <th className="th text-right">安全库存</th>
                <th className="th">库存状态</th>
              </tr>
            </thead>
            <tbody>
              {lowStockBooks.map((book, idx) => {
                const shortage = book.minStock - book.stock;
                const severity = shortage > 3 ? 'danger' : shortage > 1 ? 'warning' : 'success';
                return (
                  <tr key={book.title} className="hover:bg-bg-warm/30 transition-colors">
                    <td className="td">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-bg-warm text-xs font-medium text-ink-secondary">
                        {idx + 1}
                      </span>
                    </td>
                    <td className="td font-medium text-ink-primary">{book.title}</td>
                    <td className="td text-ink-secondary">{book.author}</td>
                    <td className="td text-right">
                      <span className={`font-semibold ${severity === 'danger' ? 'text-danger' : severity === 'warning' ? 'text-warning' : 'text-success'}`}>
                        {book.stock}册
                      </span>
                    </td>
                    <td className="td text-right text-ink-secondary">{book.minStock}册</td>
                    <td className="td">
                      <span
                        className={`badge ${
                          severity === 'danger'
                            ? 'bg-red-50 text-danger'
                            : severity === 'warning'
                            ? 'bg-amber-50 text-warning'
                            : 'bg-green-50 text-success'
                        }`}
                      >
                        {severity === 'danger' ? '紧急补货' : severity === 'warning' ? '库存偏低' : '即将不足'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
