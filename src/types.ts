export type SauceType = 'original' | 'garlic' | 'spicy' | 'mala';
export type SpiceLevelType = 'none' | 'mild' | 'medium' | 'hot';
export type MenuCategoryType = 
  | 'bucket'        // 🦐 ทะเลถัง
  | 'seafood'       // 🍤 เมนูทะเล
  | 'snacks'        // 🍟 ของกินเล่น
  | 'meatballs'     // 🍡 ลูกชิ้น
  | 'rice'          // 🍚 ข้าวและอาหารจานเดียว
  | 'drinks'        // 🥤 เครื่องดื่ม
  | 'water'         // 💧 น้ำดื่ม
  | 'recommended';  // ⭐ เมนูแนะนำ

export interface SauceOption {
  id: SauceType;
  name: string;
  nameEn: string;
  description: string;
  badgeColor: string;
  icon: string;
}

export interface SpiceLevelOption {
  id: SpiceLevelType;
  name: string;
  level: number;
  description: string;
  color: string;
}

export interface SideDish {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
}

export interface MenuItem {
  id: string;
  name: string;
  nameEn: string;
  price: number;
  category: MenuCategoryType;
  tag?: string;
  serving?: string;
  description: string;
  ingredients?: string[];
  image: string;
  popular?: boolean;
  isBucket?: boolean;
  meatballDips?: string[];
}

export interface CartItem {
  cartItemId: string;
  menuItem: MenuItem;
  quantity: number;
  sauce?: SauceOption;
  spiceLevel?: SpiceLevelOption;
  dipSauce?: string;
  sideDishes?: { side: SideDish; quantity: number }[];
  excludedIngredients?: string[]; // หมวดไม่รับวัตถุดิบบางอย่าง เช่น กุ้ง หมึก หอย สำหรับผู้แพ้อาหาร
  note?: string;
  totalPrice: number;
}

export interface Order {
  orderId: string;
  orderNumber: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  customerName: string;
  phone: string;
  diningType: 'dine-in' | 'takeaway' | 'delivery';
  tableNumber?: string;
  address?: string;
  note?: string;
  status: 'pending' | 'preparing' | 'completed';
  createdAt: string;
}

export interface TableBooking {
  bookingId: string;
  name: string;
  phone: string;
  date: string;
  time: string;
  guests: string;
  notes?: string;
  createdAt: string;
}

export type ChatRole = 'bot' | 'user' | 'system';

export interface QuickReply {
  id: string;
  label: string;
  value: string;
  icon?: string;
  action?: string;
}

export interface ChatFlowState {
  step: string;
  pendingBooking?: Partial<TableBooking>;
  pendingOrder?: {
    diningType?: 'dine-in' | 'takeaway' | 'delivery';
    menuItem?: MenuItem;
    quantity?: number;
    sauce?: SauceOption;
    spiceLevel?: SpiceLevelOption;
    excludedIngredients?: string[];
    sideDishes?: { side: SideDish; quantity: number }[];
    totalPrice?: number;
    customerName?: string;
    phone?: string;
    address?: string;
    deliveryNote?: string;
    deliveryFee?: number;
  };
  recommendationState?: {
    people?: string;
    budget?: string;
    spice?: string;
  };
}

export interface ChatMessage {
  id: string;
  sender: ChatRole;
  text: string;
  timestamp: string;
  quickReplies?: QuickReply[];
  cardType?: 
    | 'menu_list' 
    | 'order_summary' 
    | 'recommendation' 
    | 'order_success' 
    | 'sauce_info' 
    | 'location_info' 
    | 'contact_info' 
    | 'booking_summary' 
    | 'booking_success' 
    | 'promotion_list'
    | 'category_list'
    | 'date_picker'
    | 'exclusion_picker';
  cardData?: any;
}
