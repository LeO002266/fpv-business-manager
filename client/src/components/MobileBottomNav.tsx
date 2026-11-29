import React from 'react';
import { LayoutDashboard, Menu, Plus, Receipt, Film } from 'lucide-react';

interface MobileBottomNavProps {
  currentTab: string;
  onNavigate: (tab: string) => void;
  onQuickAdd: () => void;
  onOpenMenu: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentTab,
  onNavigate,
  onQuickAdd,
  onOpenMenu,
}) => {
  const items = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'projects', label: 'Shoots', icon: Film },
    { id: 'invoices', label: 'Invoices', icon: Receipt },
  ];

  return (
    <nav aria-label="Mobile navigation" className="mobile-bottom-nav lg:hidden">
      {items.slice(0, 2).map((item) => {
        const Icon = item.icon;
        const active = currentTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => onNavigate(item.id)}
            className={`mobile-nav-item focus-visible:ring-2 focus-visible:ring-indigo-500 ${active ? 'mobile-nav-item-active' : ''}`}
          >
            <Icon className="h-5 w-5" />
            <span>{item.label}</span>
          </button>
        );
      })}

      <button type="button" onClick={onQuickAdd} aria-label="Create a record" className="mobile-nav-create focus-visible:ring-2 focus-visible:ring-indigo-500">
        <span><Plus className="h-6 w-6" /></span>
        <span className="mobile-nav-item-label">Add</span>
      </button>

      {items.slice(2).map((item) => {
        const Icon = item.icon;
        const active = currentTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => onNavigate(item.id)}
            className={`mobile-nav-item focus-visible:ring-2 focus-visible:ring-indigo-500 ${active ? 'mobile-nav-item-active' : ''}`}
          >
            <Icon className="h-5 w-5" />
            <span>{item.label}</span>
          </button>
        );
      })}

      <button type="button" onClick={onOpenMenu} className="mobile-nav-item focus-visible:ring-2 focus-visible:ring-indigo-500" aria-label="Open all sections">
        <Menu className="h-5 w-5" />
        <span>More</span>
      </button>
    </nav>
  );
};
