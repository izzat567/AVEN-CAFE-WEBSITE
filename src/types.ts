export type PageRoute =
  | 'home'
  | 'menu'
  | 'cart'
  | 'checkout'
  | 'confirmation'
  | 'contact'
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'profile';

export type MenuCategory = 'hot' | 'cold' | 'pastry' | 'beans';

export interface MenuItem {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  price: number;
  category: MenuCategory;
  badge?: string;
  image?: string;
  imageAlt?: string;
}

export interface StoredCartItem {
  id: string;
  qty: number;
}

export interface PendingAdd {
  id: string;
  qty: number;
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

export type PaymentMethod = 'counter' | 'card' | 'qr';

export type OrderStatus = 'Received' | 'Preparing' | 'Ready for pickup' | 'Completed';

export interface OrderLineItem {
  id: string;
  name: string;
  price: number;
  qty: number;
}

export interface StoredOrder {
  orderNo: string;
  userId: string;
  items: OrderLineItem[];
  total: number;
  name: string;
  phone: string;
  pickupTime: string; // ISO
  payment: PaymentMethod;
  createdAt: string; // ISO
  status: 'Received';
  instructions?: string;
}

export type AuthProvider = 'password' | 'google' | 'apple';
export type SocialProvider = 'google' | 'apple';

export interface ProviderIdentity {
  provider: SocialProvider;
  providerId: string;
  email: string;
  name: string;
}

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  providers: AuthProvider[];
  providerId?: string;
  providerIds?: Partial<Record<SocialProvider, string>>;
  passwordHash?: string;
  salt?: string;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  providers: AuthProvider[];
  hasPassword: boolean;
  createdAt: string;
}

export interface StoredSession {
  userId: string;
}

export interface StoredMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export type ProfileTab = 'details' | 'orders' | 'password';
