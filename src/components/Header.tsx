import React from 'react';
import { ChevronDown, MapPin, Moon, Sun, User } from 'lucide-react';
import { ActiveTab, SavedAddress, UserProfile } from '../types';
import { BRAND_ASSETS } from '../data/menuData';
import { ImageWithFallback } from './ImageWithFallback';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  selectedAddress: SavedAddress;
  onOpenAddressModal: () => void;
  onOpenAuthModal: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  cartCount: number;
  user: UserProfile;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  selectedAddress,
  onOpenAddressModal,
  onOpenAuthModal,
  isDark,
  onToggleTheme,
  cartCount,
  user,
}) => {
  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'menu', label: 'Menu' },
    { id: 'deals', label: 'Deals' },
    { id: 'track', label: 'Track Order' },
    { id: 'cart', label: cartCount > 0 ? `Cart (${cartCount})` : 'Cart' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#f9f9ff]/90 dark:bg-[#0B0F19]/90 backdrop-blur-xl border-b border-black/5 dark:border-[#1E293B] shadow-[0_1px_8px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)] pt-safe transition-colors">
      <div className="max-w-6xl mx-auto h-16 px-4 md:px-6 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Wordmark & Logo */}
        <button
          type="button"
          onClick={() => onSelectTab('menu')}
          className="flex items-center gap-2 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006491] rounded-lg py-1"
          aria-label="Domino's Home"
        >
          <div className="h-8 w-8 rounded-lg overflow-hidden shrink-0">
            <ImageWithFallback
              src={isDark ? BRAND_ASSETS.logoDark : BRAND_ASSETS.logoLight}
              alt="Domino's"
              className="h-8 w-auto object-contain"
            />
          </div>
          <span className="hidden sm:inline font-extrabold text-lg tracking-tight text-[#004b6e] dark:text-[#f8fafc] whitespace-nowrap">
            Domino&apos;s
          </span>
        </button>

        {/* Desktop Nav Links */}
        <nav
          aria-label="Main navigation"
          className="hidden md:flex items-center gap-6"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`text-sm font-semibold whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors ${
                  isActive
                    ? 'text-[#006491] dark:text-[#8cceff] border-[#006491] dark:border-[#8cceff]'
                    : 'text-[#40484e] dark:text-[#94a3b8] border-transparent hover:text-[#141b2b] dark:hover:text-[#f8fafc]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Delivery Location Selector */}
        <button
          type="button"
          onClick={onOpenAddressModal}
          aria-label="Change delivery location"
          className="flex-1 md:flex-initial max-w-[230px] min-h-[44px] px-3 py-1 rounded-full bg-[#f1f3ff] dark:bg-[#171B26] hover:bg-[#e9edff] dark:hover:bg-[#1E2433] border border-transparent dark:border-[#2A3347] flex items-center gap-1.5 text-left transition-colors"
        >
          <MapPin className="w-4 h-4 text-[#bb0027] dark:text-[#E31837] shrink-0" />
          <div className="truncate flex-1">
            <p className="text-[10px] font-bold text-[#bb0027] dark:text-[#FF5A6B] uppercase leading-none tracking-wide">
              Deliver to
            </p>
            <p className="text-xs text-[#141b2b] dark:text-[#F8FAFC] truncate font-semibold leading-tight mt-0.5">
              {selectedAddress.label}, {selectedAddress.street}, {selectedAddress.apt}
            </p>
          </div>
          <ChevronDown className="w-4 h-4 text-[#40484e] dark:text-[#94a3b8] shrink-0" />
        </button>

        {/* Right Utility Actions: Theme Toggle + Profile */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-10 h-10 rounded-full bg-[#f1f3ff] dark:bg-[#171B26] hover:bg-[#e1e8fd] dark:hover:bg-[#1E2433] border border-transparent dark:border-[#2A3347] flex items-center justify-center text-[#141b2b] dark:text-[#f8fafc] transition-colors"
            title={isDark ? 'Light mode' : 'Dark mode'}
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-300" />
            ) : (
              <Moon className="w-4 h-4 text-[#004b6e]" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenAuthModal}
            aria-label={user.signedIn ? 'Open User Profile' : 'Sign In'}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006491]"
          >
            {user.signedIn ? (
              <div className="w-8 h-8 rounded-full overflow-hidden ring-2 ring-[#c9e6ff] dark:ring-[#8cceff]/40">
                <ImageWithFallback
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-8 h-8 rounded-full bg-[#e1e8fd] dark:bg-[#1E2433] text-[#004b6e] dark:text-[#8cceff] flex items-center justify-center ring-2 ring-[#c9e6ff] dark:ring-[#2A3347]">
                <User className="w-4 h-4" />
              </div>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
