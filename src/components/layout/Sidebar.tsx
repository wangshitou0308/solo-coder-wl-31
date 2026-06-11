import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ScanLine,
  History,
  AlertTriangle,
  ClipboardList,
  Receipt,
  RotateCcw,
  BarChart3,
  Users,
  Coins,
  BookOpen,
  CalendarDays,
  CalendarPlus,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  BookMarked,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SubMenu {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface MenuItem {
  label: string;
  path?: string;
  icon: React.ComponentType<{ className?: string }>;
  children?: SubMenu[];
}

const menuItems: MenuItem[] = [
  {
    label: '数据看板',
    path: '/',
    icon: LayoutDashboard,
  },
  {
    label: '库存管理',
    icon: Package,
    children: [
      { label: '图书列表', path: '/inventory', icon: BookMarked },
      { label: '扫码入库', path: '/inventory/scan', icon: ScanLine },
      { label: '库存变动', path: '/inventory/movements', icon: History },
      { label: '库存预警', path: '/inventory/alerts', icon: AlertTriangle },
      { label: '盘点管理', path: '/inventory/stocktake', icon: ClipboardList },
    ],
  },
  {
    label: '销售收银',
    icon: Receipt,
    children: [
      { label: '收银台', path: '/pos', icon: Receipt },
      { label: '退货退款', path: '/pos/returns', icon: RotateCcw },
      { label: '销售报表', path: '/pos/reports', icon: BarChart3 },
    ],
  },
  {
    label: '会员管理',
    icon: Users,
    children: [
      { label: '会员列表', path: '/members', icon: Users },
      { label: '积分管理', path: '/members/points', icon: Coins },
      { label: '图书借阅', path: '/members/borrow', icon: BookOpen },
    ],
  },
  {
    label: '读书会',
    icon: CalendarDays,
    children: [
      { label: '活动列表', path: '/events', icon: CalendarDays },
      { label: '活动日历', path: '/events/calendar', icon: CalendarDays },
      { label: '发起活动', path: '/events/create', icon: CalendarPlus },
      { label: '签到管理', path: '/events/checkin', icon: CheckCheck },
    ],
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation();
  const [openMenus, setOpenMenus] = useState<string[]>(['库存管理', '销售收银', '会员管理', '读书会']);

  const toggleMenu = (label: string) => {
    setOpenMenus((prev) =>
      prev.includes(label) ? prev.filter((m) => m !== label) : [...prev, label]
    );
  };

  const isParentActive = (item: MenuItem) => {
    if (!item.children) return false;
    return item.children.some((child) => location.pathname.startsWith(child.path));
  };

  return (
    <aside
      className={cn(
        'h-screen bg-surface border-r border-border flex flex-col transition-all duration-300 ease-in-out',
        collapsed ? 'w-16' : 'w-60'
      )}
    >
      <div className="h-16 flex items-center justify-center border-b border-border px-4 shrink-0">
        {collapsed ? (
          <BookOpen className="w-7 h-7 text-primary" />
        ) : (
          <div className="flex items-center gap-2">
            <BookOpen className="w-7 h-7 text-primary shrink-0" />
            <span className="font-serif text-lg font-semibold text-ink-primary whitespace-nowrap">
              书香阁
            </span>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isOpen = openMenus.includes(item.label);
          const active = item.path
            ? location.pathname === item.path
            : isParentActive(item);

          return (
            <div key={item.label} className="mb-1">
              {item.path ? (
                <NavLink
                  to={item.path}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                    collapsed ? 'justify-center' : '',
                    active
                      ? 'bg-primary/10 text-primary'
                      : 'text-ink-secondary hover:bg-bg-warm hover:text-ink-primary'
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
                </NavLink>
              ) : (
                <button
                  onClick={() => !collapsed && toggleMenu(item.label)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                    collapsed ? 'justify-center' : 'justify-between',
                    active
                      ? 'bg-primary/10 text-primary'
                      : 'text-ink-secondary hover:bg-bg-warm hover:text-ink-primary'
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 shrink-0" />
                    {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
                  </div>
                  {!collapsed && item.children && (
                    <span className={cn(
                      'transition-transform duration-200 shrink-0',
                      isOpen ? 'rotate-180' : ''
                    )}>
                      <ChevronDown className="w-4 h-4" />
                    </span>
                  )}
                </button>
              )}

              {item.children && !collapsed && isOpen && (
                <div className="mt-1 ml-4 space-y-0.5 border-l-2 border-border pl-3">
                  {item.children.map((child) => {
                    const ChildIcon = child.icon;
                    const childActive = location.pathname.startsWith(child.path);

                    return (
                      <NavLink
                        key={child.path}
                        to={child.path}
                        className={cn(
                          'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all duration-200',
                          childActive
                            ? 'bg-primary/10 text-primary font-medium'
                            : 'text-ink-muted hover:bg-bg-warm hover:text-ink-secondary'
                        )}
                      >
                        <ChildIcon className="w-4 h-4 shrink-0" />
                        <span className="whitespace-nowrap">{child.label}</span>
                        {childActive && (
                          <ChevronRight className="w-3.5 h-3.5 ml-auto text-primary" />
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <button
        onClick={onToggle}
        className="h-12 border-t border-border flex items-center justify-center text-ink-muted hover:text-primary hover:bg-bg-warm transition-all duration-200 shrink-0"
        title={collapsed ? '展开侧边栏' : '折叠侧边栏'}
      >
        <ChevronRight
          className={cn(
            'w-5 h-5 transition-transform duration-300',
            collapsed ? '' : 'rotate-180'
          )}
        />
      </button>
    </aside>
  );
}
