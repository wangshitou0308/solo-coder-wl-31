import { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Users,
  BookOpen,
  X,
  Sparkles,
  CalendarDays,
  CalendarRange,
} from 'lucide-react';
import { useStore, EventItem, EventStatus } from '@/store';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

const STATUS_COLOR: Record<EventStatus, string> = {
  DRAFT: 'bg-gray-300',
  PUBLISHED: 'bg-success',
  ONGOING: 'bg-secondary',
  ENDED: 'bg-gray-400',
  CANCELLED: 'bg-danger',
};

const STATUS_TEXT: Record<EventStatus, string> = {
  DRAFT: '草稿',
  PUBLISHED: '已发布',
  ONGOING: '进行中',
  ENDED: '已结束',
  CANCELLED: '已取消',
};

const STATUS_BADGE: Record<EventStatus, string> = {
  DRAFT: 'bg-gray-100 text-gray-600',
  PUBLISHED: 'bg-green-50 text-success border border-green-200',
  ONGOING: 'bg-blue-50 text-secondary border border-blue-200',
  ENDED: 'bg-gray-50 text-gray-500 border border-gray-200',
  CANCELLED: 'bg-red-50 text-danger border border-red-200',
};

function getEventDate(event: EventItem): string {
  if (event.startTime) {
    const d = new Date(event.startTime);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  return (event as any).date || '';
}

function getEventTime(event: EventItem): string {
  if (event.startTime) {
    const d = new Date(event.startTime);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
  return (event as any).time || '';
}

function formatDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export default function EventCalendar() {
  const navigate = useNavigate();
  const { events } = useStore();

  const today = new Date();
  const [currentDate, setCurrentDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const eventsByDate = useMemo(() => {
    const map = new Map<string, EventItem[]>();
    events.forEach((event) => {
      const date = getEventDate(event);
      if (date) {
        if (!map.has(date)) map.set(date, []);
        map.get(date)!.push(event);
      }
    });
    return map;
  }, [events]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startWeekday = firstDay.getDay();

    const days: Array<{ date: Date; dateStr: string; isCurrentMonth: boolean }> = [];

    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startWeekday - 1; i >= 0; i--) {
      const d = new Date(year, month - 1, prevMonthLastDay - i);
      days.push({ date: d, dateStr: formatDate(d), isCurrentMonth: false });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      days.push({ date, dateStr: formatDate(date), isCurrentMonth: true });
    }

    const remaining = 42 - days.length;
    for (let d = 1; d <= remaining; d++) {
      const date = new Date(year, month + 1, d);
      days.push({ date, dateStr: formatDate(date), isCurrentMonth: false });
    }

    return days;
  }, [year, month]);

  const upcomingEvents = useMemo(() => {
    const now = new Date();
    const sorted = [...events]
      .filter((e) => {
        const date = getEventDate(e);
        if (!date) return false;
        const d = new Date(date);
        return d >= new Date(now.getFullYear(), now.getMonth(), now.getDate());
      })
      .sort((a, b) => {
        const da = getEventDate(a) + getEventTime(a);
        const db = getEventDate(b) + getEventTime(b);
        return da.localeCompare(db);
      });

    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    return {
      next: sorted.slice(0, 1),
      thisWeek: sorted.filter((e) => {
        const d = new Date(getEventDate(e));
        return d >= startOfWeek && d <= endOfWeek;
      }),
      thisMonth: sorted.filter((e) => {
        const d = new Date(getEventDate(e));
        return d >= startOfMonth && d <= endOfMonth;
      }),
    };
  }, [events]);

  const selectedEvents = selectedDate ? eventsByDate.get(selectedDate) || [] : [];

  const goToPrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const goToNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToToday = () => {
    setCurrentDate(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDate(formatDate(today));
  };

  const isToday = (dateStr: string) => dateStr === formatDate(today);

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-serif font-semibold text-ink-primary">活动日历</h1>
        <p className="text-sm text-ink-secondary mt-1">一目了然查看读书会活动安排</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <div className="xl:col-span-3">
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-border bg-bg-warm/30">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 text-primary">
                  <CalendarIcon className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-serif font-semibold text-ink-primary">
                  {year}年{month + 1}月
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  className="p-2 rounded-lg hover:bg-bg-warm text-ink-secondary hover:text-primary transition-colors"
                  onClick={goToPrevMonth}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button className="btn-outline !py-1.5 !px-3 text-sm" onClick={goToToday}>
                  今天
                </button>
                <button
                  className="p-2 rounded-lg hover:bg-bg-warm text-ink-secondary hover:text-primary transition-colors"
                  onClick={goToNextMonth}
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 border-b border-border">
              {weekDays.map((day, idx) => (
                <div
                  key={day}
                  className={cn(
                    'py-3 text-center text-sm font-medium',
                    idx === 0 || idx === 6 ? 'text-danger' : 'text-ink-secondary'
                  )}
                >
                  周{day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7">
              {calendarDays.map(({ date, dateStr, isCurrentMonth }) => {
                const dayEvents = eventsByDate.get(dateStr) || [];
                const hasEvents = dayEvents.length > 0;
                const isSelected = selectedDate === dateStr;
                const isTodayDate = isToday(dateStr);

                return (
                  <div
                    key={dateStr}
                    className={cn(
                      'min-h-[96px] p-2 border-b border-r border-border/50 cursor-pointer transition-all relative group',
                      !isCurrentMonth && 'bg-bg-warm/20',
                      isSelected && 'bg-primary/5 ring-2 ring-inset ring-primary',
                      !isSelected && 'hover:bg-bg-warm/30'
                    )}
                    onClick={() => setSelectedDate(dateStr)}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={cn(
                          'w-7 h-7 rounded-full flex items-center justify-center text-sm font-medium transition-all',
                          !isCurrentMonth && 'text-ink-muted',
                          isCurrentMonth && 'text-ink-primary',
                          isTodayDate && 'bg-primary text-white font-bold',
                          isSelected && !isTodayDate && 'bg-primary/10 text-primary font-semibold'
                        )}
                      >
                        {date.getDate()}
                      </span>
                      {hasEvents && (
                        <div className="flex gap-0.5">
                          {dayEvents.slice(0, 3).map((e) => (
                            <span
                              key={e.id}
                              className={cn('w-1.5 h-1.5 rounded-full', STATUS_COLOR[e.status])}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="space-y-1">
                      {dayEvents.slice(0, 2).map((e) => (
                        <div
                          key={e.id}
                          className="text-xs truncate px-1.5 py-1 rounded bg-bg-warm text-ink-primary hover:bg-primary/10 hover:text-primary transition-colors"
                          onClick={(ev) => {
                            ev.stopPropagation();
                            navigate(`/events/${e.id}`);
                          }}
                        >
                          <span className={cn('inline-block w-1.5 h-1.5 rounded-full mr-1 -mt-0.5', STATUS_COLOR[e.status])} />
                          {e.title}
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <div className="text-xs text-ink-muted px-1.5">
                          +{dayEvents.length - 2} 更多活动
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-4 px-5 py-3 border-t border-border bg-bg-warm/30 text-xs">
              <span className="text-ink-secondary font-medium">活动状态：</span>
              {(['PUBLISHED', 'ONGOING', 'ENDED'] as EventStatus[]).map((status) => (
                <div key={status} className="flex items-center gap-1.5">
                  <span className={cn('w-2.5 h-2.5 rounded-full', STATUS_COLOR[status])} />
                  <span className="text-ink-secondary">{STATUS_TEXT[status]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-accent" />
              <h3 className="text-lg font-serif font-semibold text-ink-primary">即将到来</h3>
            </div>
            {upcomingEvents.next.length === 0 ? (
              <div className="text-center py-6 text-ink-muted text-sm">暂无即将开始的活动</div>
            ) : (
              upcomingEvents.next.map((event) => (
                <div
                  key={event.id}
                  className="p-4 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20 cursor-pointer hover:shadow-paper transition-all"
                  onClick={() => navigate(`/events/${event.id}`)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={cn('badge', STATUS_BADGE[event.status])}>
                      {STATUS_TEXT[event.status]}
                    </span>
                    <span className="text-xs text-ink-muted">{getEventTime(event)}</span>
                  </div>
                  <h4 className="font-serif font-semibold text-ink-primary mb-2">{event.title}</h4>
                  <div className="space-y-1 text-xs text-ink-secondary">
                    <div className="flex items-center gap-1.5">
                      <CalendarDays className="w-3.5 h-3.5" />
                      <span>{getEventDate(event)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      <span className="truncate">{event.location}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <CalendarDays className="w-5 h-5 text-secondary" />
              <h3 className="text-lg font-serif font-semibold text-ink-primary">本周活动</h3>
              <span className="ml-auto text-sm text-ink-muted">{upcomingEvents.thisWeek.length}场</span>
            </div>
            {upcomingEvents.thisWeek.length === 0 ? (
              <div className="text-center py-6 text-ink-muted text-sm">本周暂无活动</div>
            ) : (
              <div className="space-y-3">
                {upcomingEvents.thisWeek.map((event) => (
                  <div
                    key={event.id}
                    className="flex items-start gap-3 p-3 rounded-lg hover:bg-bg-warm/50 cursor-pointer transition-colors"
                    onClick={() => navigate(`/events/${event.id}`)}
                  >
                    <div className={cn('w-1 h-12 rounded-full flex-shrink-0 mt-1', STATUS_COLOR[event.status])} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-ink-primary truncate">{event.title}</p>
                      <div className="flex items-center gap-2 mt-1 text-xs text-ink-muted">
                        <Clock className="w-3 h-3" />
                        <span>{getEventTime(event)}</span>
                        <span>·</span>
                        <MapPin className="w-3 h-3" />
                        <span className="truncate">{event.location}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <CalendarRange className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-serif font-semibold text-ink-primary">本月活动</h3>
              <span className="ml-auto text-sm text-ink-muted">{upcomingEvents.thisMonth.length}场</span>
            </div>
            {upcomingEvents.thisMonth.length === 0 ? (
              <div className="text-center py-6 text-ink-muted text-sm">本月暂无更多活动</div>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {upcomingEvents.thisMonth.map((event) => (
                  <div
                    key={event.id}
                    className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-bg-warm/50 cursor-pointer transition-colors"
                    onClick={() => navigate(`/events/${event.id}`)}
                  >
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <BookOpen className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-ink-primary truncate">{event.title}</p>
                      <p className="text-xs text-ink-muted">{getEventDate(event)}</p>
                    </div>
                    <Users className="w-4 h-4 text-ink-muted flex-shrink-0" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {selectedDate && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setSelectedDate(null)}
        >
          <div
            className="card w-full max-w-lg max-h-[80vh] overflow-hidden animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-5 border-b border-border bg-bg-warm/30">
              <div>
                <h3 className="text-lg font-serif font-semibold text-ink-primary">{selectedDate}</h3>
                <p className="text-sm text-ink-secondary">
                  {selectedEvents.length} 场活动
                </p>
              </div>
              <button
                className="p-2 rounded-lg hover:bg-bg-warm text-ink-secondary hover:text-primary transition-colors"
                onClick={() => setSelectedDate(null)}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 max-h-[calc(80vh-80px)] overflow-y-auto">
              {selectedEvents.length === 0 ? (
                <div className="text-center py-12">
                  <CalendarIcon className="w-12 h-12 text-ink-muted mx-auto mb-3" />
                  <p className="text-ink-secondary">当天暂无活动安排</p>
                </div>
              ) : (
                selectedEvents.map((event) => (
                  <div
                    key={event.id}
                    className="p-4 rounded-xl border border-border hover:shadow-paper cursor-pointer transition-all"
                    onClick={() => {
                      navigate(`/events/${event.id}`);
                      setSelectedDate(null);
                    }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-serif font-semibold text-ink-primary">{event.title}</h4>
                      <span className={cn('badge flex-shrink-0 ml-2', STATUS_BADGE[event.status])}>
                        {STATUS_TEXT[event.status]}
                      </span>
                    </div>
                    {event.theme && (
                      <p className="text-sm text-primary mb-3">{event.theme}</p>
                    )}
                    <div className="grid grid-cols-2 gap-2 text-sm text-ink-secondary">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-primary" />
                        <span>{getEventTime(event)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-primary" />
                        <span className="truncate">{event.location}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-primary" />
                        <span>{event.currentParticipants ?? 0}/{event.capacity ?? (event as any).maxParticipants ?? 0}人</span>
                      </div>
                      {(event.fee ?? 0) > 0 ? (
                        <div className="flex items-center gap-1.5">
                          <span className="font-medium text-accent">¥{(event.fee ?? 0).toFixed(0)}</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <span className="badge bg-success/10 text-success text-xs">免费</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
