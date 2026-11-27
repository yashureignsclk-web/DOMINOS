import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Bell,
  Bike,
  Camera,
  Check,
  ChefHat,
  ChevronDown,
  CreditCard,
  Headphones,
  Home,
  Lock,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  Pizza,
  Receipt,
  Send,
  Share2,
  ShieldCheck,
  ShoppingBag,
  UserCheck,
  X,
} from 'lucide-react';
import {
  FeedEventItem,
  LiveGpsState,
  OrderContactDetails,
  OrderPermissions,
  TrackedOrder,
} from '../types';
import { BRAND_ASSETS, formatINR } from '../data/menuData';
import { DietBadge } from './DietBadge';
import { ImageWithFallback } from './ImageWithFallback';
import { LiveDeliveryMap, RouteMetrics } from './LiveDeliveryMap';

interface LiveTrackerViewProps {
  order: TrackedOrder;
  isDark: boolean;
  liveGps: LiveGpsState;
  onConnectGps: () => void;
  onDisconnectGps: () => void;
  onAdvanceStage: () => void;
  onOrderAgain: () => void;
  onOpenPermissionsModal: () => void;
  onOpenOnlinePayment: () => void;
  onAddRiderTip: (orderId: string, tipAmount: number) => void;
}

type FeedTab = 'status' | 'payment' | 'location';

export const LiveTrackerView: React.FC<LiveTrackerViewProps> = ({
  order,
  isDark,
  liveGps,
  onConnectGps,
  onDisconnectGps,
  onAdvanceStage,
  onOrderAgain,
  onOpenPermissionsModal,
  onOpenOnlinePayment,
  onAddRiderTip,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(order.remainingSeconds);
  const [summaryOpen, setSummaryOpen] = useState(true);
  const [activeFeedTab, setActiveFeedTab] = useState<FeedTab>('status');
  const [routeMetrics, setRouteMetrics] = useState<RouteMetrics | null>(null);
  const [activeModal, setActiveModal] = useState<
    null | 'help' | 'chat' | 'call' | 'invoice'
  >(null);
  const [shareToast, setShareToast] = useState('');
  const [chatMessages, setChatMessages] = useState([
    {
      sender: 'rider',
      text: "Hi! I'm picking up your order at the Indiranagar hub shortly.",
      time: '6:22 PM',
    },
  ]);
  const [chatDraft, setChatDraft] = useState('');

  useEffect(() => {
    setSecondsLeft(order.remainingSeconds);
  }, [order.orderId, order.remainingSeconds]);

  useEffect(() => {
    if (order.stage === 4) {
      setSecondsLeft(0);
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [order.orderId, order.stage]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const minsFormatted = mins < 10 ? `0${mins}` : `${mins}`;
  const secsFormatted = secs < 10 ? `0${secs}` : `${secs}`;

  const stageProgressPct =
    order.stage === 1 ? 22 : order.stage === 2 ? 48 : order.stage === 3 ? 78 : 100;

  const stageSubtitle =
    order.stage === 1
      ? 'Order received by kitchen station'
      : order.stage === 2
        ? 'Baking & preparing your pizza with care'
        : order.stage === 3
          ? 'Alex is on the way in an insulated thermal bag'
          : 'Delivered hot & fresh to your doorstep!';

  const contactDetails: OrderContactDetails = order.contactDetails ?? {
    name: order.customerName || 'Aarav Sharma',
    phone: '+91 98765 43210',
    email: 'aarav.sharma@example.in',
    preferredMethod: 'call-on-arrival',
  };

  const permissions: OrderPermissions = order.permissions ?? {
    location: 'prompt',
    camera: 'prompt',
    notifications: 'prompt',
    riderContact: true,
  };

  const isCod = order.paymentMethod === 'Cash on Delivery';
  const isPendingOnline = order.paymentStatus === 'Pending Online';
  const canPayOnlineNow =
    isPendingOnline || (isCod && order.paymentStatus !== 'Collected');
  const paymentStatusLabel =
    order.paymentStatus ??
    (isCod ? (order.stage === 4 ? 'Collected' : 'Pending COD') : 'Paid');
  const paymentRef = order.paymentRef ?? `TXN-${order.orderId.replace('DOM-', '')}`;
  const currentTip = order.tipAmount ?? 0;

  const statusFeed: FeedEventItem[] = useMemo(() => {
    const events: FeedEventItem[] = [
      {
        id: 'st-placed',
        title: `Order #${order.orderId} Confirmed`,
        detail: `Received by Indiranagar Kitchen (${order.items.length} line items).`,
        time: order.placedAt,
        status: 'completed',
        meta: 'Kitchen POS',
      },
      {
        id: 'st-prep',
        title:
          order.stage >= 2
            ? 'Hand-Stretched & Placed in 245°C Stone Oven'
            : 'Queued for Artisan Prep Station',
        detail:
          order.stage >= 2
            ? 'Chef Marco V. sealed toppings and started stone-hearth bake.'
            : 'Awaiting dough master assignment at Station 4.',
        time: order.stage >= 2 ? 'Live' : 'Next',
        status:
          order.stage > 2 ? 'completed' : order.stage === 2 ? 'active' : 'pending',
        meta: 'Oven Station 4',
      },
      {
        id: 'st-dispatch',
        title:
          order.stage >= 3
            ? 'Thermal Sealed & Out for Delivery'
            : 'Thermal Packaging & Rider Assignment',
        detail:
          order.stage >= 3
            ? 'Alex Johnson picked up your parcel in a heated thermal sleeve.'
            : 'Rider Alex Johnson assigned at Indiranagar dispatch dock.',
        time: order.stage >= 3 ? 'En Route' : `Est. ${order.estArrival}`,
        status:
          order.stage > 3 ? 'completed' : order.stage === 3 ? 'active' : 'pending',
        meta: 'Valet #14',
      },
      {
        id: 'st-delivered',
        title:
          order.stage === 4
            ? 'Delivered Hot & Fresh'
            : `Scheduled Drop-off (${order.mode === 'delivery' ? 'Doorstep' : 'Counter'})`,
        detail:
          order.stage === 4
            ? order.noContact
              ? 'Left safely at your door with photo confirmation.'
              : 'Handed directly to customer.'
            : `Target arrival ${order.estArrival} at ${order.address.label}.`,
        time: order.stage === 4 ? 'Completed' : order.estArrival,
        status: order.stage === 4 ? 'completed' : 'pending',
        meta: order.noContact ? 'No-Contact' : 'Direct Handover',
      },
    ];

    if (order.customFeedNotes && order.customFeedNotes.length > 0) {
      return [...order.customFeedNotes, ...events];
    }
    return events;
  }, [order]);

  const paymentFeed: FeedEventItem[] = useMemo(() => {
    const items: FeedEventItem[] = [
      {
        id: 'pay-auth',
        title: isPendingOnline
          ? `Order Confirmed — Online Payment Due (${formatINR(order.total)})`
          : isCod
            ? `Cash on Delivery Selected (${paymentStatusLabel})`
            : `Paid ${formatINR(order.total - currentTip)} via ${order.paymentMethod}`,
        detail: isPendingOnline
          ? `Your order is confirmed by the kitchen. Complete UPI, Card, or NetBanking payment anytime before delivery.`
          : isCod
            ? `Rider will collect ${formatINR(order.total)} upon doorstep arrival (or pay online below).`
            : `${order.paymentChannelDetail ? `${order.paymentChannelDetail} · ` : ''}Instant settlement verified with receipt ref ${paymentRef}.`,
        time: order.paidAt ?? order.placedAt,
        status: canPayOnlineNow ? 'active' : 'completed',
        meta: isPendingOnline ? 'Awaiting Online Pay' : paymentRef,
      },
    ];

    if (order.discount > 0) {
      items.push({
        id: 'pay-promo',
        title: `Promo Savings Applied (-${formatINR(order.discount)})`,
        detail: 'Instant coupon discount deducted prior to GST calculation.',
        time: order.placedAt,
        status: 'completed',
        meta: 'Coupon Verified',
      });
    }

    if (currentTip > 0) {
      items.push({
        id: 'pay-tip',
        title: `Rider Appreciation Tip Added (+${formatINR(currentTip)})`,
        detail: '100% goes directly to delivery valet Alex Johnson.',
        time: 'Updated',
        status: 'completed',
        meta: 'Instant Tip',
      });
    }

    items.push({
      id: 'pay-receipt',
      title: 'Digital GST Tax Invoice Ready',
      detail: `Receipt linked to ${contactDetails.email || 'your account'} (GST 5%: ${formatINR(order.taxes)}).`,
      time: order.stage === 4 ? 'Finalized' : 'Active',
      status: 'info',
      meta: `${formatINR(order.total)} Total`,
    });

    return items;
  }, [
    order,
    isCod,
    isPendingOnline,
    canPayOnlineNow,
    paymentStatusLabel,
    paymentRef,
    currentTip,
    contactDetails.email,
  ]);

  const locationFeed: FeedEventItem[] = useMemo(() => {
    const hasLiveGps =
      liveGps.status === 'connected' &&
      liveGps.lat !== null &&
      liveGps.lng !== null;

    const destCoords = hasLiveGps
      ? { lat: liveGps.lat!, lng: liveGps.lng! }
      : permissions.sharedCoords ?? order.address.coords ?? { lat: 12.9716, lng: 77.6412 };

    const hubCoords = {
      lat: Number((destCoords.lat - 0.0085).toFixed(5)),
      lng: Number((destCoords.lng - 0.0105).toFixed(5)),
    };

    const routeKm = routeMetrics
      ? (routeMetrics.distanceMeters / 1000).toFixed(2)
      : '1.30';
    const routeMins = routeMetrics
      ? Math.max(2, Math.round(routeMetrics.durationMillis / 60000))
      : 6;

    const dropLabel = hasLiveGps
      ? `${liveGps.lat!.toFixed(5)}°, ${liveGps.lng!.toFixed(5)}° (±${Math.round(liveGps.accuracy ?? 0)}m live accuracy)`
      : permissions.sharedCoords
        ? `${permissions.sharedCoords.lat.toFixed(5)}°, ${permissions.sharedCoords.lng.toFixed(5)}° (${order.address.label})`
        : `${order.address.street}, ${order.address.apt}`;

    const speedText =
      hasLiveGps && liveGps.speedMps !== null
        ? ` · Device speed ${(liveGps.speedMps * 3.6).toFixed(1)} km/h`
        : '';

    return [
      {
        id: 'loc-kitchen',
        title: "Domino's Dispatch Kitchen Hub (Origin)",
        detail: `${hubCoords.lat.toFixed(5)}°, ${hubCoords.lng.toFixed(5)}° · Stone Hearth Dispatch Bay`,
        time: order.placedAt,
        status: 'completed',
        meta: '0.00 km',
      },
      {
        id: 'loc-transit',
        title:
          order.stage >= 3
            ? 'Rider Telemetry: Active Road Corridor'
            : 'Road Route Locked via Google Routes API',
        detail:
          order.stage >= 3
            ? `Alex Johnson en route · Est. ${routeMins} min drive (${routeKm} km corridor).`
            : `Thermal bag pre-warmed · Computed ${routeKm} km driving route (${routeMins} mins).`,
        time: order.stage >= 3 ? 'Live Route' : 'Standby',
        status:
          order.stage > 3 ? 'completed' : order.stage === 3 ? 'active' : 'pending',
        meta: `${routeKm} km · ${routeMins} min`,
      },
      {
        id: 'loc-dest',
        title: hasLiveGps
          ? 'Your Live Connected GPS Receiver'
          : permissions.location === 'granted'
            ? 'Your Shared Drop-Off Pin'
            : 'Saved Delivery Destination',
        detail: `${dropLabel}${speedText}`,
        time: hasLiveGps
          ? liveGps.updatedAt ?? 'Live'
          : order.stage === 4
            ? 'Arrived'
            : `ETA ${order.estArrival}`,
        status: hasLiveGps || order.stage === 4 ? 'completed' : 'info',
        meta: hasLiveGps
          ? `Real GPS Stream`
          : permissions.location === 'granted'
            ? 'GPS Verified'
            : 'Address Only',
      },
    ];
  }, [order, permissions, liveGps, routeMetrics]);

  const handleShare = () => {
    setShareToast(`Live tracking link for #${order.orderId} copied to clipboard`);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setTimeout(() => setShareToast(''), 2500);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatDraft.trim()) return;
    const text = chatDraft.trim();
    setChatMessages((prev) => [
      ...prev,
      { sender: 'user', text, time: 'Just now' },
    ]);
    setChatDraft('');
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'rider',
          text: 'Got it, thanks! See you very soon.',
          time: 'Just now',
        },
      ]);
    }, 800);
  };

  const totalItemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);
  const currentFeedList =
    activeFeedTab === 'status'
      ? statusFeed
      : activeFeedTab === 'payment'
        ? paymentFeed
        : locationFeed;

  return (
    <div className="px-4 md:px-6 pt-3 pb-28 md:pb-14">
      {/* Top Tracking Header */}
      <div className="flex items-center justify-between py-2 mb-2 gap-2 flex-wrap">
        <div>
          <div className="flex items-center gap-1.5">
            {order.stage < 4 && (
              <span className="inline-flex w-2 h-2 rounded-full bg-[#bb0027] dark:bg-[#d6042f] animate-pulse" />
            )}
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#bb0027] dark:text-[#d6042f]">
              {order.stage === 4 ? 'Order Completed' : 'Live Order Status'}
            </span>
          </div>
          <h1 className="text-xl font-extrabold text-[#141b2b] dark:text-[#dfe2f1] tabular-nums">
            Order #{order.orderId}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {order.stage < 4 && (
            <button
              type="button"
              onClick={onAdvanceStage}
              className="px-3 py-2 rounded-full bg-[#f1f3ff] dark:bg-[#1E293B] border border-transparent dark:border-[#313540] text-xs font-bold text-[#004b6e] dark:text-[#8cceff] hover:bg-[#e1e8fd] dark:hover:bg-[#262a35] transition-colors whitespace-nowrap"
            >
              Simulate Next Stage
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveModal('help')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#e1e8fd] dark:bg-[#262a35] border border-transparent dark:border-[#313540] text-[#004b6e] dark:text-[#8cceff] hover:bg-[#dce2f7] dark:hover:bg-[#313540] transition-colors min-h-[40px] whitespace-nowrap"
          >
            <Headphones className="w-4 h-4" />
            <span className="text-xs font-bold">Help</span>
          </button>
        </div>
      </div>

      {shareToast && (
        <div className="mb-3 px-4 py-2.5 rounded-xl bg-[#006c47] dark:bg-emerald-950 text-white dark:text-emerald-300 text-xs font-semibold flex items-center justify-between">
          <span>{shareToast}</span>
          <button type="button" onClick={() => setShareToast('')}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Hero Countdown + Kitchen Tracker + Live Post-Order Feeds */}
        <div className="lg:col-span-7 space-y-4">
          {/* Hero Estimated Delivery Card */}
          <section className="rounded-xl bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#313540]/60 p-4 shadow-md">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#e1e8fd] dark:bg-[#1E293B] text-[#006491] dark:text-[#8cceff] mb-2">
                  <span className="w-2 h-2 rounded-full bg-[#e51a38] dark:bg-[#d6042f]" />
                  <span className="text-[11px] font-bold">
                    {order.stage === 4
                      ? 'Delivered'
                      : `Est. Arrival ${order.estArrival}`}
                  </span>
                </div>

                <div className="flex items-baseline gap-1 tabular-nums">
                  <span className="text-4xl font-extrabold text-[#141b2b] dark:text-white tracking-tight">
                    {minsFormatted}
                  </span>
                  <span className="text-4xl font-extrabold text-[#141b2b] dark:text-white">
                    :
                  </span>
                  <span className="text-4xl font-extrabold text-[#141b2b] dark:text-white tracking-tight">
                    {secsFormatted}
                  </span>
                  <span className="text-sm text-[#40484e] dark:text-[#94A3B8] ml-1.5 font-semibold">
                    {order.stage === 4 ? 'arrived' : 'mins left'}
                  </span>
                </div>
                <p className="text-sm text-[#40484e] dark:text-[#94A3B8] mt-1">
                  {stageSubtitle}
                </p>
              </div>

              <div className="w-14 h-14 rounded-full bg-[#e1e8fd] dark:bg-[#1E293B] border border-transparent dark:border-[#d6042f]/30 flex items-center justify-center shrink-0 shadow-sm">
                <Pizza className="w-7 h-7 text-[#bb0027] dark:text-[#d6042f]" />
              </div>
            </div>

            <div className="mt-4 pt-2">
              <div className="w-full bg-[#dce2f7] dark:bg-[#0a0e18] rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-[#006491] dark:bg-gradient-to-r dark:from-[#0078ae] dark:to-[#8cceff] h-full rounded-full transition-all duration-500"
                  style={{ width: `${stageProgressPct}%` }}
                />
              </div>
              <div className="flex justify-between items-center mt-2 text-[11px] font-bold">
                <span className="text-[#006491] dark:text-[#8cceff] tabular-nums">
                  Stage {order.stage} of 4
                </span>
                <span className="text-[#40484e] dark:text-[#94A3B8]">
                  Hot &amp; Crisp Promise
                </span>
              </div>
            </div>
          </section>

          {/* Post-Order Feeds: Status Feed, Payment Feed, Location Feed */}
          <section className="rounded-xl bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#313540]/60 p-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-bold text-[#141b2b] dark:text-[#dfe2f1]">
                  Live Order Feeds
                </h2>
                <p className="text-xs text-[#40484e] dark:text-[#94A3B8]">
                  Real-time updates for status, payment &amp; delivery GPS
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-black/5 dark:border-[#2A3347]">
                {(
                  [
                    { id: 'status', label: 'Status Feed', icon: Activity },
                    { id: 'payment', label: 'Payment Feed', icon: CreditCard },
                    { id: 'location', label: 'Location Feed', icon: MapPin },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = activeFeedTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveFeedTab(tab.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white dark:bg-[#1E293B] text-[#004b6e] dark:text-[#8cceff] shadow-xs'
                          : 'text-[#40484e] dark:text-[#94A3B8] hover:text-[#141b2b] dark:hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Post-Order Online Payment Prompt Banner */}
            {canPayOnlineNow && (
              <div className="mb-3.5 p-3.5 rounded-xl bg-amber-50/90 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-500/40 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-amber-900 dark:text-amber-300">
                    {isPendingOnline
                      ? `Order Confirmed · Complete Online Payment (${formatINR(order.total)})`
                      : `Switch COD to Instant Online Pay (${formatINR(order.total)})`}
                  </p>
                  <p className="text-[11px] text-amber-800/90 dark:text-amber-200/80 mt-0.5">
                    Pay via GPay / PhonePe UPI, RuPay / Visa Card, or NetBanking
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenOnlinePayment}
                  className="px-4 py-2 rounded-full bg-[#006c47] hover:bg-[#005135] dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-xs font-extrabold shrink-0 whitespace-nowrap shadow-xs transition-colors"
                >
                  Pay Online Now
                </button>
              </div>
            )}

            {/* Feed Items List */}
            <div className="space-y-2.5">
              {currentFeedList.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-transparent dark:border-[#2A3347] flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        item.status === 'completed'
                          ? 'bg-[#006c47] dark:bg-emerald-500 text-white dark:text-slate-950'
                          : item.status === 'active'
                            ? 'bg-[#bb0027] dark:bg-[#d6042f] text-white'
                            : item.status === 'info'
                              ? 'bg-[#006491] dark:bg-[#8cceff] text-white dark:text-[#00344e]'
                              : 'bg-[#dce2f7] dark:bg-[#1E293B] text-[#40484e] dark:text-[#94A3B8]'
                      }`}
                    >
                      {item.status === 'completed' ? (
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      ) : activeFeedTab === 'payment' ? (
                        <CreditCard className="w-3.5 h-3.5" />
                      ) : activeFeedTab === 'location' ? (
                        <Navigation className="w-3.5 h-3.5" />
                      ) : (
                        <Activity className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#141b2b] dark:text-[#F8FAFC]">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#40484e] dark:text-[#94A3B8] mt-0.5 leading-relaxed">
                        {item.detail}
                      </p>
                      {item.meta && (
                        <p className="text-[11px] font-semibold text-[#004b6e] dark:text-[#8cceff] mt-1 tabular-nums">
                          {item.meta}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-[#40484e] dark:text-[#94A3B8] shrink-0 tabular-nums">
                    {item.time}
                  </span>
                </div>
              ))}
            </div>

            {/* Interactive Payment Tip Action inside Payment Feed */}
            {activeFeedTab === 'payment' && (
              <div className="mt-3 p-3 rounded-xl bg-[#e1e8fd]/60 dark:bg-[#1E293B] border border-black/5 dark:border-[#2A3347] flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs">
                  <p className="font-bold text-[#141b2b] dark:text-[#F8FAFC]">
                    Add Rider Tip for Alex
                  </p>
                  <p className="text-[#40484e] dark:text-[#94A3B8]">
                    {currentTip > 0
                      ? `Current tip: ${formatINR(currentTip)}`
                      : '100% goes to your delivery valet'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  {[20, 50].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => onAddRiderTip(order.orderId, amt)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold tabular-nums transition-colors ${
                        currentTip === amt
                          ? 'bg-[#006c47] dark:bg-emerald-500 text-white dark:text-slate-950'
                          : 'bg-white dark:bg-[#0B0F19] text-[#004b6e] dark:text-[#8cceff] border border-black/10 dark:border-[#2A3347]'
                      }`}
                    >
                      +{formatINR(amt)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Real GPS Connect Prompt inside Location Feed */}
            {activeFeedTab === 'location' && (
              <div className="mt-3 p-3 rounded-xl bg-[#e1e8fd]/60 dark:bg-[#1E293B] border border-black/5 dark:border-[#2A3347] flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs min-w-0">
                  <p className="font-bold text-[#141b2b] dark:text-[#F8FAFC]">
                    {liveGps.status === 'connected'
                      ? 'Real Browser GPS Stream Active'
                      : 'Connect Real GPS to Delivery Tracker'}
                  </p>
                  <p className="text-[#40484e] dark:text-[#94A3B8]">
                    {liveGps.status === 'connected' && liveGps.lat !== null && liveGps.lng !== null
                      ? `Tracking ${liveGps.lat.toFixed(5)}°, ${liveGps.lng.toFixed(5)}° (±${Math.round(liveGps.accuracy ?? 0)}m)`
                      : 'Stream your live device coordinates directly onto Google Maps.'}
                  </p>
                </div>
                {liveGps.status === 'connected' ? (
                  <button
                    type="button"
                    onClick={onDisconnectGps}
                    className="px-3 py-2 rounded-lg bg-white dark:bg-[#0B0F19] border border-black/10 dark:border-[#2A3347] text-[#40484e] dark:text-[#CBD5E1] text-xs font-bold shrink-0 whitespace-nowrap"
                  >
                    Pause GPS
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onConnectGps}
                    className="px-3 py-2 rounded-lg bg-[#006491] dark:bg-[#8cceff] text-white dark:text-[#00344e] text-xs font-bold shrink-0 whitespace-nowrap"
                  >
                    {liveGps.status === 'connecting'
                      ? 'Connecting GPS...'
                      : 'Connect Real GPS'}
                  </button>
                )}
              </div>
            )}
          </section>

          {/* Kitchen Tracker Timeline */}
          <section className="rounded-xl bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#313540]/60 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[#141b2b] dark:text-[#dfe2f1]">
                Kitchen Tracker
              </h2>
              <span className="text-[11px] font-bold text-[#004b6e] dark:text-[#8cceff]">
                Real-Time
              </span>
            </div>

            <div className="relative pl-8 space-y-6">
              <div className="absolute left-[13px] top-3 bottom-4 w-0.5 bg-[#dce2f7] dark:bg-[#313540]/70" />

              {/* Step 1: Order Placed */}
              <div className="relative flex items-start">
                <div
                  className={`absolute -left-8 top-0.5 w-7 h-7 rounded-full flex items-center justify-center shadow-sm ${
                    order.stage >= 1
                      ? 'bg-[#006491] dark:bg-[#0078ae] text-white'
                      : 'bg-[#e1e8fd] dark:bg-[#262a35] text-[#40484e]'
                  }`}
                >
                  <Check className="w-4 h-4 stroke-[2.5]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#141b2b] dark:text-[#dfe2f1]">
                      Order Placed
                    </span>
                    <span className="text-xs text-[#40484e] dark:text-[#94A3B8] tabular-nums">
                      {order.placedAt}
                    </span>
                  </div>
                  <p className="text-xs text-[#40484e] dark:text-[#94A3B8] mt-0.5">
                    Order verified &amp; sent to oven master
                  </p>
                </div>
              </div>

              {/* Step 2: Preparing Your Pizza */}
              <div
                className={`relative flex items-start ${
                  order.stage < 2 ? 'opacity-55' : ''
                }`}
              >
                <div
                  className={`absolute -left-8 top-0.5 w-7 h-7 rounded-full flex items-center justify-center shadow-sm ${
                    order.stage > 2
                      ? 'bg-[#006491] dark:bg-[#0078ae] text-white'
                      : order.stage === 2
                        ? 'bg-[#bb0027] dark:bg-[#d6042f] text-white'
                        : 'bg-[#e1e8fd] dark:bg-[#262a35] text-[#40484e] dark:text-[#94A3B8]'
                  }`}
                >
                  {order.stage > 2 ? (
                    <Check className="w-4 h-4 stroke-[2.5]" />
                  ) : (
                    <ChefHat className="w-4 h-4" />
                  )}
                </div>
                <div
                  className={`flex-1 min-w-0 rounded-xl ${
                    order.stage === 2
                      ? 'bg-[#f1f3ff] dark:bg-[#1E293B] border border-transparent dark:border-[#d6042f]/40 p-3 shadow-xs'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#141b2b] dark:text-white">
                        Preparing Your Pizza
                      </span>
                      {order.stage === 2 && (
                        <span className="px-1.5 py-0.5 rounded bg-[#ffdad8] dark:bg-[#d6042f] text-[#410007] dark:text-white text-[10px] font-extrabold">
                          NOW
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-semibold text-[#bb0027] dark:text-[#ffb3b1] tabular-nums">
                      6:21 PM
                    </span>
                  </div>
                  <p className="text-xs text-[#40484e] dark:text-[#bfc7d0] mt-1 leading-relaxed">
                    Chef Marco has handcrafted your {order.items[0]?.name || 'pizza'} and placed it in the stone hearth oven.
                  </p>
                  {order.stage === 2 && (
                    <div className="mt-2.5 flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full overflow-hidden bg-[#e1e8fd] dark:bg-[#262a35] shrink-0">
                        <ImageWithFallback
                          src={BRAND_ASSETS.chefMarco}
                          alt="Chef Marco V."
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-bold text-[#141b2b] dark:text-[#dfe2f1]">
                          Chef Marco V.
                        </p>
                        <p className="text-[11px] text-[#40484e] dark:text-[#94A3B8]">
                          Artisan Baker · Station 4
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Step 3: Out for Delivery */}
              <div
                className={`relative flex items-start ${
                  order.stage < 3 ? 'opacity-65' : ''
                }`}
              >
                <div
                  className={`absolute -left-8 top-0.5 w-7 h-7 rounded-full flex items-center justify-center ${
                    order.stage > 3
                      ? 'bg-[#006491] dark:bg-[#0078ae] text-white'
                      : order.stage === 3
                        ? 'bg-[#bb0027] dark:bg-[#d6042f] text-white'
                        : 'bg-[#e1e8fd] dark:bg-[#262a35] text-[#40484e] dark:text-[#94A3B8]'
                  }`}
                >
                  {order.stage > 3 ? (
                    <Check className="w-4 h-4 stroke-[2.5]" />
                  ) : (
                    <Bike className="w-4 h-4" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#141b2b] dark:text-[#dfe2f1]">
                        Out for Delivery
                      </span>
                      {order.stage === 3 && (
                        <span className="px-1.5 py-0.5 rounded bg-[#ffdad8] dark:bg-[#d6042f] text-[#410007] dark:text-white text-[10px] font-extrabold">
                          NOW
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-[#40484e] dark:text-[#94A3B8] tabular-nums">
                      Est. {order.estArrival}
                    </span>
                  </div>
                  <p className="text-xs text-[#40484e] dark:text-[#94A3B8] mt-0.5">
                    Dispatched in insulated thermal bag
                  </p>
                </div>
              </div>

              {/* Step 4: Delivered */}
              <div
                className={`relative flex items-start ${
                  order.stage < 4 ? 'opacity-50' : ''
                }`}
              >
                <div
                  className={`absolute -left-8 top-0.5 w-7 h-7 rounded-full flex items-center justify-center ${
                    order.stage === 4
                      ? 'bg-[#006c47] dark:bg-emerald-500 text-white dark:text-slate-950'
                      : 'bg-[#e1e8fd] dark:bg-[#262a35] text-[#40484e] dark:text-[#94A3B8]'
                  }`}
                >
                  <Home className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#141b2b] dark:text-[#dfe2f1]">
                      Delivered Hot &amp; Fresh
                    </span>
                    <span className="text-xs text-[#40484e] dark:text-[#94A3B8] tabular-nums">
                      {order.stage === 4 ? 'Delivered' : `Est. ${order.estArrival}`}
                    </span>
                  </div>
                  <p className="text-xs text-[#40484e] dark:text-[#94A3B8] mt-0.5">
                    {order.noContact
                      ? 'Contactless delivery at your doorstep'
                      : 'Handed directly to you'}
                  </p>
                </div>
              </div>
            </div>

            {order.stage === 4 && (
              <button
                type="button"
                onClick={onOrderAgain}
                className="mt-5 w-full py-2.5 rounded-full bg-[#006491] dark:bg-[#0078ae] text-white text-sm font-bold"
              >
                Order Again
              </button>
            )}
          </section>
        </div>

        {/* Right Column: Delivery Valet Map + Permissions & Contact + Order Summary */}
        <div className="lg:col-span-5 space-y-4">
          {/* Delivery Valet & Live Map */}
          <section className="rounded-xl bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#313540]/60 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <Bike className="w-5 h-5 text-[#006491] dark:text-[#8cceff]" />
                <h2 className="text-base font-bold text-[#141b2b] dark:text-[#dfe2f1]">
                  Delivery Valet
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 text-xs text-[#006c47] dark:text-[#4edea3] font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>Safe Delivery</span>
              </span>
            </div>

            {/* Real Interactive Google Map + Live Browser GPS */}
            <LiveDeliveryMap
              orderId={order.orderId}
              stage={order.stage}
              addressLabel={order.address.label}
              addressStreet={`${order.address.street}, ${order.address.apt}`}
              fallbackCoords={permissions.sharedCoords ?? order.address.coords}
              liveGps={liveGps}
              isDark={isDark}
              onConnectGps={onConnectGps}
              onDisconnectGps={onDisconnectGps}
              onRouteMetricsChange={setRouteMetrics}
            />

            {/* Rider Info */}
            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative shrink-0">
                  <div className="w-12 h-12 rounded-full overflow-hidden ring-2 ring-[#e1e8fd] dark:ring-[#313540]">
                    <ImageWithFallback
                      src={BRAND_ASSETS.riderAlex}
                      alt="Alex Johnson"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-[#005135] dark:bg-[#008158] text-white rounded-full flex items-center justify-center text-[10px] font-bold tabular-nums">
                    4.9
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#141b2b] dark:text-[#dfe2f1] truncate">
                    Alex Johnson
                  </p>
                  <p className="text-xs text-[#40484e] dark:text-[#94A3B8] truncate">
                    Electric Scooter · 1,200+ runs
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveModal('call')}
                  aria-label="Call Rider"
                  className="w-11 h-11 rounded-full bg-[#e1e8fd] dark:bg-[#262a35] text-[#004b6e] dark:text-[#8cceff] hover:bg-[#dce2f7] dark:hover:bg-[#313540] flex items-center justify-center transition-transform active:scale-95"
                >
                  <Phone className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal('chat')}
                  aria-label="Chat with Rider"
                  className="w-11 h-11 rounded-full bg-[#006491] dark:bg-[#0078ae] text-white flex items-center justify-center shadow-sm transition-transform active:scale-95"
                >
                  <MessageSquare className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>

          {/* Permissions & Contact Details Card */}
          <section className="rounded-xl bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#313540]/60 p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-[#006491] dark:text-[#8cceff]" />
                <h2 className="text-base font-bold text-[#141b2b] dark:text-[#dfe2f1]">
                  Permissions &amp; Contact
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

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-transparent dark:border-[#2A3347]">
                <span className="text-[#40484e] dark:text-[#94A3B8] flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  <span>Location</span>
                </span>
                <p
                  className={`font-bold mt-1 ${
                    permissions.location === 'granted'
                      ? 'text-[#006c47] dark:text-emerald-400'
                      : permissions.location === 'denied'
                        ? 'text-[#bb0027] dark:text-[#ff6b81]'
                        : 'text-[#b45309] dark:text-amber-400'
                  }`}
                >
                  {permissions.location === 'granted'
                    ? 'Allowed'
                    : permissions.location === 'denied'
                      ? 'Denied'
                      : 'Ask Now'}
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-transparent dark:border-[#2A3347]">
                <span className="text-[#40484e] dark:text-[#94A3B8] flex items-center gap-1">
                  <Camera className="w-3 h-3" />
                  <span>Camera</span>
                </span>
                <p
                  className={`font-bold mt-1 ${
                    permissions.camera === 'granted'
                      ? 'text-[#006c47] dark:text-emerald-400'
                      : permissions.camera === 'denied'
                        ? 'text-[#bb0027] dark:text-[#ff6b81]'
                        : 'text-[#b45309] dark:text-amber-400'
                  }`}
                >
                  {permissions.camera === 'granted'
                    ? 'Allowed'
                    : permissions.camera === 'denied'
                      ? 'Denied'
                      : 'Ask Now'}
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-transparent dark:border-[#2A3347]">
                <span className="text-[#40484e] dark:text-[#94A3B8] flex items-center gap-1">
                  <Bell className="w-3 h-3" />
                  <span>Alerts</span>
                </span>
                <p
                  className={`font-bold mt-1 ${
                    permissions.notifications === 'granted'
                      ? 'text-[#006491] dark:text-[#8cceff]'
                      : 'text-[#40484e] dark:text-[#94A3B8]'
                  }`}
                >
                  {permissions.notifications === 'granted'
                    ? 'Active'
                    : permissions.notifications === 'denied'
                      ? 'Muted'
                      : 'Pending'}
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-transparent dark:border-[#2A3347]">
                <span className="text-[#40484e] dark:text-[#94A3B8] flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  <span>Rider Call</span>
                </span>
                <p className="font-bold mt-1 text-[#141b2b] dark:text-[#F8FAFC]">
                  {permissions.riderContact ? 'Allowed' : 'No Call'}
                </p>
              </div>
            </div>

            {permissions.doorstepPhotoDataUrl && (
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-black/5 dark:border-[#2A3347]">
                <img
                  src={permissions.doorstepPhotoDataUrl}
                  alt="Doorstep drop-off landmark"
                  className="w-14 h-14 rounded-lg object-cover shrink-0 border border-black/10 dark:border-[#313540]"
                />
                <div className="min-w-0 text-xs">
                  <p className="font-bold text-[#006c47] dark:text-emerald-400">
                    Doorstep Photo Attached
                  </p>
                  <p className="text-[#40484e] dark:text-[#94A3B8] truncate">
                    Shared with rider Alex for accurate gate drop-off
                  </p>
                </div>
              </div>
            )}

            <div className="p-3 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-transparent dark:border-[#2A3347] text-xs space-y-1">
              <div className="flex justify-between gap-2">
                <span className="text-[#40484e] dark:text-[#94A3B8]">Recipient</span>
                <span className="font-bold text-[#141b2b] dark:text-[#F8FAFC] truncate">
                  {contactDetails.name}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#40484e] dark:text-[#94A3B8]">Mobile</span>
                <span className="font-semibold text-[#141b2b] dark:text-[#F8FAFC] tabular-nums">
                  {contactDetails.phone}
                </span>
              </div>
              {contactDetails.alternatePhone && (
                <div className="flex justify-between gap-2">
                  <span className="text-[#40484e] dark:text-[#94A3B8]">Alternate Phone</span>
                  <span className="font-semibold text-[#141b2b] dark:text-[#F8FAFC] tabular-nums">
                    {contactDetails.alternatePhone}
                  </span>
                </div>
              )}
              {contactDetails.email && (
                <div className="flex justify-between gap-2">
                  <span className="text-[#40484e] dark:text-[#94A3B8]">Receipt Email</span>
                  <span className="font-semibold text-[#141b2b] dark:text-[#F8FAFC] truncate">
                    {contactDetails.email}
                  </span>
                </div>
              )}
              {contactDetails.deliveryNote && (
                <div className="flex justify-between gap-2 pt-1 border-t border-black/5 dark:border-[#2A3347]">
                  <span className="text-[#40484e] dark:text-[#94A3B8] shrink-0">Landmark Note</span>
                  <span className="font-medium text-[#141b2b] dark:text-[#F8FAFC] text-right">
                    {contactDetails.deliveryNote}
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenPermissionsModal}
              className="w-full min-h-[42px] py-2 px-4 rounded-full bg-[#e1e8fd] dark:bg-[#1E293B] border border-transparent dark:border-[#313540] text-xs font-bold text-[#004b6e] dark:text-[#8cceff] hover:bg-[#dce2f7] dark:hover:bg-[#262a35] transition-colors"
            >
              Confirm Camera, GPS &amp; Contact Details
            </button>
          </section>

          {/* Order Summary Accordion */}
          <section className="rounded-xl bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#313540]/60 p-4 shadow-sm">
            <button
              type="button"
              onClick={() => setSummaryOpen((v) => !v)}
              className="w-full flex items-center justify-between min-h-[40px] text-left"
            >
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#004b6e] dark:text-[#8cceff]" />
                <span className="text-base font-bold text-[#141b2b] dark:text-[#dfe2f1] tabular-nums">
                  Order Summary ({totalItemCount}{' '}
                  {totalItemCount === 1 ? 'item' : 'items'})
                </span>
              </div>
              <ChevronDown
                className={`w-5 h-5 text-[#40484e] dark:text-[#94A3B8] transition-transform ${
                  summaryOpen ? 'rotate-0' : '-rotate-90'
                }`}
              />
            </button>

            {summaryOpen && (
              <div className="pt-3 space-y-3">
                {order.items.map((item) => {
                  const subParts = [
                    item.sizeLabel,
                    item.crustLabel,
                    `× ${item.quantity}`,
                  ].filter(Boolean);
                  return (
                    <div
                      key={item.cartItemId}
                      className="flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <DietBadge diet={item.diet} size="sm" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#141b2b] dark:text-[#dfe2f1] truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-[#40484e] dark:text-[#94A3B8] truncate">
                            {subParts.join(' · ')}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-[#141b2b] dark:text-white tabular-nums shrink-0">
                        {formatINR(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  );
                })}

                <div className="pt-3 mt-2 bg-[#f1f3ff] dark:bg-[#1E293B] border border-transparent dark:border-[#313540]/60 p-3 rounded-xl space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#40484e] dark:text-[#94A3B8]">
                    <span>Subtotal</span>
                    <span className="font-semibold text-[#141b2b] dark:text-[#dfe2f1] tabular-nums">
                      {formatINR(order.subtotal)}
                    </span>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-[#005135] dark:text-[#4edea3] font-semibold">
                      <span>Promo Savings</span>
                      <span className="tabular-nums">
                        -{formatINR(order.discount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#40484e] dark:text-[#94A3B8]">
                    <span>Delivery Fee (30-min guarantee)</span>
                    <span className="text-[#005135] dark:text-[#4edea3] font-bold">
                      {order.deliveryFee === 0
                        ? 'FREE'
                        : formatINR(order.deliveryFee)}
                    </span>
                  </div>
                  {order.taxes > 0 && (
                    <div className="flex justify-between text-[#40484e] dark:text-[#94A3B8]">
                      <span>GST (5%) &amp; Packing</span>
                      <span className="tabular-nums text-[#141b2b] dark:text-[#dfe2f1]">
                        {formatINR(order.taxes)}
                      </span>
                    </div>
                  )}
                  {currentTip > 0 && (
                    <div className="flex justify-between text-[#005135] dark:text-[#4edea3] font-semibold">
                      <span>Rider Tip</span>
                      <span className="tabular-nums">
                        +{formatINR(currentTip)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-1.5 border-t border-black/5 dark:border-[#313540] text-sm font-bold text-[#141b2b] dark:text-[#dfe2f1]">
                    <span>
                      {isPendingOnline
                        ? 'Due via Online Payment'
                        : isCod
                          ? 'Due via Cash on Delivery'
                          : `Total Paid via ${order.paymentMethod}`}
                    </span>
                    <span className="text-lg font-extrabold text-[#004b6e] dark:text-[#8cceff] tabular-nums">
                      {formatINR(order.total)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {canPayOnlineNow && (
              <button
                type="button"
                onClick={onOpenOnlinePayment}
                className="mt-3 w-full min-h-[44px] py-2.5 px-4 rounded-full bg-[#006c47] hover:bg-[#005135] dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-xs font-extrabold flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <CreditCard className="w-4 h-4" />
                <span>Pay Online Now · {formatINR(order.total)}</span>
              </button>
            )}

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setActiveModal('invoice')}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[#e1e8fd] dark:bg-[#262a35] border border-transparent dark:border-[#313540] text-[#004b6e] dark:text-[#8cceff] hover:bg-[#dce2f7] dark:hover:bg-[#313540] transition-colors min-h-[44px] text-xs font-bold"
              >
                <Receipt className="w-4 h-4" />
                <span>Invoice</span>
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[#e1e8fd] dark:bg-[#262a35] border border-transparent dark:border-[#313540] text-[#004b6e] dark:text-[#8cceff] hover:bg-[#dce2f7] dark:hover:bg-[#313540] transition-colors min-h-[44px] text-xs font-bold"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Track</span>
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Interactive Modals: Chat, Call, Help, Invoice */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full sm:max-w-md bg-white dark:bg-[#171B26] border-t sm:border border-black/10 dark:border-[#313540] rounded-t-3xl sm:rounded-2xl p-5 shadow-2xl animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#141b2b] dark:text-[#dfe2f1]">
                {activeModal === 'chat' && 'Chat with Alex Johnson'}
                {activeModal === 'call' && 'Calling Delivery Valet'}
                {activeModal === 'help' && 'Order Support'}
                {activeModal === 'invoice' && `Receipt #${order.orderId}`}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-9 h-9 rounded-full bg-[#f1f3ff] dark:bg-[#262a35] flex items-center justify-center text-[#141b2b] dark:text-[#dfe2f1]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeModal === 'chat' && (
              <div className="space-y-3">
                <div className="max-h-60 overflow-y-auto space-y-2 p-2 bg-[#f1f3ff] dark:bg-[#0B0F19] rounded-xl">
                  {chatMessages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`p-2.5 rounded-xl text-xs max-w-[85%] ${
                        m.sender === 'user'
                          ? 'ml-auto bg-[#006491] text-white'
                          : 'bg-white dark:bg-[#1E293B] text-[#141b2b] dark:text-[#dfe2f1]'
                      }`}
                    >
                      <p>{m.text}</p>
                      <span className="text-[10px] opacity-70 block mt-1">
                        {m.time}
                      </span>
                    </div>
                  ))}
                </div>
                <form onSubmit={handleSendChat} className="flex gap-2">
                  <input
                    type="text"
                    value={chatDraft}
                    onChange={(e) => setChatDraft(e.target.value)}
                    placeholder="Message Alex..."
                    className="flex-1 px-3 py-2.5 rounded-full bg-[#f1f3ff] dark:bg-[#0B0F19] text-sm text-[#141b2b] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#006491]"
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    className="w-10 h-10 rounded-full bg-[#006491] dark:bg-[#0078ae] text-white flex items-center justify-center shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}

            {activeModal === 'call' && (
              <div className="text-center py-4 space-y-3">
                <div className="w-16 h-16 rounded-full mx-auto overflow-hidden ring-4 ring-[#c9e6ff] dark:ring-[#0078ae]/40">
                  <ImageWithFallback
                    src={BRAND_ASSETS.riderAlex}
                    alt="Alex Johnson"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-sm font-bold text-[#141b2b] dark:text-white">
                  Connecting masked call to Alex Johnson...
                </p>
                <p className="text-xs text-[#40484e] dark:text-[#94A3B8]">
                  Your personal phone number ({contactDetails.phone}) remains private.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-6 py-2.5 rounded-full bg-[#bb0027] text-white text-sm font-bold"
                >
                  End Call
                </button>
              </div>
            )}

            {activeModal === 'help' && (
              <div className="space-y-2.5 text-sm">
                <p className="text-xs text-[#40484e] dark:text-[#94A3B8]">
                  Need assistance with Order #{order.orderId}?
                </p>
                {[
                  'Modify delivery instructions',
                  'Report missing or incorrect item',
                  '30-Minute Delivery Guarantee inquiry',
                ].map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => {
                      setActiveModal(null);
                      setShareToast(`Support ticket opened for: ${topic}`);
                      setTimeout(() => setShareToast(''), 2500);
                    }}
                    className="w-full text-left p-3 rounded-xl bg-[#f1f3ff] dark:bg-[#1E293B] hover:bg-[#e1e8fd] dark:hover:bg-[#262a35] text-xs font-semibold text-[#141b2b] dark:text-white"
                  >
                    {topic}
                  </button>
                ))}
              </div>
            )}

            {activeModal === 'invoice' && (
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-[#40484e] dark:text-[#94A3B8]">Store</span>
                    <span className="font-semibold text-[#141b2b] dark:text-white">
                      Domino&apos;s Indiranagar Kitchen
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#40484e] dark:text-[#94A3B8]">Reference</span>
                    <span className="font-semibold text-[#141b2b] dark:text-white tabular-nums">
                      {paymentRef}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#40484e] dark:text-[#94A3B8]">Placed At</span>
                    <span className="font-semibold text-[#141b2b] dark:text-white">
                      {order.placedAt}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#40484e] dark:text-[#94A3B8]">Total</span>
                    <span className="font-bold text-[#006491] dark:text-[#8cceff] tabular-nums">
                      {formatINR(order.total)} ({order.paymentMethod})
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="w-full py-2.5 rounded-full bg-[#006491] dark:bg-[#0078ae] text-white font-bold"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
