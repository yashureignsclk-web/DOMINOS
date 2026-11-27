import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  Droplets,
  Flame,
  Grid2x2,
  Pizza,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CartItem, MenuItem } from '../types';
import {
  COOKING_INSTRUCTIONS,
  PIZZA_CRUSTS,
  PIZZA_SIZES,
  PIZZA_TOPPINGS,
  formatINR,
} from '../data/menuData';
import { DietBadge } from './DietBadge';
import { ImageWithFallback } from './ImageWithFallback';

interface PizzaCustomizerModalProps {
  isOpen: boolean;
  menuItem: MenuItem | null;
  editingCartItem?: CartItem | null;
  onClose: () => void;
  onConfirm: (item: CartItem, isEdit: boolean) => void;
}

export const PizzaCustomizerModal: React.FC<PizzaCustomizerModalProps> = ({
  isOpen,
  menuItem,
  editingCartItem,
  onClose,
  onConfirm,
}) => {
  const [sizeId, setSizeId] = useState<'regular' | 'medium' | 'large'>('medium');
  const [crustId, setCrustId] = useState<string>('hand-tossed');
  const [selectedToppings, setSelectedToppings] = useState<string[]>([
    'extra-cheese',
    'jalapenos',
  ]);
  const [selectedInstructions, setSelectedInstructions] = useState<string[]>([]);
  const [showBreakdown, setShowBreakdown] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingCartItem) {
      setSizeId(editingCartItem.sizeId || 'medium');
      setCrustId(editingCartItem.crustId || 'hand-tossed');
      setSelectedToppings(editingCartItem.toppingIds || []);
      setSelectedInstructions(editingCartItem.instructions || []);
    } else {
      setSizeId('medium');
      setCrustId('hand-tossed');
      setSelectedToppings(['extra-cheese', 'jalapenos']);
      setSelectedInstructions([]);
    }
    setShowBreakdown(false);
  }, [isOpen, editingCartItem, menuItem]);

  if (!isOpen || !menuItem) return null;

  const baseRegularPrice = menuItem.price;
  const selectedSize =
    PIZZA_SIZES.find((s) => s.id === sizeId) || PIZZA_SIZES[1];
  const sizePrice = baseRegularPrice + selectedSize.multiplierDelta;

  const selectedCrust =
    PIZZA_CRUSTS.find((c) => c.id === crustId) || PIZZA_CRUSTS[0];
  const crustPrice = selectedCrust.price;

  const toppingsList = PIZZA_TOPPINGS.filter((t) =>
    selectedToppings.includes(t.id)
  );
  const toppingsTotal = toppingsList.reduce((acc, t) => acc + t.price, 0);

  const subtotal = sizePrice + crustPrice + toppingsTotal;
  const estTax = Math.round(subtotal * 0.05);
  const totalWithTax = subtotal + estTax;

  const toggleTopping = (id: string) => {
    setSelectedToppings((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleInstruction = (label: string) => {
    setSelectedInstructions((prev) =>
      prev.includes(label)
        ? prev.filter((item) => item !== label)
        : [...prev, label]
    );
  };

  const handleConfirm = () => {
    const cartItem: CartItem = {
      cartItemId: editingCartItem
        ? editingCartItem.cartItemId
        : `${menuItem.id}-${Date.now()}`,
      menuItemId: menuItem.id,
      name: menuItem.name,
      image: menuItem.image,
      diet: menuItem.diet,
      unitPrice: Number(subtotal.toFixed(2)),
      quantity: editingCartItem ? editingCartItem.quantity : 1,
      customizable: true,
      sizeId: selectedSize.id,
      sizeLabel: selectedSize.label,
      crustId: selectedCrust.id,
      crustLabel: selectedCrust.label,
      toppingIds: selectedToppings,
      toppingLabels: toppingsList.map((t) => t.label),
      instructions: selectedInstructions,
    };
    onConfirm(cartItem, Boolean(editingCartItem));
    onClose();
  };

  const getInstructionIcon = (id: string) => {
    if (id === 'less-sauce') return Droplets;
    if (id === 'well-done') return Flame;
    return Grid2x2;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 dark:bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-xl bg-white dark:bg-[#171b26] border-t sm:border border-black/10 dark:border-[#334155]/60 rounded-t-[28px] sm:rounded-2xl shadow-2xl flex flex-col max-h-[90vh] animate-slide-up overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle + Header */}
        <div className="pt-2.5 px-4 pb-3 border-b border-black/5 dark:border-[#334155]/40 shrink-0">
          <div className="w-10 h-1 bg-[#c0c7d0]/60 dark:bg-[#334155] rounded-full mx-auto mb-3 sm:hidden" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#e1e8fd] dark:bg-[#1e2433] flex items-center justify-center text-[#004b6e] dark:text-[#8cceff]">
                <SlidersHorizontal className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#70787f] dark:text-[#94a3b8]">
                {editingCartItem ? 'Edit Customized Pizza' : 'Customize Pizza'}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close customizer"
              className="w-9 h-9 rounded-full bg-[#f1f3ff] dark:bg-[#1e2433] text-[#141b2b] dark:text-white hover:bg-[#e9edff] dark:hover:bg-[#262a35] flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
          {/* Pizza Preview Card */}
          <div className="p-3.5 rounded-xl bg-[#f1f3ff] dark:bg-[#1e2433] border border-transparent dark:border-[#334155]/40 flex gap-3.5 items-center">
            <div className="relative w-20 h-20 shrink-0 rounded-lg overflow-hidden bg-[#e9edff] dark:bg-[#262a35]">
              <ImageWithFallback
                src={menuItem.image}
                alt={menuItem.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-1 right-1 bg-white/95 dark:bg-[#0a0e18]/90 px-1.5 py-0.5 rounded text-[11px] font-bold text-[#005135] dark:text-[#4edea3] tabular-nums shadow-xs">
                ★ {menuItem.rating.toFixed(1)}
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <DietBadge diet={menuItem.diet} />
                <h2 className="text-base font-bold text-[#141b2b] dark:text-white truncate">
                  {menuItem.name}
                </h2>
              </div>
              <p className="text-xs text-[#40484e] dark:text-[#94a3b8] line-clamp-2 mb-1.5">
                {menuItem.description}
              </p>
              <span className="text-xs font-bold text-[#004b6f] dark:text-[#8cceff] tabular-nums">
                Base {formatINR(menuItem.price)}
              </span>
            </div>
          </div>

          {/* Section 1: Size */}
          <section>
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[#141b2b] dark:text-white">
                  Select Size
                </h3>
                <span className="text-[11px] font-bold uppercase text-[#004b6e] dark:text-[#8cceff]">
                  · Required
                </span>
              </div>
              <span className="text-xs text-[#40484e] dark:text-[#94a3b8]">
                Choose 1
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {PIZZA_SIZES.map((size) => {
                const isSelected = size.id === sizeId;
                const priceForSize = baseRegularPrice + size.multiplierDelta;
                return (
                  <button
                    key={size.id}
                    type="button"
                    onClick={() => setSizeId(size.id)}
                    className={`relative flex flex-col items-center justify-between p-3 rounded-xl border transition-all active:scale-95 text-center ${
                      isSelected
                        ? 'bg-[#c9e6ff] dark:bg-[#0078ae]/25 border-[#004b6e] dark:border-[#8cceff] text-[#001e2f] dark:text-white shadow-sm'
                        : 'bg-[#f1f3ff] dark:bg-[#1e293b]/80 border-transparent dark:border-[#334155]/50 text-[#141b2b] dark:text-white hover:bg-[#e9edff] dark:hover:bg-[#1e293b]'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#004b6e] dark:bg-[#8cceff] text-white dark:text-[#00344e] flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    )}
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center mb-1 ${
                        isSelected
                          ? 'bg-[#006491]/15 dark:bg-[#8cceff]/20 text-[#004b6e] dark:text-[#8cceff]'
                          : 'bg-[#e9edff] dark:bg-[#262a35] text-[#40484e] dark:text-[#94a3b8]'
                      }`}
                    >
                      <Pizza className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-semibold">{size.label}</span>
                    <span className="text-[11px] text-[#40484e] dark:text-[#94a3b8] mb-1.5">
                      {size.slices}
                    </span>
                    <span className="text-sm font-bold text-[#004b6e] dark:text-[#8cceff] tabular-nums">
                      {formatINR(priceForSize)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Section 2: Crust */}
          <section>
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[#141b2b] dark:text-white">
                  Choose Your Crust
                </h3>
                <span className="text-[11px] font-bold uppercase text-[#004b6e] dark:text-[#8cceff]">
                  · Required
                </span>
              </div>
              <span className="text-xs text-[#40484e] dark:text-[#94a3b8]">
                Choose 1
              </span>
            </div>

            <div className="space-y-2">
              {PIZZA_CRUSTS.map((crust) => {
                const isSelected = crust.id === crustId;
                return (
                  <button
                    key={crust.id}
                    type="button"
                    onClick={() => setCrustId(crust.id)}
                    className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-[#e9edff] dark:bg-[#1e293b] border-[#006491]/50 dark:border-[#8cceff]/60 shadow-xs'
                        : 'bg-[#f1f3ff] dark:bg-[#1e2433] border-transparent dark:border-[#334155]/30 hover:bg-[#e9edff]/70 dark:hover:bg-[#1e2433]/80'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                          isSelected
                            ? 'border-[#004b6e] dark:border-[#8cceff]'
                            : 'border-[#70787f] dark:border-[#64748b]'
                        }`}
                      >
                        {isSelected && (
                          <div className="w-2.5 h-2.5 rounded-full bg-[#004b6e] dark:bg-[#8cceff]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-[#141b2b] dark:text-white">
                            {crust.label}
                          </span>
                          {crust.badge && (
                            <span className="text-[11px] font-bold text-[#bb0027] dark:text-[#ffb3b1]">
                              · {crust.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#40484e] dark:text-[#94a3b8]">
                          {crust.description}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-sm font-bold shrink-0 ml-2 tabular-nums ${
                        crust.price === 0
                          ? 'text-[#005135] dark:text-[#4edea3]'
                          : 'text-[#141b2b] dark:text-white'
                      }`}
                    >
                      {crust.price === 0 ? 'Included' : `+${formatINR(crust.price)}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Section 3: Extra Toppings */}
          <section>
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[#141b2b] dark:text-white">
                  Add Extra Toppings
                </h3>
                <span className="text-[11px] font-semibold text-[#40484e] dark:text-[#94a3b8]">
                  · Optional
                </span>
              </div>
              <span className="text-xs font-semibold text-[#40484e] dark:text-[#94a3b8] tabular-nums">
                {selectedToppings.length} Selected
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PIZZA_TOPPINGS.map((topping) => {
                const checked = selectedToppings.includes(topping.id);
                return (
                  <button
                    key={topping.id}
                    type="button"
                    onClick={() => toggleTopping(topping.id)}
                    className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                      checked
                        ? 'bg-[#e9edff] dark:bg-[#1e293b] border-[#005135]/40 dark:border-[#4edea3]/50'
                        : 'bg-[#f1f3ff] dark:bg-[#1e2433] border-transparent dark:border-[#334155]/30'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-5 h-5 rounded flex items-center justify-center shrink-0 transition-colors ${
                          checked
                            ? 'bg-[#005135] dark:bg-[#4edea3] text-white dark:text-[#003824]'
                            : 'bg-[#dce2f7] dark:bg-[#313540] text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#141b2b] dark:text-white truncate">
                          {topping.label}
                        </p>
                        <p className="text-[11px] text-[#40484e] dark:text-[#94a3b8] truncate">
                          {topping.description}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#141b2b] dark:text-white ml-2 shrink-0 tabular-nums">
                      +{formatINR(topping.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Section 4: Cooking Instructions */}
          <section className="pb-2">
            <h3 className="text-base font-bold text-[#141b2b] dark:text-white mb-0.5">
              Cooking Instructions
            </h3>
            <p className="text-xs text-[#40484e] dark:text-[#94a3b8] mb-2.5">
              Chef will prepare your pie just the way you like it
            </p>
            <div className="flex flex-wrap gap-2">
              {COOKING_INSTRUCTIONS.map((inst) => {
                const Icon = getInstructionIcon(inst.id);
                const active = selectedInstructions.includes(inst.label);
                return (
                  <button
                    key={inst.id}
                    type="button"
                    onClick={() => toggleInstruction(inst.label)}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 border transition-all active:scale-95 ${
                      active
                        ? 'bg-[#004b6e] dark:bg-[#0078ae] border-[#004b6e] dark:border-[#8cceff] text-white'
                        : 'bg-[#f1f3ff] dark:bg-[#1e2433] border-transparent dark:border-[#334155]/50 text-[#141b2b] dark:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{inst.label}</span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Sticky Footer Bar */}
        <div className="shrink-0 bg-white/95 dark:bg-[#0a0e18]/95 backdrop-blur-md border-t border-black/5 dark:border-[#334155]/40 px-4 py-3 pb-safe">
          {showBreakdown && (
            <div className="mb-3 p-3 rounded-xl bg-[#f1f3ff] dark:bg-[#1e2433] text-xs space-y-1.5 text-[#40484e] dark:text-[#94a3b8]">
              <div className="flex justify-between">
                <span className="text-[#141b2b] dark:text-white">{selectedSize.label} Size</span>
                <span className="tabular-nums text-[#141b2b] dark:text-white font-semibold">
                  {formatINR(sizePrice)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#141b2b] dark:text-white">{selectedCrust.label}</span>
                <span className="tabular-nums text-[#005135] dark:text-[#4edea3] font-semibold">
                  {crustPrice > 0 ? `+${formatINR(crustPrice)}` : 'Included'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#141b2b] dark:text-white">
                  {selectedToppings.length} Extra Toppings
                </span>
                <span className="tabular-nums text-[#141b2b] dark:text-white font-semibold">
                  +{formatINR(toppingsTotal)}
                </span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-black/5 dark:border-[#334155]/40">
                <span>Estimated GST &amp; Packaging (5%)</span>
                <span className="tabular-nums">{formatINR(estTax)}</span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setShowBreakdown((v) => !v)}
              className="flex flex-col text-left group"
            >
              <span className="text-xs text-[#40484e] dark:text-[#94a3b8] flex items-center gap-1">
                <span>Total with GST</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    showBreakdown ? 'rotate-180' : ''
                  }`}
                />
              </span>
              <span className="text-xl font-extrabold text-[#141b2b] dark:text-white tabular-nums tracking-tight">
                {formatINR(totalWithTax)}
              </span>
            </button>

            <button
              type="button"
              onClick={handleConfirm}
              className="flex-1 max-w-[230px] h-12 bg-[#006c47] hover:bg-[#005135] dark:bg-[#008158] dark:hover:bg-[#009b6a] text-white rounded-full px-5 flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-all font-bold text-sm"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{editingCartItem ? 'Update Cart' : 'Add to Cart'}</span>
              <span className="w-6 h-6 rounded-full bg-white/20 text-white text-xs flex items-center justify-center font-bold tabular-nums">
                {editingCartItem ? editingCartItem.quantity : 1}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
