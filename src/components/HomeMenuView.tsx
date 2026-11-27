import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bike,
  Clock,
  Flame,
  Mic,
  Minus,
  Pizza,
  Plus,
  Search,
  SlidersHorizontal,
  Store,
  Timer,
  X,
} from 'lucide-react';
import {
  CartItem,
  MenuCategory,
  MenuItem,
  OrderMode,
  QuickFilter,
  SavedAddress,
} from '../types';
import { BRAND_ASSETS, formatINR } from '../data/menuData';
import { DietBadge } from './DietBadge';
import { ImageWithFallback } from './ImageWithFallback';

interface HomeMenuViewProps {
  menuItems: MenuItem[];
  storeOpen: boolean;
  kitchenLoad: 'normal' | 'busy';
  thirtyMinGuarantee: boolean;
  orderMode: OrderMode;
  onChangeOrderMode: (mode: OrderMode) => void;
  selectedAddress: SavedAddress;
  cartItems: CartItem[];
  onQuickAdd: (item: MenuItem) => void;
  onUpdateQuantity: (cartItemId: string, delta: number) => void;
  onOpenCustomizer: (item: MenuItem) => void;
  onViewCart: () => void;
  onApplyPromoAndOrder: (code: string) => void;
}

const CATEGORIES: { id: MenuCategory; label: string }[] = [
  { id: 'veg-pizzas', label: 'Veg Pizzas' },
  { id: 'nonveg-pizzas', label: 'Non-Veg Pizzas' },
  { id: 'sides', label: 'Sides & Garlic Breads' },
  { id: 'beverages', label: 'Beverages' },
  { id: 'desserts', label: 'Desserts' },
];

const QUICK_FILTERS: { id: QuickFilter; label: string; diet?: 'veg' | 'non-veg' }[] = [
  { id: 'all', label: 'All' },
  { id: 'veg', label: 'Veg Only', diet: 'veg' },
  { id: 'non-veg', label: 'Non-Veg', diet: 'non-veg' },
  { id: 'bestseller', label: 'Bestsellers' },
  { id: 'new', label: 'New Launches' },
  { id: 'under300', label: 'Under ₹300' },
];

export const HomeMenuView: React.FC<HomeMenuViewProps> = ({
  menuItems,
  storeOpen,
  kitchenLoad,
  thirtyMinGuarantee,
  orderMode,
  onChangeOrderMode,
  selectedAddress,
  cartItems,
  onQuickAdd,
  onUpdateQuantity,
  onOpenCustomizer,
  onViewCart,
  onApplyPromoAndOrder,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<QuickFilter>('all');
  const [activeCategory, setActiveCategory] = useState<MenuCategory | 'all'>('all');
  const [voiceActive, setVoiceActive] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [showSortBar, setShowSortBar] = useState(false);

  const menuSectionRef = useRef<HTMLDivElement>(null);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = menuItems.filter((item) => {
      if (q) {
        const matchesSearch =
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          (item.tag && item.tag.toLowerCase().includes(q));
        if (!matchesSearch) return false;
      }

      if (activeCategory !== 'all' && item.category !== activeCategory) {
        return false;
      }

      if (activeFilter === 'veg') return item.diet === 'veg';
      if (activeFilter === 'non-veg') return item.diet === 'non-veg';
      if (activeFilter === 'bestseller') return Boolean(item.bestseller);
      if (activeFilter === 'new') return Boolean(item.isNew);
      if (activeFilter === 'under300') return item.price < 300;

      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [menuItems, searchQuery, activeCategory, activeFilter, sortBy]);

  const totalCartQty = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartSubtotal = cartItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  const handleVoiceDemo = () => {
    setVoiceActive(true);
    setSearchQuery('Paneer');
    setTimeout(() => setVoiceActive(false), 1100);
  };

  const handleCategoryClick = (cat: MenuCategory) => {
    setActiveCategory((prev) => (prev === cat ? 'all' : cat));
    menuSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="flex flex-col w-full pb-28 md:pb-16">
      {/* Top Context: Delivery/Takeaway + ETA + Search */}
      <section className="px-4 md:px-6 pt-3 flex flex-col gap-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Delivery / Takeaway Segmented Switcher */}
          <div className="md:col-span-5 relative bg-[#f1f3ff] dark:bg-[#171B26] border border-transparent dark:border-[#2A3347] p-1 rounded-full flex items-center shadow-inner">
            <div
              className="absolute left-1 top-1 bottom-1 w-[calc(50%-4px)] bg-[#006491] dark:bg-[#0078AE] rounded-full transition-transform duration-200 ease-out shadow-sm"
              style={{
                transform: orderMode === 'takeaway' ? 'translateX(100%)' : 'translateX(0)',
              }}
            />
            <button
              type="button"
              onClick={() => onChangeOrderMode('delivery')}
              className={`relative flex-1 min-h-[40px] text-center text-sm font-bold transition-colors z-10 flex items-center justify-center gap-1.5 whitespace-nowrap ${
                orderMode === 'delivery'
                  ? 'text-white'
                  : 'text-[#40484e] dark:text-[#94a3b8]'
              }`}
            >
              <Bike className="w-4 h-4" />
              <span>Delivery</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeOrderMode('takeaway')}
              className={`relative flex-1 min-h-[40px] text-center text-sm font-bold transition-colors z-10 flex items-center justify-center gap-1.5 whitespace-nowrap ${
                orderMode === 'takeaway'
                  ? 'text-white'
                  : 'text-[#40484e] dark:text-[#94a3b8]'
              }`}
            >
              <Store className="w-4 h-4" />
              <span>Takeaway</span>
            </button>
          </div>

          {/* Search Input Bar */}
          <div className="md:col-span-7 relative flex items-center">
            <Search className="w-4 h-4 absolute left-3.5 text-[#70787f] dark:text-[#64748B] pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pizzas, garlic bread, drinks..."
              className="w-full bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#2A3347] text-[#141b2b] dark:text-[#F8FAFC] placeholder:text-[#70787f] dark:placeholder:text-[#64748B] text-sm pl-10 pr-24 py-2.5 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-[#006491] dark:focus:ring-[#0078AE]"
            />
            <div className="absolute right-2 flex items-center gap-1">
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="w-8 h-8 rounded-full hover:bg-[#f1f3ff] dark:hover:bg-[#1E2433] flex items-center justify-center text-[#70787f] dark:text-[#94a3b8]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={handleVoiceDemo}
                aria-label="Voice Search"
                className={`w-8 h-8 rounded-full hover:bg-[#f1f3ff] dark:hover:bg-[#1E2433] flex items-center justify-center transition-colors ${
                  voiceActive
                    ? 'bg-[#c9e6ff] text-[#004b6e] dark:bg-[#0078ae]/30 dark:text-[#8cceff]'
                    : 'text-[#006491] dark:text-[#8CCEFF]'
                }`}
              >
                <Mic className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setShowSortBar((v) => !v)}
                aria-label="Sort and filter options"
                className={`w-8 h-8 rounded-full hover:bg-[#f1f3ff] dark:hover:bg-[#1E2433] flex items-center justify-center ${
                  showSortBar
                    ? 'text-[#006491] dark:text-[#8CCEFF]'
                    : 'text-[#40484e] dark:text-[#94a3b8]'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Location & ETA Strip */}
        <div className="flex items-center justify-between px-1">
          <span className="text-xs text-[#40484e] dark:text-[#94a3b8] font-medium">
            {orderMode === 'delivery' ? 'Delivering to ' : 'Pickup from '}
            <strong className="text-[#141b2b] dark:text-[#F8FAFC] font-semibold">
              {orderMode === 'delivery'
                ? `${selectedAddress.label} (${selectedAddress.street})`
                : 'Indiranagar Kitchen · 1.2 km away'}
            </strong>
          </span>
          <div className="flex items-center gap-1 bg-[#e1e8fd] dark:bg-[#171B26] border border-transparent dark:border-[#2A3347] px-2.5 py-1 rounded-full text-[#004b6e] dark:text-[#8CCEFF] font-semibold text-xs tabular-nums shrink-0">
            <Clock className="w-3.5 h-3.5" />
            <span>
              {!storeOpen
                ? 'Store Paused'
                : orderMode === 'delivery'
                  ? kitchenLoad === 'busy'
                    ? '35-45 mins'
                    : selectedAddress.etaMins
                  : '12-15 mins'}
            </span>
          </div>
        </div>

        {/* Optional Sort Bar */}
        {showSortBar && (
          <div className="flex items-center gap-2 flex-wrap bg-[#f1f3ff] dark:bg-[#171B26] border border-black/5 dark:border-[#2A3347] rounded-xl px-3 py-2">
            <span className="text-xs font-bold text-[#40484e] dark:text-[#94a3b8]">
              Sort by:
            </span>
            {[
              { id: 'featured', label: 'Featured' },
              { id: 'price-asc', label: 'Price: Low to High' },
              { id: 'price-desc', label: 'Price: High to Low' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSortBy(opt.id as typeof sortBy)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  sortBy === opt.id
                    ? 'bg-[#006491] dark:bg-[#0078AE] text-white'
                    : 'bg-white dark:bg-[#1E2433] text-[#141b2b] dark:text-[#CBD5E1]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Promotional Banner Carousel */}
      <section className="mt-4 px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Promo Card 1: BOGO */}
          <div className="bg-gradient-to-br from-[#006491] via-[#004b6e] to-[#0A1A2F] text-white rounded-2xl p-4 shadow-md border border-[#0078AE]/30 flex justify-between items-center relative overflow-hidden">
            <div className="flex flex-col gap-1 z-10 pr-3">
              <span className="text-[11px] uppercase tracking-wider font-extrabold text-[#ffdad8]">
                BOGO Deal
              </span>
              <h2 className="text-lg font-extrabold leading-tight">
                BUY 1 GET 1 FREE
              </h2>
              <p className="text-xs text-[#c9e6ff]/95 leading-relaxed">
                On all medium &amp; large pizzas with code{' '}
                <strong className="tracking-wider text-white underline decoration-[#e51a38]">
                  BOGOPIZZA
                </strong>
              </p>
              <button
                type="button"
                onClick={() => onApplyPromoAndOrder('BOGOPIZZA')}
                className="mt-2 bg-white text-[#004b6e] hover:bg-slate-100 text-xs font-bold px-3.5 py-2 rounded-full w-max shadow-sm active:scale-95 transition-transform flex items-center gap-1"
              >
                <span>Order Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-xl overflow-hidden shadow-lg rotate-2">
              <ImageWithFallback
                src={BRAND_ASSETS.promoBogoPizza}
                alt="Hot artisan pepperoni pizza with melted cheese"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Promo Card 2: 30-Min Guarantee */}
          {thirtyMinGuarantee && (
            <div className="bg-gradient-to-br from-[#bb0027] via-[#92001d] to-[#3b000b] text-white rounded-2xl p-4 shadow-md border border-[#E31837]/30 flex justify-between items-center relative overflow-hidden">
              <div className="flex flex-col gap-1 z-10 pr-3">
                <div className="flex items-center gap-1.5 text-[#ffdad8]">
                  <Timer className="w-4 h-4" />
                  <span className="text-[11px] uppercase tracking-wider font-bold">
                    Pizzavibe Promise
                  </span>
                </div>
                <h2 className="text-lg font-extrabold leading-tight">
                  30-Min Delivery Guarantee
                </h2>
                <p className="text-xs text-[#ffdad8]/90 leading-relaxed">
                  Hot &amp; fresh out of oven or it&apos;s free. Straight to your doorstep.
                </p>
                <div className="mt-2 flex items-center gap-1.5 bg-black/25 px-3 py-1.5 rounded-full w-max text-xs font-semibold text-[#ffdad8]">
                  <Flame className="w-3.5 h-3.5" />
                  <span>Free or on us</span>
                </div>
              </div>
              <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-xl overflow-hidden shadow-lg -rotate-2">
                <ImageWithFallback
                  src={BRAND_ASSETS.promoDeliveryBox}
                  alt="Steaming hot pizza box opening"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Quick Filter Controls */}
      <section className="mt-4 px-4 md:px-6">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {QUICK_FILTERS.map((filter) => {
            const isActive = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => setActiveFilter(filter.id)}
                className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-2 transition-all whitespace-nowrap border ${
                  isActive
                    ? 'bg-[#006491] dark:bg-[#0078AE] text-white border-[#006491] dark:border-[#0078AE] shadow-sm'
                    : 'bg-[#e9edff] dark:bg-[#171B26] text-[#141b2b] dark:text-[#CBD5E1] border-transparent dark:border-[#2A3347] hover:bg-[#e1e8fd] dark:hover:bg-[#1E2433]'
                }`}
              >
                {filter.diet && <DietBadge diet={filter.diet} size="sm" />}
                <span>{filter.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Sticky Category Navigation Tabs */}
      <section
        ref={menuSectionRef}
        className="sticky top-16 z-30 bg-[#f9f9ff]/95 dark:bg-[#0F131D]/95 backdrop-blur-md pt-2 pb-1 mt-2 border-b border-black/5 dark:border-[#1E293B]"
      >
        <div className="px-4 md:px-6 flex gap-5 overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`pb-2 text-sm whitespace-nowrap shrink-0 border-b-2 transition-colors ${
              activeCategory === 'all'
                ? 'border-[#004b6e] dark:border-[#8CCEFF] text-[#004b6e] dark:text-[#8CCEFF] font-bold'
                : 'border-transparent text-[#40484e] dark:text-[#94a3b8] font-semibold hover:text-[#141b2b] dark:hover:text-[#F8FAFC]'
            }`}
          >
            Full Menu
          </button>
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryClick(cat.id)}
                className={`pb-2 text-sm whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  isActive
                    ? 'border-[#004b6e] dark:border-[#8CCEFF] text-[#004b6e] dark:text-[#8CCEFF] font-bold'
                    : 'border-transparent text-[#40484e] dark:text-[#94a3b8] font-semibold hover:text-[#141b2b] dark:hover:text-[#F8FAFC]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Menu Cards Grid */}
      <section className="px-4 md:px-6 mt-4">
        {filteredItems.length === 0 ? (
          <div className="bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#2A3347] rounded-2xl p-8 text-center">
            <Pizza className="w-10 h-10 mx-auto text-[#70787f] dark:text-[#64748B] mb-2" />
            <h3 className="text-base font-bold text-[#141b2b] dark:text-[#F8FAFC]">
              No matching menu items
            </h3>
            <p className="text-xs text-[#40484e] dark:text-[#94a3b8] mt-1 mb-4">
              Try clearing your search or switching dietary filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveFilter('all');
                setActiveCategory('all');
              }}
              className="px-4 py-2 rounded-full bg-[#006491] dark:bg-[#0078AE] text-white text-xs font-bold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredItems.map((item) => {
              const matchingCartItems = cartItems.filter(
                (ci) => ci.menuItemId === item.id
              );
              const qtyInCart = matchingCartItems.reduce(
                (sum, ci) => sum + ci.quantity,
                0
              );
              const latestCartItem =
                matchingCartItems[matchingCartItems.length - 1];

              return (
                <article
                  key={item.id}
                  className="bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#2A3347] rounded-2xl p-3 shadow-sm hover:shadow-md transition-shadow flex gap-3 items-stretch"
                >
                  {/* Thumbnail + Diet indicator */}
                  <div
                    onClick={() =>
                      item.customizable ? onOpenCustomizer(item) : onQuickAdd(item)
                    }
                    className="relative w-28 h-28 sm:w-30 sm:h-30 shrink-0 rounded-xl overflow-hidden bg-[#e9edff] dark:bg-[#0B0F19] cursor-pointer"
                  >
                    <ImageWithFallback
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                    />
                    <div className="absolute top-1.5 left-1.5">
                      <DietBadge diet={item.diet} size="sm" />
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#bb0027] dark:text-[#ffb3b1]">
                        {item.tag && <span>{item.tag}</span>}
                        {item.tag && <span aria-hidden="true">·</span>}
                        <span className="text-[#006c47] dark:text-emerald-400 tabular-nums">
                          ★ {item.rating.toFixed(1)}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#141b2b] dark:text-[#F8FAFC] mt-0.5 leading-snug truncate">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#40484e] dark:text-[#94a3b8] line-clamp-2 mt-0.5 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-end justify-between mt-2 pt-1 gap-2">
                      <span className="text-lg font-extrabold text-[#141b2b] dark:text-[#F8FAFC] tabular-nums">
                        {formatINR(item.price)}
                      </span>

                      <div className="flex flex-col items-end gap-1">
                        {item.available === false ? (
                          <span className="px-3 py-1.5 rounded-full bg-[#ffdad6] dark:bg-[#3b1219] text-[#93000a] dark:text-[#ffb3b1] text-xs font-bold">
                            Sold Out
                          </span>
                        ) : qtyInCart > 0 && latestCartItem ? (
                          <div className="flex items-center bg-[#006c47] dark:bg-[#10B981] text-white dark:text-slate-950 rounded-full p-0.5 shadow-sm">
                            <button
                              type="button"
                              aria-label={`Decrease ${item.name} quantity`}
                              onClick={() =>
                                onUpdateQuantity(latestCartItem.cartItemId, -1)
                              }
                              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-black/10 transition-colors"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-6 text-center text-xs font-extrabold tabular-nums">
                              {qtyInCart}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase ${item.name} quantity`}
                              onClick={() =>
                                item.customizable
                                  ? onOpenCustomizer(item)
                                  : onUpdateQuantity(latestCartItem.cartItemId, 1)
                              }
                              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-black/10 transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              item.customizable
                                ? onOpenCustomizer(item)
                                : onQuickAdd(item)
                            }
                            className="min-h-[38px] px-4 py-1.5 rounded-full bg-[#006c47] hover:bg-[#005135] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-slate-950 font-bold text-xs shadow-sm active:scale-95 transition-all flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add</span>
                          </button>
                        )}

                        {item.customizable && item.available !== false && (
                          <button
                            type="button"
                            onClick={() => onOpenCustomizer(item)}
                            className="text-[11px] text-[#004b6e] dark:text-[#8CCEFF] font-semibold hover:underline"
                          >
                            Customize
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Sticky Floating Cart Summary Bar */}
      {totalCartQty > 0 && (
        <aside className="fixed bottom-20 md:bottom-5 left-4 right-4 md:left-auto md:right-6 md:w-[380px] z-40 bg-[#293040] dark:bg-[#1E2433] border border-transparent dark:border-[#334155] text-[#edf0ff] dark:text-[#F8FAFC] rounded-2xl p-3 px-4 shadow-[0_8px_30px_rgba(0,0,0,0.28)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#006491] dark:bg-[#0078AE] text-white flex items-center justify-center shrink-0">
              <Pizza className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold leading-tight tabular-nums">
                {totalCartQty} {totalCartQty === 1 ? 'Item' : 'Items'} in Cart
              </p>
              <p className="text-xs opacity-80 leading-tight tabular-nums">
                {formatINR(totalCartSubtotal)} plus taxes
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onViewCart}
            className="bg-[#e51a38] hover:bg-[#bb0027] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-slate-950 font-bold text-xs px-4 py-2.5 rounded-full flex items-center gap-1.5 shadow-md active:scale-95 transition-all shrink-0 whitespace-nowrap"
          >
            <span>View Cart</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </aside>
      )}
    </div>
  );
};
