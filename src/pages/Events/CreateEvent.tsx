import { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Save,
  Send,
  BookOpen,
  Tag,
  FileText,
  Clock,
  MapPin,
  Users,
  CircleDollarSign,
  Search,
  Check,
  Calendar,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { useStore, Book, EventItem } from '@/store';
import { cn } from '@/lib/utils';

interface FormData {
  theme: string;
  title: string;
  description: string;
  bookId: string | null;
  bookTitle: string;
  bookAuthor: string;
  bookCoverUrl: string;
  startTime: string;
  endTime: string;
  location: string;
  capacity: number;
  fee: number;
}

const initialFormData: FormData = {
  theme: '',
  title: '',
  description: '',
  bookId: null,
  bookTitle: '',
  bookAuthor: '',
  bookCoverUrl: '',
  startTime: '',
  endTime: '',
  location: '',
  capacity: 20,
  fee: 0,
};

const STEPS = [
  { id: 1, title: '基本信息', icon: FileText },
  { id: 2, title: '共读书目', icon: BookOpen },
  { id: 3, title: '时间地点', icon: Calendar },
  { id: 4, title: '确认发布', icon: Send },
];

export default function CreateEvent() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('id');
  const { books, events, addEvent, updateEvent } = useStore();

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>(() => {
    if (editId) {
      const event = events.find((e) => e.id === editId);
      if (event) {
        return {
          theme: event.theme || '',
          title: event.title,
          description: event.description || '',
          bookId: event.bookId || null,
          bookTitle: event.bookTitle || '',
          bookAuthor: event.bookAuthor || '',
          bookCoverUrl: event.bookCoverUrl || '',
          startTime: event.startTime ? event.startTime.slice(0, 16) : '',
          endTime: event.endTime ? event.endTime.slice(0, 16) : '',
          location: event.location || '',
          capacity: event.capacity ?? (event as any).maxParticipants ?? 20,
          fee: event.fee ?? 0,
        };
      }
    }
    return initialFormData;
  });

  const [bookSearch, setBookSearch] = useState('');
  const [isManualBook, setIsManualBook] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filteredBooks = useMemo(() => {
    if (!bookSearch.trim()) return books.slice(0, 10);
    return books.filter(
      (b) =>
        b.title.toLowerCase().includes(bookSearch.toLowerCase()) ||
        b.author.toLowerCase().includes(bookSearch.toLowerCase())
    ).slice(0, 10);
  }, [books, bookSearch]);

  const selectedBook = useMemo(() => {
    if (formData.bookId) {
      return books.find((b) => b.id === formData.bookId);
    }
    return null;
  }, [books, formData.bookId]);

  const updateField = <K extends keyof FormData>(field: K, value: FormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as string]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field as string];
        return next;
      });
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};
    if (step === 1) {
      if (!formData.theme.trim()) newErrors.theme = '请输入活动主题';
      if (!formData.title.trim()) newErrors.title = '请输入活动标题';
      if (!formData.description.trim()) newErrors.description = '请输入活动描述';
    }
    if (step === 2) {
      if (!isManualBook && !formData.bookId && !formData.bookTitle.trim()) {
        newErrors.book = '请选择或填写共读书目';
      }
    }
    if (step === 3) {
      if (!formData.startTime) newErrors.startTime = '请选择开始时间';
      if (!formData.endTime) newErrors.endTime = '请选择结束时间';
      if (formData.startTime && formData.endTime && formData.startTime >= formData.endTime) {
        newErrors.endTime = '结束时间必须晚于开始时间';
      }
      if (!formData.location.trim()) newErrors.location = '请输入活动地点';
      if (!formData.capacity || formData.capacity < 1) newErrors.capacity = '人数上限至少为1';
      if (formData.fee < 0) newErrors.fee = '费用不能为负数';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 4));
    }
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSaveDraft = () => {
    const newEvent: Partial<EventItem> = {
      title: formData.title || '未命名活动',
      theme: formData.theme,
      description: formData.description,
      bookId: formData.bookId,
      bookTitle: formData.bookTitle || selectedBook?.title,
      bookAuthor: formData.bookAuthor || selectedBook?.author,
      bookCoverUrl: formData.bookCoverUrl || selectedBook?.coverUrl,
      startTime: formData.startTime ? new Date(formData.startTime).toISOString() : '',
      endTime: formData.endTime ? new Date(formData.endTime).toISOString() : '',
      location: formData.location,
      capacity: formData.capacity,
      fee: formData.fee,
      status: 'DRAFT',
    };

    if (editId) {
      updateEvent(editId, newEvent);
    } else {
      addEvent(newEvent as Omit<EventItem, 'id' | 'createdAt'>);
    }
    navigate('/events');
  };

  const handlePublish = () => {
    if (!validateStep(currentStep)) return;

    const newEvent: Partial<EventItem> = {
      title: formData.title,
      theme: formData.theme,
      description: formData.description,
      bookId: formData.bookId,
      bookTitle: formData.bookTitle || selectedBook?.title,
      bookAuthor: formData.bookAuthor || selectedBook?.author,
      bookCoverUrl: formData.bookCoverUrl || selectedBook?.coverUrl,
      startTime: new Date(formData.startTime).toISOString(),
      endTime: new Date(formData.endTime).toISOString(),
      location: formData.location,
      capacity: formData.capacity,
      fee: formData.fee,
      status: 'PUBLISHED',
    };

    if (editId) {
      updateEvent(editId, newEvent);
    } else {
      addEvent(newEvent as Omit<EventItem, 'id' | 'createdAt'>);
    }
    navigate('/events');
  };

  const handleSelectBook = (book: Book) => {
    updateField('bookId', book.id);
    updateField('bookTitle', book.title);
    updateField('bookAuthor', book.author);
    updateField('bookCoverUrl', book.coverUrl || '');
    setIsManualBook(false);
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

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-ink-primary">
            {editId ? '编辑活动' : '发起读书会活动'}
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            {editId ? '修改已有活动信息' : '创建一场温馨的读书分享会'}
          </p>
        </div>
        <button className="btn-outline" onClick={handleSaveDraft}>
          <Save className="w-4 h-4 mr-2" />
          保存草稿
        </button>
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-8">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;
            return (
              <div key={step.id} className="flex items-center flex-1">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'w-10 h-10 rounded-full flex items-center justify-center font-medium transition-all',
                      isCompleted && 'bg-success text-white',
                      isActive && 'bg-primary text-white shadow-lg shadow-primary/30',
                      !isActive && !isCompleted && 'bg-bg-warm text-ink-muted'
                    )}
                  >
                    {isCompleted ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                  </div>
                  <div className="hidden sm:block">
                    <p
                      className={cn(
                        'text-sm font-medium',
                        isActive ? 'text-ink-primary' : isCompleted ? 'text-success' : 'text-ink-muted'
                      )}
                    >
                      步骤 {step.id}
                    </p>
                    <p
                      className={cn(
                        'text-xs',
                        isActive ? 'text-ink-secondary' : 'text-ink-muted'
                      )}
                    >
                      {step.title}
                    </p>
                  </div>
                </div>
                {idx < STEPS.length - 1 && (
                  <div
                    className={cn(
                      'flex-1 h-0.5 mx-4 rounded-full',
                      isCompleted ? 'bg-success' : 'bg-border'
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>

        <div className="min-h-[400px]">
          {currentStep === 1 && (
            <div className="space-y-5 max-w-2xl mx-auto animate-fade-in">
              <div className="text-center mb-8">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                  <FileText className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-xl font-serif font-semibold text-ink-primary">基本信息</h2>
                <p className="text-sm text-ink-secondary mt-1">填写活动的主题和基本介绍</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-ink-primary mb-2">
                  <Tag className="w-4 h-4 inline mr-2 text-primary" />
                  活动主题 <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className={cn('input', errors.theme && 'border-danger')}
                  placeholder="例如：生命的意义、古典文学鉴赏、科幻与未来..."
                  value={formData.theme}
                  onChange={(e) => updateField('theme', e.target.value)}
                />
                {errors.theme && (
                  <p className="text-danger text-xs mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.theme}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-ink-primary mb-2">
                  <Sparkles className="w-4 h-4 inline mr-2 text-primary" />
                  活动标题 <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className={cn('input', errors.title && 'border-danger')}
                  placeholder="例如：《活着》共读分享会"
                  value={formData.title}
                  onChange={(e) => updateField('title', e.target.value)}
                />
                {errors.title && (
                  <p className="text-danger text-xs mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.title}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-ink-primary mb-2">
                  <FileText className="w-4 h-4 inline mr-2 text-primary" />
                  活动描述 <span className="text-danger">*</span>
                </label>
                <textarea
                  className={cn('input min-h-[160px] resize-none', errors.description && 'border-danger')}
                  placeholder="详细介绍活动内容、流程安排、预期收获..."
                  value={formData.description}
                  onChange={(e) => updateField('description', e.target.value)}
                />
                {errors.description && (
                  <p className="text-danger text-xs mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.description}
                  </p>
                )}
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-5 max-w-2xl mx-auto animate-fade-in">
              <div className="text-center mb-8">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-secondary/20 to-primary/20 flex items-center justify-center">
                  <BookOpen className="w-8 h-8 text-secondary" />
                </div>
                <h2 className="text-xl font-serif font-semibold text-ink-primary">共读书目</h2>
                <p className="text-sm text-ink-secondary mt-1">选择或填写本次活动共读书籍</p>
              </div>

              <div className="flex gap-2 p-1 bg-bg-warm/50 rounded-lg w-fit mx-auto">
                <button
                  className={cn(
                    'px-4 py-2 rounded-md text-sm font-medium transition-all',
                    !isManualBook ? 'bg-white text-primary shadow-sm' : 'text-ink-secondary hover:text-ink-primary'
                  )}
                  onClick={() => setIsManualBook(false)}
                >
                  从书库选择
                </button>
                <button
                  className={cn(
                    'px-4 py-2 rounded-md text-sm font-medium transition-all',
                    isManualBook ? 'bg-white text-primary shadow-sm' : 'text-ink-secondary hover:text-ink-primary'
                  )}
                  onClick={() => {
                    setIsManualBook(true);
                    updateField('bookId', null);
                  }}
                >
                  手动填写
                </button>
              </div>

              {!isManualBook ? (
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-muted" />
                    <input
                      type="text"
                      className="input pl-12"
                      placeholder="搜索书名或作者..."
                      value={bookSearch}
                      onChange={(e) => setBookSearch(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[360px] overflow-y-auto pr-2">
                    {filteredBooks.map((book) => {
                      const isSelected = formData.bookId === book.id;
                      return (
                        <div
                          key={book.id}
                          className={cn(
                            'flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all',
                            isSelected
                              ? 'border-primary bg-primary/5'
                              : 'border-border hover:border-primary/30 hover:bg-bg-warm/30'
                          )}
                          onClick={() => handleSelectBook(book)}
                        >
                          <div className="w-12 h-16 rounded-md bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                            {book.coverUrl ? (
                              <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
                            ) : (
                              <BookOpen className="w-5 h-5 text-primary/40" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-ink-primary text-sm truncate">{book.title}</p>
                            <p className="text-xs text-ink-muted mt-0.5">{book.author}</p>
                          </div>
                          {isSelected && (
                            <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                              <Check className="w-4 h-4 text-white" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {selectedBook && (
                    <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
                      <p className="text-sm text-ink-muted mb-1">已选择书籍：</p>
                      <p className="font-medium text-ink-primary">{selectedBook.title}</p>
                      <p className="text-sm text-ink-secondary">作者：{selectedBook.author}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-ink-primary mb-2">书名</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="输入书名"
                      value={formData.bookTitle}
                      onChange={(e) => updateField('bookTitle', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-ink-primary mb-2">作者</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="输入作者"
                      value={formData.bookAuthor}
                      onChange={(e) => updateField('bookAuthor', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-ink-primary mb-2">封面图片链接（可选）</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="https://..."
                      value={formData.bookCoverUrl}
                      onChange={(e) => updateField('bookCoverUrl', e.target.value)}
                    />
                  </div>
                </div>
              )}

              {errors.book && (
                <p className="text-danger text-xs flex items-center gap-1 justify-center">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.book}
                </p>
              )}
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-5 max-w-2xl mx-auto animate-fade-in">
              <div className="text-center mb-8">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-accent/20 to-primary/20 flex items-center justify-center">
                  <Calendar className="w-8 h-8 text-accent" />
                </div>
                <h2 className="text-xl font-serif font-semibold text-ink-primary">时间与地点</h2>
                <p className="text-sm text-ink-secondary mt-1">设置活动的时间、地点和人数</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-ink-primary mb-2">
                    <Clock className="w-4 h-4 inline mr-2 text-primary" />
                    开始时间 <span className="text-danger">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    className={cn('input', errors.startTime && 'border-danger')}
                    value={formData.startTime}
                    onChange={(e) => updateField('startTime', e.target.value)}
                  />
                  {errors.startTime && (
                    <p className="text-danger text-xs mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.startTime}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink-primary mb-2">
                    <Clock className="w-4 h-4 inline mr-2 text-primary" />
                    结束时间 <span className="text-danger">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    className={cn('input', errors.endTime && 'border-danger')}
                    value={formData.endTime}
                    onChange={(e) => updateField('endTime', e.target.value)}
                  />
                  {errors.endTime && (
                    <p className="text-danger text-xs mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.endTime}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-ink-primary mb-2">
                  <MapPin className="w-4 h-4 inline mr-2 text-primary" />
                  活动地点 <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className={cn('input', errors.location && 'border-danger')}
                  placeholder="例如：书店二楼阅读空间"
                  value={formData.location}
                  onChange={(e) => updateField('location', e.target.value)}
                />
                {errors.location && (
                  <p className="text-danger text-xs mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.location}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-ink-primary mb-2">
                    <Users className="w-4 h-4 inline mr-2 text-primary" />
                    人数上限 <span className="text-danger">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    className={cn('input', errors.capacity && 'border-danger')}
                    value={formData.capacity}
                    onChange={(e) => updateField('capacity', parseInt(e.target.value) || 0)}
                  />
                  {errors.capacity && (
                    <p className="text-danger text-xs mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.capacity}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink-primary mb-2">
                    <CircleDollarSign className="w-4 h-4 inline mr-2 text-primary" />
                    活动费用（元）
                  </label>
                  <input
                    type="number"
                    min="0"
                    className={cn('input', errors.fee && 'border-danger')}
                    placeholder="0 表示免费"
                    value={formData.fee}
                    onChange={(e) => updateField('fee', parseFloat(e.target.value) || 0)}
                  />
                  {errors.fee && (
                    <p className="text-danger text-xs mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.fee}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-6 max-w-3xl mx-auto animate-fade-in">
              <div className="text-center mb-6">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-success/20 to-primary/20 flex items-center justify-center">
                  <Send className="w-8 h-8 text-success" />
                </div>
                <h2 className="text-xl font-serif font-semibold text-ink-primary">确认信息</h2>
                <p className="text-sm text-ink-secondary mt-1">请核对以下活动信息</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="card p-5 bg-bg-warm/30">
                  <h3 className="text-sm font-medium text-ink-muted mb-3 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    基本信息
                  </h3>
                  <dl className="space-y-3 text-sm">
                    <div>
                      <dt className="text-ink-muted text-xs mb-0.5">活动主题</dt>
                      <dd className="text-ink-primary font-medium">{formData.theme || '-'}</dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted text-xs mb-0.5">活动标题</dt>
                      <dd className="text-ink-primary font-medium">{formData.title || '-'}</dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted text-xs mb-0.5">活动描述</dt>
                      <dd className="text-ink-secondary line-clamp-3">{formData.description || '-'}</dd>
                    </div>
                  </dl>
                </div>

                <div className="card p-5 bg-bg-warm/30">
                  <h3 className="text-sm font-medium text-ink-muted mb-3 flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    共读书目
                  </h3>
                  <div className="flex items-start gap-3">
                    <div className="w-14 h-20 rounded-md bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {formData.bookCoverUrl ? (
                        <img src={formData.bookCoverUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <BookOpen className="w-6 h-6 text-primary/40" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-ink-primary">{formData.bookTitle || '待定'}</p>
                      <p className="text-sm text-ink-secondary mt-0.5">
                        {formData.bookAuthor || '作者待定'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="card p-5 bg-bg-warm/30 md:col-span-2">
                  <h3 className="text-sm font-medium text-ink-muted mb-3 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    时间与地点
                  </h3>
                  <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                    <div>
                      <dt className="text-ink-muted text-xs mb-0.5">开始时间</dt>
                      <dd className="text-ink-primary font-medium">
                        {formData.startTime ? new Date(formData.startTime).toLocaleString('zh-CN') : '-'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted text-xs mb-0.5">结束时间</dt>
                      <dd className="text-ink-primary font-medium">
                        {formData.endTime ? new Date(formData.endTime).toLocaleString('zh-CN') : '-'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted text-xs mb-0.5">活动地点</dt>
                      <dd className="text-ink-primary font-medium">{formData.location || '-'}</dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted text-xs mb-0.5">名额/费用</dt>
                      <dd className="text-ink-primary font-medium">
                        {formData.capacity}人 / {formData.fee > 0 ? `¥${formData.fee}` : '免费'}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
          <button
            className={cn('btn-outline', currentStep === 1 && 'invisible')}
            onClick={handlePrev}
            disabled={currentStep === 1}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            上一步
          </button>

          {currentStep < 4 ? (
            <button className="btn-primary" onClick={handleNext}>
              下一步
              <ArrowRight className="w-4 h-4 ml-2" />
            </button>
          ) : (
            <button className="btn-primary" onClick={handlePublish}>
              <Send className="w-4 h-4 mr-2" />
              {editId ? '保存修改' : '发布活动'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
