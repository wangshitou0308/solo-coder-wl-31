import { useMemo } from 'react';
import {
  Gift,
  Trophy,
  ShoppingBag,
  Users,
  BookOpen,
  Star,
  Ticket,
  Clock,
  TrendingUp,
  Award,
  Crown,
  Medal,
  Target,
} from 'lucide-react';
import { useStore, type MemberLevel } from '@/store';
import { cn } from '@/lib/utils';

const LEVEL_CONFIG: Record<MemberLevel, { name: string; bgClass: string; textClass: string; borderClass: string }> = {
  BRONZE: { name: '青铜', bgClass: 'bg-amber-900/10', textClass: 'text-amber-800', borderClass: 'border-amber-700/30' },
  SILVER: { name: '白银', bgClass: 'bg-slate-400/15', textClass: 'text-slate-600', borderClass: 'border-slate-400/30' },
  GOLD: { name: '黄金', bgClass: 'bg-yellow-500/15', textClass: 'text-yellow-700', borderClass: 'border-yellow-500/30' },
  PLATINUM: { name: '铂金', bgClass: 'bg-teal-500/15', textClass: 'text-teal-700', borderClass: 'border-teal-500/30' },
};

const POINTS_RULES = [
  { icon: <ShoppingBag className="w-5 h-5" />, title: '消费赠积分', desc: '每消费 1 元 = 1 积分', highlight: '1:1' },
  { icon: <Users className="w-5 h-5" />, title: '参与活动', desc: '参与读书会活动 +50 积分', highlight: '+50' },
  { icon: <BookOpen className="w-5 h-5" />, title: '撰写书评', desc: '发布一条优质书评 +20 积分', highlight: '+20' },
  { icon: <Star className="w-5 h-5" />, title: '生日特惠', desc: '生日当天双倍积分', highlight: '2x' },
  { icon: <Crown className="w-5 h-5" />, title: '等级加成', desc: '会员等级越高积分倍率越高', highlight: '1.2~2x' },
  { icon: <Target className="w-5 h-5" />, title: '新人礼遇', desc: '首次注册赠送 100 积分', highlight: '+100' },
];

export default function PointsCenter() {
  const { members, pointsRecords, redeemItems } = useStore();

  const topMembers = useMemo(() => {
    return [...members]
      .sort((a, b) => b.points - a.points)
      .slice(0, 10);
  }, [members]);

  const issuedRecords = useMemo(() => {
    return pointsRecords
      .filter((r) => r.source === '管理员发放' || r.source.includes('发放'))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [pointsRecords]);

  const totalPoints = useMemo(() => members.reduce((s, m) => s + m.points, 0), [members]);
  const totalIssued = useMemo(
    () => pointsRecords.filter((r) => r.type === 'EARN').reduce((s, r) => s + r.points, 0),
    [pointsRecords]
  );

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-5 h-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-slate-400" />;
    if (rank === 3) return <Award className="w-5 h-5 text-amber-700" />;
    return <span className="w-5 h-5 flex items-center justify-center text-sm font-bold text-ink-muted">{rank}</span>;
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
      <div>
        <h1 className="text-2xl font-serif font-semibold text-ink-primary">积分管理中心</h1>
        <p className="text-sm text-ink-secondary mt-1">管理会员积分规则、兑换商品与发放记录</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Gift className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-ink-muted">会员总积分</p>
              <p className="text-2xl font-bold font-serif text-ink-primary">{totalPoints.toLocaleString()}</p>
            </div>
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-accent/15 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-accent" />
            </div>
            <div>
              <p className="text-sm text-ink-muted">累计发放积分</p>
              <p className="text-2xl font-bold font-serif text-ink-primary">{totalIssued.toLocaleString()}</p>
            </div>
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center">
              <Users className="w-6 h-6 text-secondary" />
            </div>
            <div>
              <p className="text-sm text-ink-muted">有积分会员</p>
              <p className="text-2xl font-bold font-serif text-ink-primary">
                {members.filter((m) => m.points > 0).length} 人
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-3 mb-5">
          <Trophy className="w-5 h-5 text-accent" />
          <h2 className="text-lg font-serif font-semibold text-ink-primary">积分获取规则</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {POINTS_RULES.map((rule, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-bg-warm/40 border border-border hover:border-primary/30 hover:bg-bg-warm/70 transition-all"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center text-primary shadow-sm">
                    {rule.icon}
                  </div>
                  <div>
                    <h4 className="font-semibold text-ink-primary">{rule.title}</h4>
                    <p className="text-sm text-ink-secondary mt-0.5">{rule.desc}</p>
                  </div>
                </div>
                <span className="text-lg font-bold font-serif text-primary">{rule.highlight}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <Ticket className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-serif font-semibold text-ink-primary">积分兑换区</h2>
            </div>
            <button className="btn-secondary text-sm">
              新增兑换商品
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {redeemItems.map((item) => (
              <div
                key={item.id}
                className="group relative overflow-hidden rounded-xl border border-border bg-gradient-to-br from-white to-bg-warm/30 hover:shadow-paper-lg transition-all"
              >
                {item.stock > 0 && item.stock <= 5 && (
                  <div className="absolute top-3 right-3 z-10">
                    <span className="badge bg-danger/10 text-danger">仅剩 {item.stock}</span>
                  </div>
                )}
                {item.stock === 0 && (
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-10 flex items-center justify-center">
                    <span className="px-4 py-2 rounded-full bg-ink-primary text-white text-sm font-medium">已兑完</span>
                  </div>
                )}
                <div className={cn(
                  'h-28 flex items-center justify-center text-4xl',
                  item.type === 'COUPON' ? 'bg-gradient-to-br from-amber-100 to-orange-100' : 'bg-gradient-to-br from-teal-100 to-cyan-100'
                )}>
                  {item.type === 'COUPON' ? <Ticket className="w-12 h-12 text-primary" /> : <Gift className="w-12 h-12 text-secondary" />}
                </div>
                <div className="p-4">
                  <h4 className="font-semibold text-ink-primary line-clamp-1">{item.name}</h4>
                  <p className="text-xs text-ink-muted mt-1 line-clamp-2">{item.description}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="flex items-center gap-1 text-accent font-bold font-serif">
                      <Gift className="w-4 h-4" />
                      {item.pointsRequired} 积分
                    </span>
                    <button
                      className={cn(
                        'btn-primary text-sm py-1.5 px-3',
                        item.stock === 0 && 'opacity-50 cursor-not-allowed'
                      )}
                      disabled={item.stock === 0}
                    >
                      立即兑换
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-5">
            <Trophy className="w-5 h-5 text-yellow-500" />
            <h2 className="text-lg font-serif font-semibold text-ink-primary">会员积分排行 TOP10</h2>
          </div>
          <div className="space-y-2">
            {topMembers.map((member, idx) => {
              const rank = idx + 1;
              const levelCfg = LEVEL_CONFIG[member.level];
              return (
                <div
                  key={member.id}
                  className={cn(
                    'flex items-center gap-4 p-3.5 rounded-xl transition-colors',
                    rank <= 3 ? 'bg-gradient-to-r from-amber-50/80 to-transparent hover:from-amber-100/80' : 'hover:bg-bg-warm/50'
                  )}
                >
                  <div className="w-8 flex items-center justify-center flex-shrink-0">
                    {getRankIcon(rank)}
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/15 to-secondary/15 flex items-center justify-center flex-shrink-0">
                    <span className="text-ink-primary font-semibold text-sm">{member.name.slice(0, 1)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-ink-primary">{member.name}</span>
                      <span className={cn('badge text-xs px-1.5 py-0', levelCfg.bgClass, levelCfg.textClass, levelCfg.borderClass)}>
                        {levelCfg.name}
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted mt-0.5 font-mono">{member.memberNo}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-lg font-bold font-serif text-primary">{member.points.toLocaleString()}</p>
                    <p className="text-xs text-ink-muted">积分</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-3 mb-5">
          <Clock className="w-5 h-5 text-secondary" />
          <h2 className="text-lg font-serif font-semibold text-ink-primary">积分发放记录</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="th">发放时间</th>
                <th className="th">会员</th>
                <th className="th">会员号</th>
                <th className="th">来源</th>
                <th className="th text-right">发放积分</th>
                <th className="th">操作人</th>
              </tr>
            </thead>
            <tbody>
              {issuedRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="td text-center py-12 text-ink-secondary">
                    暂无积分发放记录
                  </td>
                </tr>
              ) : (
                issuedRecords.map((record) => {
                  const member = members.find((m) => m.id === record.memberId);
                  return (
                    <tr key={record.id} className="hover:bg-bg-warm/30 transition-colors">
                      <td className="td text-sm">{formatDateTime(record.createdAt)}</td>
                      <td className="td font-medium">{member?.name || '未知会员'}</td>
                      <td className="td font-mono text-sm">{member?.memberNo || '-'}</td>
                      <td className="td">{record.source}</td>
                      <td className="td text-right">
                        <span className="text-success font-semibold flex items-center justify-end gap-1">
                          <TrendingUp className="w-3.5 h-3.5" />
                          +{record.points}
                        </span>
                      </td>
                      <td className="td">
                        <span className="text-ink-secondary">系统</span>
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
  );
}
