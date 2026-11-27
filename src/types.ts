export type ActiveTab = 'menu' | 'deals' | 'track' | 'cart';

export type OrderMode = 'delivery' | 'takeaway';

export type DietType = 'veg' | 'non-veg' | 'beverage';

export type MenuCategory =
  | 'veg-pizzas'
  | 'nonveg-pizzas'
  | 'sides'
  | 'beverages'
  | 'desserts';

export type QuickFilter = 'all' | 'veg' | 'non-veg' | 'bestseller' | 'new' | 'under300';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  diet: DietType;
  image: string;
  bestseller?: boolean;
  isNew?: boolean;
  tag?: string;
  rating: number;
  customizable: boolean;
  available?: boolean;
}

export interface PizzaSize {
  id: 'regular' | 'medium' | 'large';
  label: string;
  slices: string;
  multiplierDelta: number; // Added on top of base regular price
}

export interface PizzaCrust {
  id: string;
  label: string;
  description: string;
  price: number;
  badge?: string;
}

export interface PizzaTopping {
  id: string;
  label: string;
  description: string;
  price: number;
  diet: 'veg' | 'non-veg';
}

export interface CartItem {
  cartItemId: string;
  menuItemId: string;
  name: string;
  image: string;
  diet: DietType;
  unitPrice: number;
  quantity: number;
  customizable: boolean;
  sizeId?: 'regular' | 'medium' | 'large';
  sizeLabel?: string;
  crustId?: string;
  crustLabel?: string;
  toppingIds?: string[];
  toppingLabels?: string[];
  instructions?: string[];
}

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface LiveGpsState {
  status: 'idle' | 'connecting' | 'connected' | 'denied' | 'unavailable';
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
  speedMps: number | null;
  heading: number | null;
  updatedAt: string | null;
  errorMessage?: string;
}

export interface SavedAddress {
  id: string;
  label: string;
  street: string;
  apt: string;
  etaMins: string;
  coords?: GeoPoint;
}

export interface PromoCode {
  code: string;
  title: string;
  description: string;
  badge: string;
  discountType: 'percent_cap' | 'flat' | 'bogo';
  value: number;
  maxDiscount?: number;
  minOrder: number;
  active?: boolean;
}

export type PermissionStatus = 'prompt' | 'granted' | 'denied';

export interface OrderPermissions {
  location: PermissionStatus;
  camera: PermissionStatus;
  notifications: PermissionStatus;
  riderContact: boolean;
  doorstepPhotoDataUrl?: string;
  sharedCoords?: {
    lat: number;
    lng: number;
    label: string;
  };
}

export interface OrderContactDetails {
  name: string;
  phone: string;
  alternatePhone?: string;
  email: string;
  deliveryNote?: string;
  preferredMethod: 'call-on-arrival' | 'sms-only' | 'no-call';
}

export interface FeedEventItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  status: 'completed' | 'active' | 'pending' | 'info';
  meta?: string;
}

export interface TrackedOrder {
  orderId: string;
  customerName?: string;
  placedAt: string;
  estArrival: string;
  remainingSeconds: number;
  stage: 1 | 2 | 3 | 4;
  items: CartItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  taxes: number;
  tipAmount?: number;
  total: number;
  paymentMethod: string;
  paymentRef?: string;
  paymentStatus?: 'Paid' | 'Pending Online' | 'Pending COD' | 'Collected';
  paidAt?: string;
  paymentChannelDetail?: string;
  address: SavedAddress;
  mode: OrderMode;
  noContact: boolean;
  instructions: string[];
  contactDetails?: OrderContactDetails;
  permissions?: OrderPermissions;
  customFeedNotes?: FeedEventItem[];
}

export interface UserProfile {
  signedIn: boolean;
  isGuest: boolean;
  name: string;
  phone: string;
  email: string;
  rewardsPoints: number;
  avatarUrl: string;
}
