import { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock,
  Users,
  QrCode,
  Search,
  AlertCircle,
  UserCheck,
  UserX,
  Percent,
  ScanLine,
  Check,
  Calendar,
  MapPin,
} from 'lucide-react';
import { useStore, EventItem, EventRegistration } from '@/store';
import { cn } from '@/lib/utils';

function generateCheckinCode(memberId: string, eventId: string): string {
  const combined = `${memberId}-${eventId}`;
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    hash = (hash << 5) - hash + combined.charCodeAt(i);
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36).toUpperCase().slice(0, 6);
}

function formatTime(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function getMemberAvatar(name: string): string {
  return name.charAt(0);
}

function getEventDate(event: EventItem): string {
  if (event.startTime) {
    const d = new Date(event.startTime);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
  return (event as any).date ? `${(event as any).date} ${(event as any).time || ''}` : '';
}

export default function CheckinManager() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialEventId = searchParams.get('id') || '';
  const { events, eventRegistrations, checkInByCode } = useStore();

  const [selectedEventId, setSelectedEventId] = useState(initialEventId);
  const [codeInput, setCodeInput] = useState('');
  const [searchName, setSearchName] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const activeEvents = useMemo(
    () =>
      events.filter((e) => e.status === 'ONGOING' || e.status === 'PUBLISHED'),
    [events]
  );

  const selectedEvent = useMemo(
    () => events.find((e) => e.id === selectedEventId),
    [events, selectedEventId]
  );

  const registrations = useMemo(
    () => eventRegistrations.filter((r) => r.eventId === selectedEventId),
    [eventRegistrations, selectedEventId]
  );

  const checkedInList = useMemo(() => {
    let list = registrations.filter((r) => r.checkedIn);
    if (searchName.trim()) {
      list = list.filter((r) => r.memberName.includes(searchName.trim()));
    }
    return list.sort((a, b) => {
      if (!a.checkedInAt) return 1;
      if (!b.checkedInAt) return -1;
      return a.checkedInAt.localeCompare(b.checkedInAt);
    });
  }, [registrations, searchName]);

  const notCheckedInList = useMemo(() => {
    let list = registrations.filter((r) => !r.checkedIn);
    if (searchName.trim()) {
      list = list.filter((r) => r.memberName.includes(searchName.trim()));
    }
    return list.sort((a, b) => a.memberName.localeCompare(b.memberName, 'zh'));
  }, [registrations, searchName]);

  const stats = useMemo(() => {
    const capacity = selectedEvent?.capacity ?? (selectedEvent as any)?.maxParticipants ?? 0;
    const registered = registrations.length;
    const checkedIn = registrations.filter((r) => r.checkedIn).length;
    const rate = registered > 0 ? Math.round((checkedIn / registered) * 100) : 0;
    return { capacity, registered, checkedIn, rate };
  }, [selectedEvent, registrations]);

  useEffect(() => {
    if (!selectedEventId && activeEvents.length > 0) {
      setSelectedEventId(activeEvents[0].id);
    }
  }, [activeEvents, selectedEventId]);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const handleCheckinByCode = () => {
    if (!codeInput.trim()) {
      setMessage({ type: 'error', text: '请输入签到码' });
      return;
    }
    const result = checkInByCode(selectedEventId, codeInput.trim().toUpperCase());
    if (result.success) {
      setMessage({ type: 'success', text: result.message });
      setCodeInput('');
    } else {
      setMessage({ type: 'error', text: result.message });
    }
  };

  const handleManualCheckin = (reg: EventRegistration) => {
    const code = generateCheckinCode(reg.memberId, reg.eventId);
    const result = checkInByCode(reg.eventId, code);
    if (result.success) {
      setMessage({ type: 'success', text: `${reg.memberName} 签到成功` });
    } else {
      setMessage({ type: 'error', text: result.message });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <button
        className="flex items-center gap-2 text-ink-secondary hover:text-primary transition-colors text-sm"
        onClick={() => navigate('/events')}
      >
        <ArrowLeft className="w-4 h-4" />
        返回活动列表
      </button>

      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-ink-primary">签到管理</h1>
          <p className="text-sm text-ink-secondary mt-1">管理活动签到，查看签到情况</p>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-ink-primary mb-2">
              <Calendar className="w-4 h-4 inline mr-2 text-primary" />
              选择活动
            </label>
            <select
              className="input"
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
            >
              {activeEvents.length === 0 ? (
                <option value="">暂无进行中的活动</option>
              ) : (
                activeEvents.map((event) => (
                  <option key={event.id} value={event.id}>
                    {event.title} - {getEventDate(event)}
                  </option>
                ))
              )}
            </select>
          </div>
          {selectedEvent && (
            <div className="text-sm text-ink-secondary">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" />
                {selectedEvent.location}
              </div>
            </div>
          )}
        </div>

        {selectedEvent && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-border">
            <div className="p-4 rounded-xl bg-bg-warm/50">
              <div className="flex items-center gap-2 text-ink-muted text-sm mb-1">
                <Users className="w-4 h-4" />
                总名额
              </div>
              <p className="text-2xl font-serif font-semibold text-ink-primary">
                {stats.capacity}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-primary/5">
              <div className="flex items-center gap-2 text-primary text-sm mb-1">
                <UserCheck className="w-4 h-4" />
                已预约
              </div>
              <p className="text-2xl font-serif font-semibold text-ink-primary">
                {stats.registered}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-success/5">
              <div className="flex items-center gap-2 text-success text-sm mb-1">
                <CheckCircle2 className="w-4 h-4" />
                已签到
              </div>
              <p className="text-2xl font-serif font-semibold text-success">
                {stats.checkedIn}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-accent/5">
              <div className="flex items-center gap-2 text-accent text-sm mb-1">
                <Percent className="w-4 h-4" />
                签到率
              </div>
              <p className="text-2xl font-serif font-semibold text-accent">
                {stats.rate}%
              </p>
            </div>
          </div>
        )}
      </div>

      {selectedEvent && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="card p-6">
            <h3 className="text-lg font-serif font-semibold text-ink-primary mb-4 flex items-center gap-2">
              <ScanLine className="w-5 h-5 text-primary" />
              扫码/手动签到
            </h3>

            <div className="space-y-4">
              <div className="p-6 rounded-xl bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/10 flex flex-col items-center justify-center">
                <div className="w-28 h-28 rounded-xl bg-white shadow-paper flex items-center justify-center mb-3">
                  <QrCode className="w-16 h-16 text-ink-primary" />
                </div>
                <p className="text-sm text-ink-secondary text-center">
                  会员可通过签到码进行签到
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-ink-primary mb-2">
                  输入签到码
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    className="input uppercase tracking-widest text-center font-mono flex-1"
                    placeholder="例如：A3K9XZ"
                    maxLength={6}
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === 'Enter' && handleCheckinByCode()}
                  />
                  <button className="btn-primary" onClick={handleCheckinByCode}>
                    <Check className="w-4 h-4 mr-2" />
                    签到
                  </button>
                </div>
                {message && (
                  <div
                    className={cn(
                      'mt-3 p-3 rounded-lg flex items-center gap-2 text-sm',
                      message.type === 'success'
                        ? 'bg-success/10 text-success border border-success/20'
                        : 'bg-danger/10 text-danger border border-danger/20'
                    )}
                  >
                    {message.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <AlertCircle className="w-4 h-4" />
                    )}
                    {message.text}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-serif font-semibold text-ink-primary flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-success" />
                已签到
              </h3>
              <span className="text-sm font-medium text-success bg-success/10 px-3 py-1 rounded-full">
                {checkedInList.length} 人
              </span>
            </div>

            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted" />
              <input
                type="text"
                className="input pl-10 py-2 text-sm"
                placeholder="搜索会员姓名..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
              />
            </div>

            {checkedInList.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle2 className="w-12 h-12 text-ink-muted mx-auto mb-3 opacity-30" />
                <p className="text-ink-muted text-sm">暂无已签到会员</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {checkedInList.map((reg) => (
                  <div
                    key={reg.id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-success/5 border border-success/10"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-success to-secondary flex items-center justify-center text-white font-serif font-medium flex-shrink-0">
                      {getMemberAvatar(reg.memberName)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-ink-primary truncate">
                        {reg.memberName}
                      </p>
                      <p className="text-xs text-ink-muted flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatTime(reg.checkedInAt)}
                      </p>
                    </div>
                    <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-serif font-semibold text-ink-primary flex items-center gap-2">
                <UserX className="w-5 h-5 text-ink-secondary" />
                未签到
              </h3>
              <span className="text-sm font-medium text-ink-secondary bg-bg-warm px-3 py-1 rounded-full">
                {notCheckedInList.length} 人
              </span>
            </div>

            {notCheckedInList.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle2 className="w-12 h-12 text-success mx-auto mb-3 opacity-50" />
                <p className="text-ink-primary text-sm font-medium">全部已签到！</p>
                <p className="text-ink-muted text-xs mt-1">本次活动会员签到完成</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {notCheckedInList.map((reg) => {
                  const code = generateCheckinCode(reg.memberId, reg.eventId);
                  return (
                    <div
                      key={reg.id}
                      className="flex items-center gap-3 p-3 rounded-xl border border-border hover:bg-bg-warm/30 transition-colors"
                    >
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-ink-muted to-ink-secondary flex items-center justify-center text-white font-serif font-medium flex-shrink-0">
                        {getMemberAvatar(reg.memberName)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-ink-primary truncate">
                          {reg.memberName}
                        </p>
                        <p className="text-xs text-ink-muted font-mono tracking-wider">
                          签到码：{code}
                        </p>
                      </div>
                      <button
                        className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-sm font-medium hover:bg-primary hover:text-white transition-all flex-shrink-0"
                        onClick={() => handleManualCheckin(reg)}
                      >
                        <Check className="w-4 h-4 inline mr-1" />
                        代签
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {!selectedEvent && (
        <div className="card p-12 text-center">
          <Calendar className="w-16 h-16 text-ink-muted mx-auto mb-4 opacity-30" />
          <h3 className="text-xl font-serif text-ink-primary mb-2">暂无进行中的活动</h3>
          <p className="text-ink-secondary mb-6">
            请先在活动列表中发起或开始一场活动
          </p>
          <button
            className="btn-primary"
            onClick={() => navigate('/events')}
          >
            <Calendar className="w-4 h-4 mr-2" />
            前往活动列表
          </button>
        </div>
      )}
    </div>
  );
}
