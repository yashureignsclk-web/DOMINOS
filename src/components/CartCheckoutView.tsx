import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  BellOff,
  Bike,
  Camera,
  Check,
  CheckCircle2,
  ChevronUp,
  CreditCard,
  Flame,
  Info,
  MapPin,
  Minus,
  PackageCheck,
  Phone,
  Plus,
  Shield,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Tag,
  UserCheck,
  Verified,
  Wallet,
  Zap,
} from 'lucide-react';
import {
  CartItem,
  MenuItem,
  OrderContactDetails,
  OrderMode,
  OrderPermissions,
  PromoCode,
  SavedAddress,
  TrackedOrder,
} from '../types';
import { formatINR } from '../data/menuData';
import { DietBadge } from './DietBadge';
import { ImageWithFallback } from './ImageWithFallback';

interface CartCheckoutViewProps {
  cartItems: CartItem[];
  menuItems: MenuItem[];
  promoCodes: PromoCode[];
  storeOpen: boolean;
  orderMode: OrderMode;
  selectedAddress: SavedAddress;
  appliedPromoCode: string | null;
  noContact: boolean;
  deliveryInstructions: string[];
  contactDetails: OrderContactDetails;
  orderPermissions: OrderPermissions;
  onChangeNoContact: (val: boolean) => void;
  onToggleDeliveryInstruction: (label: string) => void;
  onOpenAddressModal: () => void;
  onOpenPermissionsModal: () => void;
  onUpdateQuantity: (cartItemId: string, delta: number) => void;
  onCustomizeCartItem: (cartItem: CartItem) => void;
  onQuickAddMenuItem: (item: MenuItem) => void;
  onApplyPromoCode: (code: string | null) => void;
  onPlaceOrder: (summary: {
    subtotal: number;
    discount: number;
    deliveryFee: number;
    taxes: number;
    total: number;
    paymentMethod: string;
  }) => string;
  onGoToMenu: () => void;
  onGoToTracker: (openPermissionsModal?: boolean) => void;
  placedOrderInfo?: Pick<
    TrackedOrder,
    'orderId' | 'total' | 'paymentStatus' | 'paymentMethod' | 'paymentRef'
  >;
  onOpenOnlinePayment: () => void;
}

const UPSELL_IDS = ['choco-lava-cake', 'roasted-wings', 'stuffed-garlic-breadsticks'];

const INSTRUCTION_CHIPS = [
  { id: 'ring', label: 'Ring doorbell', icon: Bell },
  { id: 'no-ring', label: "Don't ring bell", icon: BellOff },
  { id: 'guard', label: 'Leave with guard', icon: Shield },
];

export const CartCheckoutView: React.FC<CartCheckoutViewProps> = ({
  cartItems,
  menuItems,
  promoCodes,
  storeOpen,
  orderMode,
  selectedAddress,
  appliedPromoCode,
  noContact,
  deliveryInstructions,
  contactDetails,
  orderPermissions,
  onChangeNoContact,
  onToggleDeliveryInstruction,
  onOpenAddressModal,
  onOpenPermissionsModal,
  onUpdateQuantity,
  onCustomizeCartItem,
  onQuickAddMenuItem,
  onApplyPromoCode,
  onPlaceOrder,
  onGoToMenu,
  onGoToTracker,
  placedOrderInfo,
  onOpenOnlinePayment,
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');
  const [recentlyAddedUpsell, setRecentlyAddedUpsell] = useState<string | null>(null);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>('Pay After Confirm');

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  const activePromos = promoCodes.filter((p) => p.active !== false);
  const activePromo: PromoCode | undefined = activePromos.find(
    (p) => p.code === appliedPromoCode
  );

  let discount = 0;
  if (activePromo && subtotal >= activePromo.minOrder) {
    if (activePromo.discountType === 'percent_cap') {
      discount = Math.min(
        activePromo.maxDiscount ?? 200,
        Math.round(subtotal * activePromo.value)
      );
    } else {
      discount = Math.min(activePromo.value, subtotal);
    }
  } else if (activePromo && subtotal > 0 && subtotal < activePromo.minOrder) {
    discount = 0;
  }

  const freeDeliveryUnlocked = orderMode === 'takeaway' || subtotal >= 399;
  const deliveryFee = subtotal === 0 || freeDeliveryUnlocked ? 0 : 49;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const taxes = subtotal > 0 ? Math.round(discountedSubtotal * 0.05) : 0;
  const grandTotal = discountedSubtotal + deliveryFee + taxes;

  const upsellItems = menuItems.filter(
    (item) => UPSELL_IDS.includes(item.id) && item.available !== false
  );

  const handleApplyCode = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError('');
    const normalized = promoInput.trim().toUpperCase();
    if (!normalized) return;
    const found = activePromos.find((p) => p.code === normalized);
    if (!found) {
      setPromoError('Invalid code. Try PIZZA50, BOGOPIZZA, or FREELAVA.');
      return;
    }
    if (subtotal < found.minOrder) {
      setPromoError(
        `Add ${formatINR(found.minOrder - subtotal)} more to unlock ${found.code}.`
      );
      return;
    }
    onApplyPromoCode(found.code);
    setPromoInput('');
  };

  const handleUpsellAdd = (item: MenuItem) => {
    onQuickAddMenuItem(item);
    setRecentlyAddedUpsell(item.id);
    setTimeout(() => setRecentlyAddedUpsell(null), 1100);
  };

  const handleCheckout = () => {
    if (cartItems.length === 0 || !storeOpen) return;
    const newId = onPlaceOrder({
      subtotal: Math.round(subtotal),
      discount: Math.round(discount),
      deliveryFee: Math.round(deliveryFee),
      taxes: Math.round(taxes),
      total: Math.round(grandTotal),
      paymentMethod,
    });
    setPlacedOrderId(newId);
  };

  const scrollToBill = () => {
    const el = document.getElementById('bill-details-section');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  if (cartItems.length === 0 && !placedOrderId) {
    return (
      <div className="px-4 md:px-6 pt-8 pb-28 max-w-xl mx-auto text-center">
        <div className="bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#2A3347] rounded-2xl p-8 shadow-sm flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-[#e9edff] dark:bg-[#1E293B] flex items-center justify-center text-[#004b6e] dark:text-[#8cceff] mb-4">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-bold text-[#141b2b] dark:text-[#F8FAFC]">
            Your cart is empty
          </h1>
          <p className="text-sm text-[#40484e] dark:text-[#94A3B8] mt-1.5 mb-6 max-w-xs">
            Explore our oven-fresh hand-tossed pizzas, cheesy garlic breads, and desserts.
          </p>
          <button
            type="button"
            onClick={onGoToMenu}
            className="px-6 py-3 rounded-full bg-[#006491] dark:bg-[#0078AE] text-white font-bold text-sm hover:opacity-95 transition-opacity flex items-center gap-2"
          >
            <span>Browse Menu</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 md:px-6 pt-3 pb-36 md:pb-16">
      {/* Delivery Banner Context */}
      <div className="mb-4 p-3 rounded-xl bg-[#f1f3ff] dark:bg-[#171B26] border border-transparent dark:border-[#2A3347] shadow-sm flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-full bg-[#ffdad8] dark:bg-[#3b1219] border border-transparent dark:border-[#ff6b81]/30 flex items-center justify-center shrink-0 text-[#bb0027] dark:text-[#ff6b81]">
            <Bike className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold uppercase text-[#bb0027] dark:text-[#ff6b81] tracking-wider">
                {orderMode === 'delivery' ? 'Fast Delivery' : 'Express Takeaway'}
              </span>
              <span className="text-xs text-[#005135] dark:text-emerald-400 font-bold tabular-nums">
                · {orderMode === 'delivery' ? selectedAddress.etaMins : '12-15 mins'}
              </span>
            </div>
            <p className="text-xs text-[#141b2b] dark:text-[#F8FAFC] truncate font-semibold mt-0.5">
              {orderMode === 'delivery' ? 'Delivering to: ' : 'Pickup from: '}
              <span className="text-[#40484e] dark:text-[#94A3B8] font-normal">
                {orderMode === 'delivery'
                  ? `${selectedAddress.label} (${selectedAddress.apt})`
                  : 'Indiranagar Kitchen'}
              </span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenAddressModal}
          className="text-xs text-[#004b6e] dark:text-[#8cceff] font-bold hover:underline shrink-0 px-2 py-1.5"
        >
          Change
        </button>
      </div>

      {/* Cart Header */}
      <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
        <div className="flex items-baseline gap-2">
          <h1 className="text-xl font-extrabold text-[#141b2b] dark:text-[#F8FAFC]">
            Your Cart
          </h1>
          <span className="text-sm text-[#40484e] dark:text-[#94A3B8] font-semibold tabular-nums">
            ({totalItems} {totalItems === 1 ? 'item' : 'items'})
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-bold text-[#005235] dark:text-emerald-300">
          <Flame className="w-4 h-4" />
          <span>
            {freeDeliveryUnlocked
              ? 'Free delivery unlocked!'
              : `Add ${formatINR(399 - subtotal)} for free delivery`}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Items, Upsells, Preferences */}
        <div className="lg:col-span-7 space-y-5">
          {/* Cart Items List */}
          <div className="flex flex-col gap-3">
            {cartItems.map((item) => {
              const lineTotal = item.unitPrice * item.quantity;
              const variantParts = [item.sizeLabel, item.crustLabel].filter(Boolean);
              const toppingsSummary =
                item.toppingLabels && item.toppingLabels.length > 0
                  ? `+ ${item.toppingLabels.join(', ')}`
                  : null;

              return (
                <div
                  key={item.cartItemId}
                  className="bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#2A3347] p-3.5 rounded-xl shadow-sm flex flex-col gap-2.5"
                >
                  <div className="flex gap-3 items-start justify-between">
                    <div className="flex gap-3 min-w-0">
                      <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-[#e9edff] dark:bg-[#1E293B]">
                        <ImageWithFallback
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5">
                          <DietBadge diet={item.diet} size="sm" />
                          <h2 className="text-base font-bold text-[#141b2b] dark:text-[#F8FAFC] truncate leading-tight">
                            {item.name}
                          </h2>
                        </div>
                        {variantParts.length > 0 && (
                          <p className="text-xs text-[#40484e] dark:text-[#CBD5E1] mt-0.5">
                            {variantParts.join(' | ')}
                          </p>
                        )}
                        {toppingsSummary && (
                          <p className="text-[11px] font-semibold text-[#70787f] dark:text-[#94A3B8] truncate mt-0.5">
                            {toppingsSummary}
                          </p>
                        )}
                      </div>
                    </div>

                    <span className="text-base font-bold text-[#141b2b] dark:text-[#F8FAFC] tabular-nums shrink-0">
                      {formatINR(lineTotal)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    {item.customizable ? (
                      <button
                        type="button"
                        onClick={() => onCustomizeCartItem(item)}
                        className="inline-flex items-center gap-1 text-[#004b6e] dark:text-[#8cceff] text-xs font-bold hover:underline"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>Customize</span>
                      </button>
                    ) : (
                      <span className="text-[11px] text-[#70787f] dark:text-[#64748B]">
                        Standard portion
                      </span>
                    )}

                    {/* Quantity Stepper */}
                    <div className="flex items-center bg-[#e9edff] dark:bg-[#1E293B] border border-transparent dark:border-[#2A3347] rounded-full p-0.5 shadow-inner">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.name}`}
                        onClick={() => onUpdateQuantity(item.cartItemId, -1)}
                        className="w-8 h-8 flex items-center justify-center rounded-full bg-white dark:bg-[#171B26] text-[#141b2b] dark:text-[#F8FAFC] hover:bg-[#e1e8fd] dark:hover:bg-[#334155] transition-transform active:scale-90"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm text-[#141b2b] dark:text-[#F8FAFC] font-bold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${item.name}`}
                        onClick={() => onUpdateQuantity(item.cartItemId, 1)}
                        className="w-8 h-8 flex items-center justify-center rounded-full bg-[#004b6e] dark:bg-[#8cceff] text-white dark:text-[#00344e] hover:bg-[#006491] dark:hover:bg-[#cae6ff] transition-transform active:scale-90"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Frequently Ordered Together Upsell Carousel */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-[#bb0027] dark:text-[#ff6b81]" />
                <h2 className="text-base font-bold text-[#141b2b] dark:text-[#F8FAFC]">
                  Frequently Ordered Together
                </h2>
              </div>
              <span className="text-xs text-[#40484e] dark:text-[#94A3B8]">
                Add for dessert &amp; sides
              </span>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none">
              {upsellItems.map((item) => {
                const isJustAdded = recentlyAddedUpsell === item.id;
                return (
                  <div
                    key={item.id}
                    className="min-w-[205px] max-w-[225px] bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#2A3347] p-3 rounded-xl shadow-sm shrink-0 flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex gap-2.5 items-center">
                      <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-[#e9edff] dark:bg-[#1E293B]">
                        <ImageWithFallback
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <DietBadge diet={item.diet} size="sm" />
                          <p className="text-xs font-bold text-[#141b2b] dark:text-[#F8FAFC] truncate">
                            {item.name}
                          </p>
                        </div>
                        <p className="text-xs font-semibold text-[#40484e] dark:text-[#94A3B8] tabular-nums mt-0.5">
                          {formatINR(item.price)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleUpsellAdd(item)}
                      className={`w-full py-2 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1 transition-colors ${
                        isJustAdded
                          ? 'bg-[#8df7c1] dark:bg-emerald-500 text-[#005235] dark:text-slate-950'
                          : 'bg-[#f1f3ff] dark:bg-[#1E293B] text-[#004b6e] dark:text-[#8cceff] hover:bg-[#004b6e] hover:text-white dark:hover:bg-[#8cceff] dark:hover:text-[#00344e]'
                      }`}
                    >
                      {isJustAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery Preferences */}
          <div className="bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#2A3347] p-4 rounded-xl shadow-sm flex flex-col gap-3">
            <h2 className="text-base font-bold text-[#141b2b] dark:text-[#F8FAFC]">
              Delivery Preferences
            </h2>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <PackageCheck className="w-5 h-5 text-[#40484e] dark:text-[#94A3B8] shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-[#141b2b] dark:text-[#F8FAFC]">
                    No-Contact Delivery
                  </p>
                  <p className="text-xs text-[#40484e] dark:text-[#94A3B8]">
                    Rider will leave parcel at your door
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={noContact}
                aria-label="Toggle no-contact delivery"
                onClick={() => onChangeNoContact(!noContact)}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
                  noContact
                    ? 'bg-[#006c47] dark:bg-emerald-500'
                    : 'bg-[#dce2f7] dark:bg-[#334155]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    noContact ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex gap-2 flex-wrap pt-1">
              {INSTRUCTION_CHIPS.map((chip) => {
                const Icon = chip.icon;
                const active = deliveryInstructions.includes(chip.label);
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => onToggleDeliveryInstruction(chip.label)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95 border ${
                      active
                        ? 'bg-[#004b6e] dark:bg-[#8cceff] text-white dark:text-[#00344e] border-[#004b6e] dark:border-[#8cceff]'
                        : 'bg-[#f1f3ff] dark:bg-[#1E293B] border-transparent dark:border-[#2A3347] text-[#141b2b] dark:text-[#CBD5E1]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{chip.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Contact Details & Camera / GPS Permissions Card */}
          <div className="bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#2A3347] p-4 rounded-xl shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#006491] dark:text-[#8cceff]" />
                <h2 className="text-base font-bold text-[#141b2b] dark:text-[#F8FAFC]">
                  Contact Details &amp; Permissions
                </h2>
              </div>
              <button
                type="button"
                onClick={onOpenPermissionsModal}
                className="text-xs font-bold text-[#004b6e] dark:text-[#8cceff] hover:underline whitespace-nowrap"
              >
                Edit / Allow
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="p-2.5 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-transparent dark:border-[#2A3347] space-y-0.5">
                <span className="text-[#40484e] dark:text-[#94A3B8] flex items-center gap-1">
                  <Phone className="w-3 h-3" />
                  <span>Recipient Contact</span>
                </span>
                <p className="font-bold text-[#141b2b] dark:text-[#F8FAFC] truncate">
                  {contactDetails.name}
                </p>
                <p className="font-semibold text-[#004b6e] dark:text-[#8cceff] tabular-nums">
                  {contactDetails.phone}
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-transparent dark:border-[#2A3347] flex items-center justify-between gap-2">
                <div className="space-y-1">
                  <span className="text-[#40484e] dark:text-[#94A3B8] flex items-center gap-1">
                    <Camera className="w-3 h-3" />
                    <span>Camera &amp; GPS</span>
                  </span>
                  <p className="font-bold text-[#141b2b] dark:text-[#F8FAFC]">
                    GPS: {orderPermissions.location === 'granted' ? 'Allowed' : 'Prompt'} · Cam:{' '}
                    {orderPermissions.camera === 'granted' ? 'Allowed' : 'Prompt'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenPermissionsModal}
                  className="px-2.5 py-1.5 rounded-lg bg-[#006491] dark:bg-[#8cceff] text-white dark:text-[#00344e] text-[11px] font-bold shrink-0"
                >
                  Configure
                </button>
              </div>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#2A3347] p-4 rounded-xl shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#141b2b] dark:text-[#F8FAFC]">
                Payment Method (INR ₹)
              </h2>
              <span className="text-xs font-semibold text-[#005135] dark:text-emerald-400">
                256-bit Encrypted
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(
                [
                  { id: 'Pay After Confirm', label: 'Pay After Confirm', sub: 'Confirm order first · UPI / Card', icon: Zap },
                  { id: 'UPI / Instant Pay', label: 'UPI / Instant', sub: 'GPay · PhonePe · Paytm', icon: Wallet },
                  { id: 'Card ••4821', label: 'Card ••4821', sub: 'RuPay · Visa · Mastercard', icon: CreditCard },
                  { id: 'Cash on Delivery', label: 'Cash on Delivery', sub: 'Pay ₹ at Door (or online)', icon: PackageCheck },
                ] as const
              ).map((pm) => {
                const Icon = pm.icon;
                const selected = paymentMethod === pm.id;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                      selected
                        ? 'bg-[#e1e8fd] dark:bg-[#1E293B] border-[#006491] dark:border-[#8cceff]'
                        : 'bg-[#f1f3ff] dark:bg-[#0B0F19] border-transparent dark:border-[#2A3347] hover:border-black/10'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        selected
                          ? 'bg-[#006491] dark:bg-[#8cceff] text-white dark:text-[#00344e]'
                          : 'bg-white dark:bg-[#171B26] text-[#40484e] dark:text-[#94A3B8]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#141b2b] dark:text-[#F8FAFC] truncate">
                        {pm.label}
                      </p>
                      <p className="text-[11px] text-[#40484e] dark:text-[#94A3B8] truncate">
                        {pm.sub}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Coupon + Bill Summary + Desktop Place Order */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-20">
          {/* Coupon & Promo Code Card */}
          <div className="bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#2A3347] p-3.5 rounded-xl shadow-sm">
            {activePromo && discount > 0 ? (
              <div className="flex items-center justify-between p-2.5 bg-[#8df7c1]/30 dark:bg-emerald-950/70 border border-transparent dark:border-emerald-500/40 rounded-lg gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-[#006c47] dark:bg-emerald-900 text-white dark:text-emerald-300 flex items-center justify-center shrink-0">
                    <Verified className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-[#005135] dark:text-emerald-400">
                        {activePromo.code} Applied
                      </span>
                      <span className="text-[10px] bg-[#006c47] dark:bg-emerald-600 text-white font-bold px-1.5 py-0.5 rounded">
                        {activePromo.badge}
                      </span>
                    </div>
                    <p className="text-xs text-[#005135] dark:text-emerald-300 font-medium tabular-nums">
                      You saved <strong>{formatINR(discount)}</strong> on this order!
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onApplyPromoCode(null)}
                  className="text-xs text-[#bb0027] dark:text-[#ff6b81] font-bold hover:underline px-2 py-1 shrink-0"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCode} className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value);
                      setPromoError('');
                    }}
                    placeholder="Enter promo code (e.g. PIZZA50)"
                    className="flex-1 bg-[#f1f3ff] dark:bg-[#0B0F19] border border-transparent dark:border-[#2A3347] px-3 py-2 rounded-lg text-sm uppercase font-bold text-[#141b2b] dark:text-[#F8FAFC] placeholder:normal-case placeholder:font-normal placeholder:text-[#70787f] focus:outline-none focus:ring-2 focus:ring-[#006491]"
                  />
                  <button
                    type="submit"
                    className="bg-[#004b6e] dark:bg-[#8cceff] text-white dark:text-[#00344e] px-4 py-2 rounded-lg text-xs font-bold hover:opacity-95 transition-opacity"
                  >
                    Apply
                  </button>
                </div>
                {promoError && (
                  <p className="text-xs font-semibold text-[#bb0027] dark:text-[#ff6b81]">
                    {promoError}
                  </p>
                )}
              </form>
            )}
          </div>

          {/* Bill Details */}
          <div
            id="bill-details-section"
            className="bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#2A3347] p-4 rounded-xl shadow-sm"
          >
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-black/5 dark:border-[#2A3347]">
              <h2 className="text-base font-bold text-[#141b2b] dark:text-[#F8FAFC]">
                Bill Details
              </h2>
              <span className="text-xs text-[#005135] dark:text-emerald-400 font-bold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Best Price Assured</span>
              </span>
            </div>

            <div className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between text-[#40484e] dark:text-[#94A3B8]">
                <span>Item Total</span>
                <span className="font-semibold text-[#141b2b] dark:text-[#F8FAFC] tabular-nums">
                  {formatINR(subtotal)}
                </span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-[#005135] dark:text-emerald-400 font-semibold">
                  <span className="flex items-center gap-1">
                    <span>Promo Savings ({activePromo?.code})</span>
                    <Tag className="w-3.5 h-3.5" />
                  </span>
                  <span className="tabular-nums">-{formatINR(discount)}</span>
                </div>
              )}

              <div className="flex justify-between text-[#40484e] dark:text-[#94A3B8] items-center">
                <span>
                  {orderMode === 'delivery' ? 'Delivery Fee' : 'Pickup Fee'}
                </span>
                {deliveryFee === 0 ? (
                  <span className="flex items-center gap-1.5 tabular-nums">
                    <span className="line-through text-[#70787f] dark:text-[#64748B] text-xs">
                      ₹49
                    </span>
                    <span className="text-[#005135] dark:text-emerald-400 font-bold">
                      FREE
                    </span>
                  </span>
                ) : (
                  <span className="font-semibold text-[#141b2b] dark:text-[#F8FAFC] tabular-nums">
                    {formatINR(deliveryFee)}
                  </span>
                )}
              </div>

              <div className="flex justify-between text-[#40484e] dark:text-[#94A3B8]">
                <span className="flex items-center gap-1">
                  <span>GST (5%) &amp; Packing</span>
                  <Info className="w-3.5 h-3.5 text-[#70787f] dark:text-[#64748B]" />
                </span>
                <span className="text-[#141b2b] dark:text-[#F8FAFC] tabular-nums">
                  {formatINR(taxes)}
                </span>
              </div>

              <div className="w-full h-px bg-[#e9edff] dark:bg-[#2A3347] my-1" />

              <div className="flex justify-between items-baseline pt-1">
                <div>
                  <span className="text-base font-bold text-[#141b2b] dark:text-[#F8FAFC] block">
                    To Pay
                  </span>
                  <span className="text-[11px] text-[#70787f] dark:text-[#94A3B8]">
                    Incl. all GST taxes
                  </span>
                </div>
                <span className="text-xl font-extrabold text-[#006491] dark:text-[#8cceff] tabular-nums">
                  {formatINR(grandTotal)}
                </span>
              </div>
            </div>

            {/* Desktop Place Order Button */}
            <button
              type="button"
              disabled={!storeOpen}
              onClick={handleCheckout}
              className="hidden md:flex mt-5 w-full min-h-[48px] px-5 py-3 rounded-full bg-[#006c47] hover:bg-[#005135] disabled:opacity-50 disabled:cursor-not-allowed dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 shadow-md items-center justify-center gap-2 text-base font-extrabold transition-all active:scale-[0.98]"
            >
              <span>
                {!storeOpen
                  ? 'Store Temporarily Paused'
                  : paymentMethod === 'Pay After Confirm'
                    ? `Confirm Order · ${formatINR(grandTotal)}`
                    : `Place Order · ${formatINR(grandTotal)}`}
              </span>
              {storeOpen && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>

          <div className="p-3 rounded-xl bg-[#f1f3ff] dark:bg-[#171B26] border border-transparent dark:border-[#2A3347] text-[#40484e] dark:text-[#94A3B8] text-xs flex gap-2 items-start">
            <Info className="w-4 h-4 text-[#70787f] dark:text-[#64748B] shrink-0 mt-0.5" />
            <p>
              Review your order and address details carefully. Once placed, fresh kitchen preparation begins immediately.
            </p>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Conversion Bar */}
      <div className="md:hidden fixed bottom-16 left-0 right-0 z-40 bg-white/95 dark:bg-[#0B0F19]/95 backdrop-blur-xl border-t border-black/5 dark:border-[#2A3347] shadow-[0_-8px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_-8px_24px_rgba(0,0,0,0.5)] px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col min-w-0">
            <span className="text-xl font-extrabold text-[#006491] dark:text-[#8cceff] leading-none tabular-nums">
              {formatINR(grandTotal)}
            </span>
            <button
              type="button"
              onClick={scrollToBill}
              className="text-xs text-[#004b6e] dark:text-[#8cceff] font-bold inline-flex items-center gap-0.5 hover:underline mt-1"
            >
              <span>View Details</span>
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            disabled={!storeOpen}
            onClick={handleCheckout}
            className="flex-1 max-w-[215px] min-h-[48px] px-5 py-2.5 rounded-full bg-[#006c47] hover:bg-[#005135] disabled:opacity-50 disabled:cursor-not-allowed dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 shadow-md flex items-center justify-center gap-2 text-sm font-extrabold transition-all active:scale-95"
          >
            <span>
              {!storeOpen
                ? 'Store Paused'
                : paymentMethod === 'Pay After Confirm'
                  ? 'Confirm Order'
                  : 'Place Order'}
            </span>
            {storeOpen && <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Order Confirmed Modal */}
      {placedOrderId && (() => {
        const syncedOrder =
          placedOrderInfo?.orderId === placedOrderId ? placedOrderInfo : null;
        const effectiveStatus =
          syncedOrder?.paymentStatus ??
          (paymentMethod === 'Pay After Confirm'
            ? 'Pending Online'
            : paymentMethod === 'Cash on Delivery'
              ? 'Pending COD'
              : 'Paid');
        const effectiveMethod = syncedOrder?.paymentMethod ?? paymentMethod;
        const effectiveTotal = syncedOrder?.total ?? Math.round(grandTotal);
        const isPendingOnlinePay =
          effectiveStatus === 'Pending Online' || effectiveStatus === 'Pending COD';

        return (
          <div className="fixed inset-0 z-50 bg-black/65 dark:bg-[#060911]/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
            <div className="bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#2A3347] rounded-2xl p-6 w-full max-w-sm text-center shadow-2xl flex flex-col items-center animate-slide-up">
              <div className="w-16 h-16 rounded-full bg-[#8df7c1]/40 dark:bg-emerald-950 border border-transparent dark:border-emerald-500/40 flex items-center justify-center text-[#005135] dark:text-emerald-400 mb-3">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h3 className="text-xl font-extrabold text-[#141b2b] dark:text-[#F8FAFC] mb-1">
                Order Confirmed!
              </h3>
              <p className="text-sm text-[#40484e] dark:text-[#94A3B8] mb-4">
                {isPendingOnlinePay
                  ? 'Your order is confirmed with our Indiranagar kitchen. Complete online payment now or from the live tracker.'
                  : 'Hot & fresh pizzas are being prepared right now at our Indiranagar kitchen.'}
              </p>
              <div className="w-full bg-[#f1f3ff] dark:bg-[#0B0F19] border border-transparent dark:border-[#2A3347] rounded-xl p-3.5 mb-4 text-left space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#40484e] dark:text-[#94A3B8]">Order ID</span>
                  <span className="font-bold text-[#141b2b] dark:text-[#F8FAFC] tabular-nums">
                    #{placedOrderId}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#40484e] dark:text-[#94A3B8]">Payment Status</span>
                  <span
                    className={`font-bold ${
                      isPendingOnlinePay
                        ? 'text-[#b45309] dark:text-amber-400'
                        : 'text-[#005135] dark:text-emerald-400'
                    }`}
                  >
                    {effectiveStatus === 'Pending Online'
                      ? 'Awaiting Online Pay'
                      : effectiveStatus === 'Pending COD'
                        ? 'Pending COD at Door'
                        : `Paid via ${effectiveMethod}`}
                  </span>
                </div>
                {syncedOrder?.paymentRef && effectiveStatus === 'Paid' && (
                  <div className="flex justify-between text-xs">
                    <span className="text-[#40484e] dark:text-[#94A3B8]">Txn Ref</span>
                    <span className="font-bold text-[#141b2b] dark:text-[#F8FAFC] tabular-nums">
                      {syncedOrder.paymentRef}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-xs">
                  <span className="text-[#40484e] dark:text-[#94A3B8]">
                    Estimated {orderMode === 'delivery' ? 'Delivery' : 'Pickup'}
                  </span>
                  <span className="font-bold text-[#005135] dark:text-emerald-400 tabular-nums">
                    {orderMode === 'delivery' ? '28 mins' : '15 mins'}
                  </span>
                </div>
              </div>

              <div className="w-full space-y-2">
                {isPendingOnlinePay && (
                  <button
                    type="button"
                    onClick={onOpenOnlinePayment}
                    className="w-full min-h-[46px] py-2.5 px-4 rounded-full bg-[#006c47] hover:bg-[#005135] dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-sm font-extrabold flex items-center justify-center gap-2 shadow-md transition-opacity"
                  >
                    <Wallet className="w-4 h-4" />
                    <span>Pay Online Now · {formatINR(effectiveTotal)}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setPlacedOrderId(null);
                    onGoToTracker(true);
                  }}
                  className={`w-full min-h-[44px] py-2.5 px-4 rounded-full text-sm font-extrabold flex items-center justify-center gap-2 transition-opacity ${
                    isPendingOnlinePay
                      ? 'bg-[#e1e8fd] dark:bg-[#1E293B] text-[#004b6e] dark:text-[#8cceff]'
                      : 'bg-[#006c47] hover:bg-[#005135] dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950'
                  }`}
                >
                  <MapPin className="w-4 h-4" />
                  <span>Share Location &amp; Contact Details</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlacedOrderId(null);
                    onGoToTracker(false);
                  }}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-full bg-[#004b6e] dark:bg-[#8cceff] text-white dark:text-[#00344e] text-sm font-bold hover:opacity-95 transition-opacity"
                >
                  Track Live Status &amp; Feeds
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
