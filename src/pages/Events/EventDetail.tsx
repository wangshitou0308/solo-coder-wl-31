import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Clock,
  MapPin,
  Users,
  Edit,
  Download,
  Upload,
  Camera,
  FileText,
  CheckCircle2,
  Circle,
  Calendar,
  Tag,
  QrCode,
} from 'lucide-react';
import { useStore, EventStatus } from '@/store';
import { cn } from '@/lib/utils';

const STATUS_TEXT: Record<EventStatus, string> = {
  DRAFT: '草稿',
  PUBLISHED: '已发布',
  ONGOING: '进行中',
  ENDED: '已结束',
  CANCELLED: '已取消',
};

const STATUS_BADGE: Record<EventStatus, string> = {
  DRAFT: 'bg-gray-100 text-gray-600 border-gray-200',
  PUBLISHED: 'bg-green-50 text-success border-green-200',
  ONGOING: 'bg-blue-50 text-secondary border-blue-200',
  ENDED: 'bg-gray-50 text-gray-500 border-gray-200',
  CANCELLED: 'bg-red-50 text-danger border-red-200',
};

const THEME_BANNERS = [
  'from-[#8B5A2B] via-[#A0522D] to-[#B8860B]',
  'from-[#2F4F4F] via-[#3D5C5C] to-[#556B2F]',
  'from-[#8B4513] via-[#A0522D] to-[#CD853F]',
  'from-[#6B4423] via-[#8B5A2B] to-[#B8860B]',
];

function formatDateTime(start: string, end?: string) {
  if (start) {
    const d = new Date(start);
    const formatted = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    if (end) {
      const e = new Date(end);
      return `${formatted} - ${String(e.getHours()).padStart(2, '0')}:${String(e.getMinutes()).padStart(2, '0')}`;
    }
    return formatted;
  }
  return '';
}

function formatDateTimeFromLegacy(date?: string, time?: string) {
  if (date && time) {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${time}`;
  }
  return date || '';
}

function getMemberAvatar(name: string) {
  return name.charAt(0);
}

export default function EventDetail() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { events, eventRegistrations } = useStore();
  const [uploadingSummary, setUploadingSummary] = useState(false);
  const [summaryText, setSummaryText] = useState('');

  const event = useMemo(() => events.find((e) => e.id === id), [events, id]);

  const registrations = useMemo(
    () => eventRegistrations.filter((r) => r.eventId === id),
    [eventRegistrations, id]
  );

  const checkedInCount = registrations.filter((r) => r.checkedIn).length;
  const capacity = event?.capacity ?? (event as any)?.maxParticipants ?? 0;
  const currentParticipants = event?.currentParticipants ?? registrations.length;

  const bannerIndex = useMemo(() => {
    if (!event) return 0;
    let hash = 0;
    for (let i = 0; i < event.id.length; i++) {
      hash = event.id.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash) % THEME_BANNERS.length;
  }, [event]);

  if (!event) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <BookOpen className="w-16 h-16 text-ink-muted mb-4" />
        <h2 className="text-xl font-serif text-ink-primary mb-2">活动不存在</h2>
        <p className="text-ink-secondary mb-6">该活动可能已被删除或未找到</p>
        <button className="btn-outline" onClick={() => navigate('/events')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          返回活动列表
        </button>
      </div>
    );
  }

  const eventDateTime = event.startTime
    ? formatDateTime(event.startTime, event.endTime)
    : formatDateTimeFromLegacy((event as any).date, (event as any).time);

  return (
    <div className="space-y-6 animate-fade-in">
      <button
        className="flex items-center gap-2 text-ink-secondary hover:text-primary transition-colors text-sm"
        onClick={() => navigate('/events')}
      >
        <ArrowLeft className="w-4 h-4" />
        返回活动列表
      </button>

      <div
        className={cn(
          'card overflow-hidden bg-gradient-to-r',
          THEME_BANNERS[bannerIndex],
          event.bannerColor
        )}
      >
        <div className="p-8 text-white">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                {event.theme && (
                  <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-sm">
                    <Tag className="w-3.5 h-3.5 inline mr-1.5" />
                    {event.theme}
                  </span>
                )}
                <span className={cn('badge border border-white/30 bg-white/20 text-white backdrop-blur-sm')}>
                  {STATUS_TEXT[event.status]}
                </span>
                {(event.fee ?? 0) > 0 ? (
                  <span className="badge bg-accent/80 text-white border-accent/60">
                    ¥{(event.fee ?? 0).toFixed(0)}
                  </span>
                ) : (
                  <span className="badge bg-green-500/80 text-white border-green-400/60">
                    免费
                  </span>
                )}
              </div>
              <h1 className="text-3xl font-serif font-bold mb-2">{event.title}</h1>
            </div>
          </div>
          <div className="flex flex-wrap gap-6 text-white/90 text-sm">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>{eventDateTime}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              <span>{event.location}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>{currentParticipants}人报名 / {capacity}人名额</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-6">
            <h3 className="text-lg font-serif font-semibold text-ink-primary mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary" />
              共读书目
            </h3>
            <div className="flex items-start gap-4">
              <div className="w-24 h-32 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 flex-shrink-0 flex items-center justify-center overflow-hidden shadow-paper">
                {event.bookCoverUrl ? (
                  <img
                    src={event.bookCoverUrl}
                    alt={event.bookTitle}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <BookOpen className="w-10 h-10 text-primary/50" />
                )}
              </div>
              <div className="flex-1">
                <h4 className="text-xl font-serif font-semibold text-ink-primary mb-1">
                  {event.bookTitle || '待定'}
                </h4>
                {event.bookAuthor && (
                  <p className="text-ink-secondary text-sm mb-3">作者：{event.bookAuthor}</p>
                )}
                {!event.bookTitle && (
                  <p className="text-ink-muted text-sm">活动共读书目待确认</p>
                )}
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="text-lg font-serif font-semibold text-ink-primary mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              活动描述
            </h3>
            <div className="text-ink-secondary leading-relaxed whitespace-pre-wrap">
              {event.description || '暂无活动描述'}
            </div>
          </div>

          <div className="card p-6">
            <h3 className="text-lg font-serif font-semibold text-ink-primary mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              参与会员
              <span className="ml-auto text-sm font-normal text-ink-muted">
                已签到 {checkedInCount} / {registrations.length} 人
              </span>
            </h3>
            {registrations.length === 0 ? (
              <div className="text-center py-8 text-ink-muted">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>暂无会员报名</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {registrations.map((reg) => (
                  <div
                    key={reg.id}
                    className="flex items-center gap-3 p-3 rounded-xl border border-border hover:bg-bg-warm/30 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/80 to-accent/80 flex items-center justify-center text-white font-serif font-medium flex-shrink-0">
                      {getMemberAvatar(reg.memberName)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-ink-primary truncate">{reg.memberName}</p>
                      <p className="text-xs text-ink-muted">
                        {reg.checkedInAt && reg.checkedIn
                          ? `签到于 ${new Date(reg.checkedInAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
                          : '未签到'}
                      </p>
                    </div>
                    {reg.checkedIn ? (
                      <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-ink-muted flex-shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-serif font-semibold text-ink-primary flex items-center gap-2">
                <Camera className="w-5 h-5 text-primary" />
                活动纪要
              </h3>
              {!uploadingSummary ? (
                <button
                  className="btn-outline !py-1.5 text-sm"
                  onClick={() => setUploadingSummary(true)}
                >
                  <Upload className="w-4 h-4 mr-1.5" />
                  上传纪要
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    className="btn-secondary !py-1.5 text-sm"
                    onClick={() => setUploadingSummary(false)}
                  >
                    取消
                  </button>
                  <button
                    className="btn-primary !py-1.5 text-sm"
                    onClick={() => setUploadingSummary(false)}
                  >
                    保存
                  </button>
                </div>
              )}
            </div>

            {event.photos && event.photos.length > 0 && (
              <div className="mb-4">
                <p className="text-sm text-ink-secondary mb-3">活动照片</p>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {event.photos.map((photo, idx) => (
                    <div
                      key={idx}
                      className="aspect-square rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center overflow-hidden cursor-pointer hover:shadow-paper transition-all"
                    >
                      <Camera className="w-6 h-6 text-primary/40" />
                    </div>
                  ))}
                  <div className="aspect-square rounded-lg border-2 border-dashed border-border flex items-center justify-center cursor-pointer hover:border-primary/50 hover:bg-bg-warm/30 transition-all">
                    <Upload className="w-5 h-5 text-ink-muted" />
                  </div>
                </div>
              </div>
            )}

            {uploadingSummary ? (
              <textarea
                className="input min-h-[120px] w-full resize-none"
                placeholder="记录活动精彩瞬间、讨论要点、会员感想..."
                value={summaryText || event.summary || ''}
                onChange={(e) => setSummaryText(e.target.value)}
              />
            ) : (
              <div className="text-ink-secondary leading-relaxed whitespace-pre-wrap">
                {event.summary ? (
                  event.summary
                ) : (
                  <span className="text-ink-muted">暂无活动纪要，点击「上传纪要」添加</span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="text-lg font-serif font-semibold text-ink-primary mb-4">活动信息</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-ink-muted mb-0.5">活动时间</p>
                  <p className="text-ink-primary text-sm">{eventDateTime || '待定'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-ink-muted mb-0.5">活动地点</p>
                  <p className="text-ink-primary text-sm">{event.location || '待定'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Users className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-xs text-ink-muted mb-1.5">报名进度</p>
                  <div className="w-full h-2 bg-bg-warm rounded-full overflow-hidden mb-1.5">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all"
                      style={{ width: `${capacity > 0 ? Math.min((currentParticipants / capacity) * 100, 100) : 0}%` }}
                    />
                  </div>
                  <p className="text-xs text-ink-secondary">
                    <span className="text-primary font-medium">{currentParticipants}</span> 人报名 / {capacity} 人名额
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <QrCode className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-ink-muted mb-0.5">活动状态</p>
                  <span className={cn('badge border', STATUS_BADGE[event.status])}>
                    {STATUS_TEXT[event.status]}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="card p-6 space-y-3">
            <h3 className="text-lg font-serif font-semibold text-ink-primary mb-1">操作</h3>
            <button
              className="btn-primary w-full justify-center"
              onClick={() => navigate(`/events/create?id=${event.id}`)}
            >
              <Edit className="w-4 h-4 mr-2" />
              编辑活动
            </button>
            <button className="btn-secondary w-full justify-center">
              <Download className="w-4 h-4 mr-2" />
              下载签到表
            </button>
            <button
              className="btn-outline w-full justify-center"
              onClick={() => navigate(`/events/checkin?id=${event.id}`)}
            >
              <QrCode className="w-4 h-4 mr-2" />
              签到管理
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
