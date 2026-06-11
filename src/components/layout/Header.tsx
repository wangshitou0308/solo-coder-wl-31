import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  PanelLeft,
  Search,
  Bell,
  ChevronRight,
  User,
  Settings,
  LogOut,
  HelpCircle,
  UserCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useStore } from '@/store';

interface HeaderProps {
  onToggleSidebar: () => void;
  sidebarCollapsed: boolean;
}

const breadcrumbMap: Record<string, { label: string; path?: string }[]> = {
  '/': [{ label: '数据看板' }],
  '/inventory': [{ label: '库存管理' }, { label: '图书列表' }],
  '/inventory/scan': [{ label: '库存管理' }, { label: '扫码入库' }],
  '/inventory/movements': [{ label: '库存管理' }, { label: '库存变动' }],
  '/inventory/alerts': [{ label: '库存管理' }, { label: '库存预警' }],
  '/inventory/stocktake': [{ label: '库存管理' }, { label: '盘点管理' }],
  '/pos': [{ label: '销售收银' }, { label: '收银台' }],
  '/pos/returns': [{ label: '销售收银' }, { label: '退货退款' }],
  '/pos/reports': [{ label: '销售收银' }, { label: '销售报表' }],
  '/members': [{ label: '会员管理' }, { label: '会员列表' }],
  '/members/points': [{ label: '会员管理' }, { label: '积分管理' }],
  '/members/borrow': [{ label: '会员管理' }, { label: '图书借阅' }],
  '/events': [{ label: '读书会' }, { label: '活动列表' }],
  '/events/calendar': [{ label: '读书会' }, { label: '活动日历' }],
  '/events/create': [{ label: '读书会' }, { label: '发起活动' }],
  '/events/checkin': [{ label: '读书会' }, { label: '签到管理' }],
};

export default function Header({ onToggleSidebar, sidebarCollapsed }: HeaderProps) {
  const location = useLocation();
  const [searchFocused, setSearchFocused] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const { admin, logout } = useStore();

  const breadcrumbs = breadcrumbMap[location.pathname] || [{ label: '未知页面' }];

  const notifications = [
    { id: '1', type: 'warning', title: '库存预警', message: '《人类简史》库存不足，请及时补货', time: '10分钟前' },
    { id: '2', type: 'info', title: '新会员注册', message: '苏清欢 加入了会员', time: '1小时前' },
    { id: '3', type: 'success', title: '活动提醒', message: '《百年孤独》读书分享会 今晚19:00开始', time: '3小时前' },
  ];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="h-16 bg-surface border-b border-border flex items-center justify-between px-4 shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="w-9 h-9 flex items-center justify-center rounded-lg text-ink-secondary hover:bg-bg-warm hover:text-primary transition-all duration-200"
          title={sidebarCollapsed ? '展开侧边栏' : '折叠侧边栏'}
        >
          <PanelLeft className={cn(
            'w-5 h-5 transition-transform duration-300',
            sidebarCollapsed ? '' : '-rotate-180'
          )} />
        </button>

        <nav className="hidden md:flex items-center text-sm">
          <Link to="/" className="text-ink-muted hover:text-primary transition-colors">
            首页
          </Link>
          {breadcrumbs.map((crumb, index) => (
            <div key={index} className="flex items-center">
              <ChevronRight className="w-4 h-4 text-ink-muted mx-1.5" />
              {crumb.path && index < breadcrumbs.length - 1 ? (
                <Link to={crumb.path} className="text-ink-muted hover:text-primary transition-colors">
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-ink-primary font-medium">{crumb.label}</span>
              )}
            </div>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-2">
        <div className={cn(
          'relative transition-all duration-200',
          searchFocused ? 'w-72' : 'w-48'
        )}>
          <Search className={cn(
            'absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors',
            searchFocused ? 'text-primary' : 'text-ink-muted'
          )} />
          <input
            type="text"
            placeholder="搜索图书、会员、订单..."
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className={cn(
              'w-full h-9 pl-9 pr-4 rounded-lg border text-sm transition-all duration-200',
              searchFocused
                ? 'border-primary bg-surface ring-2 ring-primary/20'
                : 'border-border bg-bg-warm/30 hover:bg-bg-warm/50'
            )}
          />
        </div>

        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative w-9 h-9 flex items-center justify-center rounded-lg text-ink-secondary hover:bg-bg-warm hover:text-primary transition-all duration-200"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-surface rounded-xl shadow-paper-lg border border-border overflow-hidden z-50 animate-fade-in">
              <div className="px-4 py-3 border-b border-border bg-bg-warm/30">
                <h3 className="font-serif font-semibold text-ink-primary">通知中心</h3>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className="px-4 py-3 border-b border-border/50 hover:bg-bg-warm/30 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        'w-2 h-2 rounded-full mt-1.5 shrink-0',
                        notif.type === 'warning' && 'bg-warning',
                        notif.type === 'info' && 'bg-secondary',
                        notif.type === 'success' && 'bg-success'
                      )} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-ink-primary">{notif.title}</p>
                        <p className="text-sm text-ink-secondary mt-0.5 line-clamp-2">{notif.message}</p>
                        <p className="text-xs text-ink-muted mt-1">{notif.time}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-4 py-2 border-t border-border bg-bg-warm/20">
                <button className="w-full text-sm text-primary hover:text-primary-dark font-medium py-1.5">
                  查看全部通知
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-bg-warm transition-all duration-200"
          >
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              {admin?.avatar ? (
                <img src={admin.avatar} alt={admin.name} className="w-full h-full rounded-full object-cover" />
              ) : (
                <UserCircle className="w-6 h-6 text-primary" />
              )}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-medium text-ink-primary leading-tight">
                {admin?.name || '管理员'}
              </p>
              <p className="text-xs text-ink-muted leading-tight">
                {admin?.role || '书店管理员'}
              </p>
            </div>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-surface rounded-xl shadow-paper-lg border border-border overflow-hidden z-50 animate-fade-in">
              <div className="px-4 py-3 border-b border-border bg-bg-warm/30">
                <p className="font-serif font-semibold text-ink-primary">{admin?.name || '管理员'}</p>
                <p className="text-sm text-ink-muted">{admin?.username || 'admin'}</p>
              </div>
              <div className="py-1">
                <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-ink-secondary hover:bg-bg-warm hover:text-ink-primary transition-colors">
                  <User className="w-4 h-4" />
                  个人中心
                </button>
                <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-ink-secondary hover:bg-bg-warm hover:text-ink-primary transition-colors">
                  <Settings className="w-4 h-4" />
                  系统设置
                </button>
                <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-ink-secondary hover:bg-bg-warm hover:text-ink-primary transition-colors">
                  <HelpCircle className="w-4 h-4" />
                  帮助中心
                </button>
              </div>
              <div className="border-t border-border py-1">
                <button
                  onClick={logout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-danger hover:bg-danger/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  退出登录
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
