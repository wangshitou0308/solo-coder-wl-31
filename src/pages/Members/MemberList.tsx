import { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Plus,
  User,
  Phone,
  Calendar,
  Edit3,
  Eye,
  Ticket,
  ChevronLeft,
  ChevronRight,
  Crown,
  Users,
  TrendingUp,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore, type MemberLevel } from '@/store';
import { cn } from '@/lib/utils';

const LEVEL_CONFIG: Record<MemberLevel, { name: string; bgClass: string; textClass: string; borderClass: string }> = {
  BRONZE: { name: '青铜会员', bgClass: 'bg-amber-900/10', textClass: 'text-amber-800', borderClass: 'border-amber-700/30' },
  SILVER: { name: '白银会员', bgClass: 'bg-slate-400/15', textClass: 'text-slate-600', borderClass: 'border-slate-400/30' },
  GOLD: { name: '黄金会员', bgClass: 'bg-yellow-500/15', textClass: 'text-yellow-700', borderClass: 'border-yellow-500/30' },
  PLATINUM: { name: '铂金会员', bgClass: 'bg-teal-500/15', textClass: 'text-teal-700', borderClass: 'border-teal-500/30' },
};

export default function MemberList() {
  const navigate = useNavigate();
  const { members } = useStore();

  const [searchKeyword, setSearchKeyword] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const matchSearch =
        searchKeyword === '' ||
        member.name.includes(searchKeyword) ||
        member.phone.includes(searchKeyword) ||
        member.memberNo.toLowerCase().includes(searchKeyword.toLowerCase());

      const matchLevel = levelFilter === 'all' || member.level === levelFilter;

      let matchDate = true;
      if (dateFrom) {
        matchDate = matchDate && member.joinDate >= dateFrom;
      }
      if (dateTo) {
        matchDate = matchDate && member.joinDate <= dateTo;
      }

      return matchSearch && matchLevel && matchDate;
    });
  }, [members, searchKeyword, levelFilter, dateFrom, dateTo]);

  const totalPages = Math.ceil(filteredMembers.length / pageSize);
  const paginatedMembers = filteredMembers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const levelStats = useMemo(() => {
    const stats: Record<string, number> = { BRONZE: 0, SILVER: 0, GOLD: 0, PLATINUM: 0 };
    members.forEach((m) => {
      stats[m.level] = (stats[m.level] || 0) + 1;
    });
    return stats;
  }, [members]);

  const getLevelBadge = (level: MemberLevel) => {
    const config = LEVEL_CONFIG[level];
    return (
      <span className={cn('badge border', config.bgClass, config.textClass, config.borderClass)}>
        <Crown className="w-3 h-3 mr-1" />
        {config.name}
      </span>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-ink-primary">
            会员管理
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            管理书店会员信息，共 {members.length} 位会员
          </p>
        </div>
        <button className="btn-primary" onClick={() => {}}>
          <Plus className="w-4 h-4" />
          新增会员
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="card p-5 bg-gradient-to-br from-primary to-primary-dark text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm/6 opacity-90 font-medium">会员总数</p>
              <p className="mt-2 text-3xl font-bold font-serif">{members.length}</p>
            </div>
            <div className="p-3 rounded-xl bg-white/20 backdrop-blur-sm">
              <Users className="w-6 h-6" />
            </div>
          </div>
        </div>
        {(['PLATINUM', 'GOLD', 'SILVER', 'BRONZE'] as MemberLevel[]).map((level) => {
          const config = LEVEL_CONFIG[level];
          return (
            <div key={level} className="card p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm/6 text-ink-secondary font-medium">{config.name}</p>
                  <p className="mt-2 text-3xl font-bold font-serif text-ink-primary">
                    {levelStats[level] || 0}
                  </p>
                </div>
                <div className={cn('p-3 rounded-xl', config.bgClass)}>
                  <Crown className={cn('w-6 h-6', config.textClass)} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[240px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted" />
            <input
              type="text"
              placeholder="搜索姓名、手机号、会员卡号..."
              className="input pl-10"
              value={searchKeyword}
              onChange={(e) => {
                setSearchKeyword(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-4 h-4 text-ink-muted" />
            <select
              className="input w-auto min-w-[140px]"
              value={levelFilter}
              onChange={(e) => {
                setLevelFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="all">全部等级</option>
              <option value="PLATINUM">铂金会员</option>
              <option value="GOLD">黄金会员</option>
              <option value="SILVER">白银会员</option>
              <option value="BRONZE">青铜会员</option>
            </select>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-ink-muted" />
              <input
                type="date"
                className="input w-auto"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setCurrentPage(1);
                }}
              />
              <span className="text-ink-muted">至</span>
              <input
                type="date"
                className="input w-auto"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {paginatedMembers.length === 0 ? (
          <div className="col-span-full card p-12 text-center">
            <User className="w-12 h-12 text-ink-muted mx-auto mb-3" />
            <p className="text-ink-secondary">暂无符合条件的会员</p>
          </div>
        ) : (
          paginatedMembers.map((member) => (
            <div
              key={member.id}
              className="card-hover p-5 cursor-pointer group"
              onClick={() => navigate(`/members/${member.id}`)}
            >
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center flex-shrink-0 shadow-paper group-hover:shadow-warm transition-shadow">
                  <User className="w-8 h-8 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-ink-primary truncate">
                      {member.name}
                    </h3>
                    {getLevelBadge(member.level)}
                  </div>
                  <p className="text-xs text-ink-muted font-mono mt-0.5">
                    {member.memberNo}
                  </p>
                  <div className="flex items-center gap-1 mt-2 text-sm text-ink-secondary">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{member.phone}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3 pt-4 border-t border-border">
                <div className="text-center">
                  <p className="text-xs text-ink-muted">累计消费</p>
                  <p className="text-base font-semibold text-ink-primary mt-0.5">
                    ¥{member.totalSpent.toLocaleString()}
                  </p>
                </div>
                <div className="text-center border-x border-border">
                  <p className="text-xs text-ink-muted">当前积分</p>
                  <p className="text-base font-semibold text-accent mt-0.5">
                    {member.points.toLocaleString()}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-ink-muted">储值余额</p>
                  <p className="text-base font-semibold text-secondary mt-0.5">
                    ¥{member.storedValue.toFixed(0)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-1 text-xs text-ink-muted">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>注册于 {member.joinDate}</span>
                </div>
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    className="p-2 rounded-lg hover:bg-bg-warm text-ink-secondary hover:text-primary transition-colors"
                    title="查看详情"
                    onClick={() => navigate(`/members/${member.id}`)}
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    className="p-2 rounded-lg hover:bg-bg-warm text-ink-secondary hover:text-primary transition-colors"
                    title="编辑"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    className="p-2 rounded-lg hover:bg-accent/10 text-ink-secondary hover:text-accent transition-colors"
                    title="发送优惠券"
                  >
                    <Ticket className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-4 card">
          <p className="text-sm text-ink-secondary">
            共 {filteredMembers.length} 条记录，第 {currentPage} / {totalPages} 页
          </p>
          <div className="flex items-center gap-1">
            <button
              className="p-2 rounded-lg hover:bg-bg-warm text-ink-secondary hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
                    : 'text-ink-secondary hover:bg-bg-warm hover:text-primary'
                )}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}
            <button
              className="p-2 rounded-lg hover:bg-bg-warm text-ink-secondary hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
