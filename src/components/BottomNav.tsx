import React from 'react';
import { Bike, Pizza, ShoppingBag, Tag } from 'lucide-react';
import { ActiveTab } from '../types';

interface BottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  cartCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  cartCount,
}) => {
  const tabs: {
    id: ActiveTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'menu', label: 'Menu', icon: Pizza },
    { id: 'deals', label: 'Deals', icon: Tag },
    { id: 'track', label: 'Track', icon: Bike },
    { id: 'cart', label: 'Cart', icon: ShoppingBag, badge: cartCount },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 pb-safe bg-[#f9f9ff]/95 dark:bg-[#0B0F19]/95 backdrop-blur-xl border-t border-black/5 dark:border-[#1E293B] shadow-[0_-4px_20px_rgba(0,0,0,0.06)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.5)]"
    >
      <div className="grid grid-cols-4 h-16 px-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center min-h-[44px] py-1 transition-colors gap-0.5 ${
                isActive
                  ? 'text-[#006491] dark:text-[#8CCEFF] font-bold'
                  : 'text-[#40484e] dark:text-[#94a3b8] hover:text-[#141b2b] dark:hover:text-[#F8FAFC]'
              }`}
            >
              <div className="relative">
                <Icon className="w-[22px] h-[22px]" />
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 bg-[#bb0027] dark:bg-[#E31837] text-white rounded-full min-w-[16px] h-4 px-1 flex items-center justify-center text-[10px] font-bold tabular-nums shadow-sm">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] leading-none tracking-tight mt-0.5">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
