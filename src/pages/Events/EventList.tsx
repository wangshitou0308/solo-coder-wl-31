import { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Calendar,
  MapPin,
  Users,
  Edit3,
  Eye,
  XCircle,
  Filter,
  Clock,
  BookOpen,
  ChevronRight,
} from 'lucide-react';
import { useStore, EventItem, EventStatus } from '@/store';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

const STATUS_FILTERS: Array<{ value: 'all' | EventStatus; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'PUBLISHED', label: '已发布' },
  { value: 'ONGOING', label: '进行中' },
  { value: 'ENDED', label: '已结束' },
  { value: 'CANCELLED', label: '已取消' },
];

const THEME_BANNERS = [
  'from-[#8B5A2B] to-[#B8860B]',
  'from-[#2F4F4F] to-[#3D6B6B]',
  'from-[#A67C52] to-[#C77B3B]',
  'from-[#6B4423] to-[#8B5A2B]',
  'from-[#3D6B6B] to-[#2F4F4F]',
  'from-[#B8860B] to-[#8B5A2B]',
];

const STATUS_BADGE: Record<EventStatus, string> = {
  DRAFT: 'bg-gray-100 text-gray-600',
  PUBLISHED: 'bg-green-50 text-success border border-green-200',
  ONGOING: 'bg-blue-50 text-secondary border border-blue-200',
  ENDED: 'bg-gray-50 text-gray-500 border border-gray-200',
  CANCELLED: 'bg-red-50 text-danger border border-red-200',
};

const STATUS_TEXT: Record<EventStatus, string> = {
  DRAFT: '草稿',
  PUBLISHED: '已发布',
  ONGOING: '进行中',
  ENDED: '已结束',
  CANCELLED: '已取消',
};

function formatDateTime(dateStr?: string, timeStr?: string) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  if (timeStr) return `${date} ${timeStr}`;
  return date;
}

function getEventDate(event: EventItem) {
  if (event.startTime) {
    return formatDateTime(event.startTime);
  }
  return formatDateTime((event as any).date, (event as any).time);
}

function getEventCapacity(event: EventItem) {
  return event.capacity ?? (event as any).maxParticipants ?? 0;
}

function getEventParticipants(event: EventItem) {
  return event.currentParticipants ?? 0;
}

function getEventFee(event: EventItem) {
  return event.fee ?? 0;
}

export default function EventList() {
  const navigate = useNavigate();
  const { events, updateEvent, deleteEvent } = useStore();

  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | EventStatus>('all');
  const [dateFilter, setDateFilter] = useState('');

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchSearch =
        searchKeyword === '' ||
        event.title.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        (event.theme ?? '').toLowerCase().includes(searchKeyword.toLowerCase());

      const matchStatus = statusFilter === 'all' || event.status === statusFilter;

      let matchDate = true;
      if (dateFilter) {
        const eventDate = getEventDate(event).split(' ')[0];
        matchDate = eventDate === dateFilter;
      }

      return matchSearch && matchStatus && matchDate;
    });
  }, [events, searchKeyword, statusFilter, dateFilter]);

  const stats = useMemo(() => {
    const now = new Date();
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const thisMonthCount = events.filter((e) => {
      const d = getEventDate(e).split(' ')[0];
      return d.startsWith(thisMonth);
    }).length;
    return {
      total: events.length,
      thisMonth: thisMonthCount,
    };
  }, [events]);

  const handleCancel = (id: string) => {
    if (confirm('确定要取消该活动吗？')) {
      updateEvent(id, { status: 'CANCELLED' });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-ink-primary">活动管理</h1>
          <p className="text-sm text-ink-secondary mt-1">组织和管理读书会活动</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-4 px-4 py-2 rounded-xl bg-bg-warm/50 border border-border/50">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              <span className="text-sm text-ink-secondary">活动总数</span>
              <span className="text-lg font-bold font-serif text-primary">{stats.total}</span>
            </div>
            <div className="w-px h-5 bg-border" />
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-accent" />
              <span className="text-sm text-ink-secondary">本月活动</span>
              <span className="text-lg font-bold font-serif text-accent">{stats.thisMonth}</span>
            </div>
          </div>
          <button
            className="btn-primary"
            onClick={() => navigate('/events/create')}
          >
            <Plus className="w-4 h-4" />
            发起活动
          </button>
        </div>
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[240px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted" />
            <input
              type="text"
              placeholder="搜索活动主题、名称..."
              className="input pl-10"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-ink-muted" />
            <select
              className="input w-auto min-w-[140px]"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
            >
              {STATUS_FILTERS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
            <input
              type="date"
              className="input w-auto"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
          </div>
        </div>
      </div>

      {filteredEvents.length === 0 ? (
        <div className="card p-12">
          <div className="flex flex-col items-center gap-3">
            <Calendar className="w-12 h-12 text-ink-muted" />
            <p className="text-ink-secondary">暂无符合条件的活动</p>
            <button className="btn-outline mt-2" onClick={() => navigate('/events/create')}>
              <Plus className="w-4 h-4" />
              发起新活动
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredEvents.map((event, idx) => {
            const capacity = getEventCapacity(event);
            const participants = getEventParticipants(event);
            const progress = capacity > 0 ? Math.min(100, (participants / capacity) * 100) : 0;
            const fee = getEventFee(event);
            const bannerGradient = THEME_BANNERS[idx % THEME_BANNERS.length];

            return (
              <div
                key={event.id}
                className="card-hover overflow-hidden cursor-pointer group"
                onClick={() => navigate(`/events/${event.id}`)}
              >
                <div className={`h-32 bg-gradient-to-br ${bannerGradient} p-5 relative`}>
                  <div className="absolute top-3 right-3">
                    <span className={cn('badge', STATUS_BADGE[event.status])}>
                      {STATUS_TEXT[event.status]}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2 h-full justify-end">
                    <span className="inline-flex self-start items-center px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-sm text-white text-xs font-medium">
                      {event.theme || '读书会'}
                    </span>
                    <h3 className="text-xl font-serif font-bold text-white line-clamp-2 leading-tight">
                      {event.title}
                    </h3>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  {event.bookId || event.bookTitle ? (
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-bg-warm/50">
                      <div className="w-10 h-14 rounded bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center flex-shrink-0">
                        <BookOpen className="w-5 h-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink-primary truncate">
                          {event.bookTitle || '共读书目'}
                        </p>
                        {event.bookAuthor && (
                          <p className="text-xs text-ink-muted">{event.bookAuthor}</p>
                        )}
                      </div>
                    </div>
                  ) : null}

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-ink-secondary">
                      <Calendar className="w-4 h-4 text-primary flex-shrink-0" />
                      <span className="truncate">{getEventDate(event)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-ink-secondary">
                      <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                      <span className="truncate">{event.location}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-1 text-ink-secondary">
                        <Users className="w-4 h-4 text-primary" />
                        <span>名额进度</span>
                      </div>
                      <span className="font-medium text-ink-primary">
                        {participants}/{capacity}人
                      </span>
                    </div>
                    <div className="h-2 bg-bg-warm rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-border/50">
                    <div className="flex items-center gap-2">
                      {fee > 0 ? (
                        <span className="text-lg font-bold font-serif text-accent">¥{fee.toFixed(0)}</span>
                      ) : (
                        <span className="badge bg-success/10 text-success border border-success/20">
                          免费
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        className="p-2 rounded-lg hover:bg-bg-warm text-ink-secondary hover:text-primary transition-colors"
                        title="查看详情"
                        onClick={() => navigate(`/events/${event.id}`)}
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {event.status !== 'ENDED' && event.status !== 'CANCELLED' && (
                        <>
                          <button
                            className="p-2 rounded-lg hover:bg-bg-warm text-ink-secondary hover:text-secondary transition-colors"
                            title="编辑"
                            onClick={() => navigate(`/events/create?id=${event.id}`)}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          {event.status === 'PUBLISHED' && (
                            <button
                              className="p-2 rounded-lg hover:bg-danger/10 text-ink-secondary hover:text-danger transition-colors"
                              title="取消活动"
                              onClick={() => handleCancel(event.id)}
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
                        </>
                      )}
                      <ChevronRight className="w-4 h-4 text-ink-muted group-hover:text-primary transition-colors" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
