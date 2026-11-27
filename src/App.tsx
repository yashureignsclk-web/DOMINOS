import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActiveTab,
  CartItem,
  LiveGpsState,
  MenuItem,
  OrderContactDetails,
  OrderMode,
  OrderPermissions,
  SavedAddress,
  TrackedOrder,
  UserProfile,
} from './types';
import {
  BRAND_ASSETS,
  INITIAL_CART_ITEMS,
  INITIAL_TRACKED_ORDER,
  MENU_ITEMS,
  PROMO_CODES,
  SAVED_ADDRESSES,
} from './data/menuData';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { HomeMenuView } from './components/HomeMenuView';
import { DealsView } from './components/DealsView';
import { CartCheckoutView } from './components/CartCheckoutView';
import { LiveTrackerView } from './components/LiveTrackerView';
import { PizzaCustomizerModal } from './components/PizzaCustomizerModal';
import { AddressModal } from './components/AddressModal';
import { AuthProfileModal } from './components/AuthProfileModal';
import { PermissionsContactModal } from './components/PermissionsContactModal';
import { OnlinePaymentModal } from './components/OnlinePaymentModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('menu');
  const [isDark, setIsDark] = useState(false);
  const [orderMode, setOrderMode] = useState<OrderMode>('delivery');

  const [addresses, setAddresses] = useState<SavedAddress[]>(SAVED_ADDRESSES);
  const [selectedAddress, setSelectedAddress] = useState<SavedAddress>(
    SAVED_ADDRESSES[0]
  );

  const [cartItems, setCartItems] = useState<CartItem[]>(INITIAL_CART_ITEMS);
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>('PIZZA50');
  const [noContact, setNoContact] = useState(true);
  const [deliveryInstructions, setDeliveryInstructions] = useState<string[]>([]);

  const [trackedOrder, setTrackedOrder] = useState<TrackedOrder>(
    INITIAL_TRACKED_ORDER
  );

  const [user, setUser] = useState<UserProfile>({
    signedIn: false,
    isGuest: false,
    name: 'Aarav Sharma',
    phone: '+91 98765 43210',
    email: 'aarav.sharma@example.in',
    rewardsPoints: 40,
    avatarUrl: BRAND_ASSETS.userAvatar,
  });

  const [contactDetails, setContactDetails] = useState<OrderContactDetails>(
    INITIAL_TRACKED_ORDER.contactDetails ?? {
      name: 'Aarav Sharma',
      phone: '+91 98765 43210',
      email: 'aarav.sharma@example.in',
      preferredMethod: 'call-on-arrival',
    }
  );

  const [orderPermissions, setOrderPermissions] = useState<OrderPermissions>(
    INITIAL_TRACKED_ORDER.permissions ?? {
      location: 'prompt',
      camera: 'prompt',
      notifications: 'prompt',
      riderContact: true,
    }
  );

  // Modals
  const [customizingMenuItem, setCustomizingMenuItem] = useState<MenuItem | null>(
    null
  );
  const [editingCartItem, setEditingCartItem] = useState<CartItem | null>(null);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [permissionsModalOpen, setPermissionsModalOpen] = useState(false);
  const [onlinePaymentModalOpen, setOnlinePaymentModalOpen] = useState(false);

  // Google Maps Platform Case A runtime quota warning state
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  // Real browser Geolocation GPS stream state
  const gpsWatchIdRef = useRef<number | null>(null);
  const [liveGps, setLiveGps] = useState<LiveGpsState>({
    status: 'idle',
    lat: null,
    lng: null,
    accuracy: null,
    speedMps: null,
    heading: null,
    updatedAt: null,
  });

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
    };
  }, []);

  const stopGpsWatch = useCallback(() => {
    if (
      gpsWatchIdRef.current !== null &&
      typeof navigator !== 'undefined' &&
      navigator.geolocation
    ) {
      navigator.geolocation.clearWatch(gpsWatchIdRef.current);
      gpsWatchIdRef.current = null;
    }
  }, []);

  const handleDisconnectGps = useCallback(() => {
    stopGpsWatch();
    setLiveGps((prev) => ({
      ...prev,
      status: 'idle',
      errorMessage: undefined,
    }));
  }, [stopGpsWatch]);

  const applyGpsPosition = useCallback((pos: GeolocationPosition) => {
    const lat = Number(pos.coords.latitude.toFixed(6));
    const lng = Number(pos.coords.longitude.toFixed(6));
    const updatedAt = new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
    });

    setLiveGps({
      status: 'connected',
      lat,
      lng,
      accuracy: pos.coords.accuracy ?? null,
      speedMps: pos.coords.speed ?? null,
      heading: pos.coords.heading ?? null,
      updatedAt,
    });

    setOrderPermissions((prev) => ({
      ...prev,
      location: 'granted',
      sharedCoords: {
        lat,
        lng,
        label: `${selectedAddress.label} (Live GPS)`,
      },
    }));

    setTrackedOrder((prev) => ({
      ...prev,
      permissions: {
        location: 'granted',
        camera: prev.permissions?.camera ?? 'prompt',
        doorstepPhotoDataUrl: prev.permissions?.doorstepPhotoDataUrl,
        notifications: prev.permissions?.notifications ?? 'prompt',
        riderContact: prev.permissions?.riderContact ?? true,
        sharedCoords: {
          lat,
          lng,
          label: `${prev.address.label} (Live GPS)`,
        },
      },
    }));
  }, [selectedAddress.label]);

  const handleConnectGps = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLiveGps((prev) => ({
        ...prev,
        status: 'unavailable',
        errorMessage: 'Browser geolocation is not supported on this device.',
      }));
      return;
    }

    stopGpsWatch();
    setLiveGps((prev) => ({
      ...prev,
      status: 'connecting',
      errorMessage: undefined,
    }));

    const onError = (err: GeolocationPositionError) => {
      if (err.code === err.PERMISSION_DENIED) {
        stopGpsWatch();
        setLiveGps((prev) => ({
          ...prev,
          status: 'denied',
          errorMessage:
            'Location permission denied. Allow location access in browser settings.',
        }));
      } else {
        setLiveGps((prev) => ({
          ...prev,
          status: prev.lat !== null ? 'connected' : 'unavailable',
          errorMessage:
            'GPS signal weak or unavailable right now. Click Connect to retry.',
        }));
      }
    };

    const options: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 5000,
    };

    navigator.geolocation.getCurrentPosition(applyGpsPosition, onError, options);
    gpsWatchIdRef.current = navigator.geolocation.watchPosition(
      applyGpsPosition,
      onError,
      options
    );
  }, [applyGpsPosition, stopGpsWatch]);

  useEffect(() => {
    return () => {
      stopGpsWatch();
    };
  }, [stopGpsWatch]);

  // Sync `.dark` class on documentElement for Tailwind v4 `@custom-variant dark`
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleQuickAdd = (item: MenuItem) => {
    setCartItems((prev) => {
      const existing = prev.find(
        (ci) => ci.menuItemId === item.id && !ci.customizable
      );
      if (existing) {
        return prev.map((ci) =>
          ci.cartItemId === existing.cartItemId
            ? { ...ci, quantity: ci.quantity + 1 }
            : ci
        );
      }
      const newItem: CartItem = {
        cartItemId: `${item.id}-${Date.now()}`,
        menuItemId: item.id,
        name: item.name,
        image: item.image,
        diet: item.diet,
        unitPrice: item.price,
        quantity: 1,
        customizable: item.customizable,
      };
      return [...prev, newItem];
    });
  };

  const handleUpdateQuantity = (cartItemId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleOpenCustomizerForMenu = (item: MenuItem) => {
    setEditingCartItem(null);
    setCustomizingMenuItem(item);
  };

  const handleOpenCustomizerForCartItem = (cartItem: CartItem) => {
    const menuMatch =
      MENU_ITEMS.find((m) => m.id === cartItem.menuItemId) || MENU_ITEMS[0];
    setEditingCartItem(cartItem);
    setCustomizingMenuItem(menuMatch);
  };

  const handleConfirmCustomizer = (item: CartItem, isEdit: boolean) => {
    if (isEdit) {
      setCartItems((prev) =>
        prev.map((ci) => (ci.cartItemId === item.cartItemId ? item : ci))
      );
    } else {
      setCartItems((prev) => [...prev, item]);
    }
  };

  const handleToggleDeliveryInstruction = (label: string) => {
    setDeliveryInstructions((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]
    );
  };

  const handlePlaceOrder = (summary: {
    subtotal: number;
    discount: number;
    deliveryFee: number;
    taxes: number;
    total: number;
    paymentMethod: string;
  }) => {
    const orderNum = `DOM-${Math.floor(10000 + Math.random() * 89999)}`;
    const now = new Date();
    const etaMins = orderMode === 'delivery' ? 28 : 15;
    const arrival = new Date(now.getTime() + etaMins * 60000);
    const fmtTime = (d: Date) =>
      d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const isCod = summary.paymentMethod === 'Cash on Delivery';
    const isPayAfterConfirm = summary.paymentMethod === 'Pay After Confirm';

    const newTrackedOrder: TrackedOrder = {
      orderId: orderNum,
      customerName: contactDetails.name || (user.signedIn ? user.name : 'Guest Customer'),
      placedAt: fmtTime(now),
      estArrival: fmtTime(arrival),
      remainingSeconds: etaMins * 60,
      stage: 1,
      items: [...cartItems],
      subtotal: summary.subtotal,
      discount: summary.discount,
      deliveryFee: summary.deliveryFee,
      taxes: summary.taxes,
      tipAmount: 0,
      total: summary.total,
      paymentMethod: summary.paymentMethod,
      paymentRef: isPayAfterConfirm
        ? `ORD-${orderNum.replace('DOM-', '')}-CONF`
        : `TXN-${orderNum.replace('DOM-', '')}`,
      paymentStatus: isPayAfterConfirm
        ? 'Pending Online'
        : isCod
          ? 'Pending COD'
          : 'Paid',
      address: selectedAddress,
      mode: orderMode,
      noContact,
      instructions: deliveryInstructions,
      contactDetails: {
        ...contactDetails,
        name: contactDetails.name || user.name,
        phone: contactDetails.phone || user.phone,
        email: contactDetails.email || user.email,
      },
      permissions: {
        ...orderPermissions,
        location:
          liveGps.status === 'connected' ? 'granted' : orderPermissions.location,
        sharedCoords:
          liveGps.status === 'connected' && liveGps.lat !== null && liveGps.lng !== null
            ? {
                lat: liveGps.lat,
                lng: liveGps.lng,
                label: `${selectedAddress.label} (Live GPS)`,
              }
            : orderPermissions.sharedCoords,
      },
    };

    setTrackedOrder(newTrackedOrder);
    setCartItems([]);
    if (user.signedIn) {
      setUser((prev) => ({ ...prev, rewardsPoints: prev.rewardsPoints + 10 }));
    }
    return orderNum;
  };

  const handleSaveOrderPermissionsAndContact = (
    contact: OrderContactDetails,
    permissions: OrderPermissions
  ) => {
    const nowTime = new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
    const permSummary = [
      permissions.location === 'granted' ? 'GPS Pin Shared' : 'Address Only',
      permissions.camera === 'granted'
        ? permissions.doorstepPhotoDataUrl
          ? 'Camera + Doorstep Photo'
          : 'Camera Allowed'
        : 'Camera Off',
      permissions.notifications === 'granted' ? 'Alerts On' : 'Alerts Off',
      permissions.riderContact ? 'Rider Call Allowed' : 'Silent Drop',
    ].join(' · ');

    const newNote = {
      id: `note-${Date.now()}`,
      title: 'Contact & Permissions Confirmed',
      detail: `${contact.name} (${contact.phone}) — ${permSummary}`,
      time: nowTime,
      status: 'info' as const,
      meta: 'Customer Verified',
    };

    setContactDetails(contact);
    setOrderPermissions(permissions);

    setTrackedOrder((prev) => ({
      ...prev,
      customerName: contact.name,
      contactDetails: contact,
      permissions,
      customFeedNotes: [newNote, ...(prev.customFeedNotes ?? [])],
    }));

    setUser((prev) => ({
      ...prev,
      name: contact.name,
      phone: contact.phone,
      email: contact.email,
    }));
  };

  const handleAddRiderTip = (orderId: string, tipAmount: number) => {
    setTrackedOrder((prev) => {
      if (prev.orderId !== orderId) return prev;
      const prevTip = prev.tipAmount ?? 0;
      if (prevTip === tipAmount) return prev;
      const baseTotal = prev.total - prevTip;
      return {
        ...prev,
        tipAmount,
        total: Math.round(baseTotal + tipAmount),
      };
    });
  };

  const handleCompleteOnlinePayment = (result: {
    paymentMethod: string;
    paymentRef: string;
    channelDetail: string;
  }) => {
    const nowTime = new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });

    setTrackedOrder((prev) => {
      const paymentNote = {
        id: `pay-online-${Date.now()}`,
        title: `Online Payment Completed via ${result.paymentMethod}`,
        detail: `${result.channelDetail} · Ref ${result.paymentRef}`,
        time: nowTime,
        status: 'completed' as const,
        meta: 'Paid Online',
      };
      return {
        ...prev,
        paymentMethod: result.paymentMethod,
        paymentRef: result.paymentRef,
        paymentStatus: 'Paid',
        paidAt: nowTime,
        paymentChannelDetail: result.channelDetail,
        customFeedNotes: [paymentNote, ...(prev.customFeedNotes ?? [])],
      };
    });
  };

  const handleAdvanceTrackerStage = () => {
    setTrackedOrder((prev) => {
      const nextStage = prev.stage < 4 ? ((prev.stage + 1) as 1 | 2 | 3 | 4) : 4;
      return {
        ...prev,
        stage: nextStage,
        paymentStatus:
          nextStage === 4 && prev.paymentMethod === 'Cash on Delivery'
            ? 'Collected'
            : prev.paymentStatus,
        remainingSeconds:
          nextStage === 2
            ? 20 * 60
            : nextStage === 3
              ? 8 * 60
              : nextStage === 4
                ? 0
                : prev.remainingSeconds,
      };
    });
  };

  const handleApplyPromoFromBanner = (code: string) => {
    setAppliedPromoCode(code);
    setActiveTab('cart');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f9f9ff] dark:bg-[#0B0F19] text-[#141b2b] dark:text-[#f8fafc] transition-colors">
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        selectedAddress={selectedAddress}
        onOpenAddressModal={() => setAddressModalOpen(true)}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        cartCount={totalCartCount}
        user={user}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto pt-16">
        {activeTab === 'menu' && (
          <HomeMenuView
            menuItems={MENU_ITEMS}
            storeOpen={true}
            kitchenLoad="normal"
            thirtyMinGuarantee={true}
            orderMode={orderMode}
            onChangeOrderMode={setOrderMode}
            selectedAddress={selectedAddress}
            cartItems={cartItems}
            onQuickAdd={handleQuickAdd}
            onUpdateQuantity={handleUpdateQuantity}
            onOpenCustomizer={handleOpenCustomizerForMenu}
            onViewCart={() => setActiveTab('cart')}
            onApplyPromoAndOrder={handleApplyPromoFromBanner}
          />
        )}

        {activeTab === 'deals' && (
          <DealsView
            promoCodes={PROMO_CODES}
            appliedPromoCode={appliedPromoCode}
            onApplyPromo={(code) => {
              setAppliedPromoCode(code);
              setActiveTab('cart');
            }}
            onGoToMenu={() => setActiveTab('menu')}
          />
        )}

        {activeTab === 'track' && (
          <LiveTrackerView
            order={trackedOrder}
            isDark={isDark}
            liveGps={liveGps}
            onConnectGps={handleConnectGps}
            onDisconnectGps={handleDisconnectGps}
            onAdvanceStage={handleAdvanceTrackerStage}
            onOrderAgain={() => setActiveTab('menu')}
            onOpenPermissionsModal={() => setPermissionsModalOpen(true)}
            onOpenOnlinePayment={() => setOnlinePaymentModalOpen(true)}
            onAddRiderTip={handleAddRiderTip}
          />
        )}

        {activeTab === 'cart' && (
          <CartCheckoutView
            cartItems={cartItems}
            menuItems={MENU_ITEMS}
            promoCodes={PROMO_CODES}
            storeOpen={true}
            orderMode={orderMode}
            selectedAddress={selectedAddress}
            appliedPromoCode={appliedPromoCode}
            noContact={noContact}
            deliveryInstructions={deliveryInstructions}
            contactDetails={contactDetails}
            orderPermissions={orderPermissions}
            onChangeNoContact={setNoContact}
            onToggleDeliveryInstruction={handleToggleDeliveryInstruction}
            onOpenAddressModal={() => setAddressModalOpen(true)}
            onOpenPermissionsModal={() => setPermissionsModalOpen(true)}
            onUpdateQuantity={handleUpdateQuantity}
            onCustomizeCartItem={handleOpenCustomizerForCartItem}
            onQuickAddMenuItem={handleQuickAdd}
            onApplyPromoCode={setAppliedPromoCode}
            onPlaceOrder={handlePlaceOrder}
            onGoToMenu={() => setActiveTab('menu')}
            onGoToTracker={(openPerms) => {
              setActiveTab('track');
              if (openPerms) {
                setPermissionsModalOpen(true);
              }
            }}
            placedOrderInfo={{
              orderId: trackedOrder.orderId,
              total: trackedOrder.total,
              paymentStatus: trackedOrder.paymentStatus,
              paymentMethod: trackedOrder.paymentMethod,
              paymentRef: trackedOrder.paymentRef,
            }}
            onOpenOnlinePayment={() => setOnlinePaymentModalOpen(true)}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        cartCount={totalCartCount}
      />

      <PizzaCustomizerModal
        isOpen={Boolean(customizingMenuItem)}
        menuItem={customizingMenuItem}
        editingCartItem={editingCartItem}
        onClose={() => {
          setCustomizingMenuItem(null);
          setEditingCartItem(null);
        }}
        onConfirm={handleConfirmCustomizer}
      />

      <AddressModal
        isOpen={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        addresses={addresses}
        selectedAddressId={selectedAddress.id}
        onSelectAddress={setSelectedAddress}
        onAddAddress={(newAddr) => {
          setAddresses((prev) => {
            const exists = prev.some((a) => a.id === newAddr.id);
            return exists
              ? prev.map((a) => (a.id === newAddr.id ? newAddr : a))
              : [newAddr, ...prev];
          });
          setSelectedAddress(newAddr);
        }}
        liveGps={liveGps}
        onConnectGps={handleConnectGps}
      />

      <AuthProfileModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        user={user}
        onSignIn={setUser}
        onSignOut={() =>
          setUser((prev) => ({ ...prev, signedIn: false, isGuest: false }))
        }
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
      />

      <PermissionsContactModal
        isOpen={permissionsModalOpen}
        orderId={activeTab === 'track' ? trackedOrder.orderId : 'NEW-ORDER'}
        addressLabel={
          activeTab === 'track'
            ? trackedOrder.address.label
            : selectedAddress.label
        }
        liveGps={liveGps}
        onConnectGps={handleConnectGps}
        onDisconnectGps={handleDisconnectGps}
        initialContact={
          activeTab === 'track'
            ? (trackedOrder.contactDetails ?? contactDetails)
            : contactDetails
        }
        initialPermissions={
          activeTab === 'track'
            ? (trackedOrder.permissions ?? orderPermissions)
            : orderPermissions
        }
        onClose={() => setPermissionsModalOpen(false)}
        onSave={handleSaveOrderPermissionsAndContact}
      />

      <OnlinePaymentModal
        isOpen={onlinePaymentModalOpen}
        orderId={trackedOrder.orderId}
        amount={trackedOrder.total}
        customerName={trackedOrder.contactDetails?.name ?? contactDetails.name}
        customerEmail={trackedOrder.contactDetails?.email ?? contactDetails.email}
        onClose={() => setOnlinePaymentModalOpen(false)}
        onSuccess={handleCompleteOnlinePayment}
      />
    </div>
  );
}
