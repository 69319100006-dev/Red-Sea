import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  X,
  Send,
  Sparkles,
  ShoppingBag,
  RotateCcw,
  Maximize2,
  Minimize2,
  Flame,
  CheckCircle2,
  HelpCircle,
  Clock,
  MapPin,
  Phone,
  ChevronRight,
  Plus,
  Minus,
  Calendar,
  Users,
  Gift,
  Utensils,
  ArrowRight,
  Info,
  ShieldAlert,
  Check,
  Truck,
} from 'lucide-react';
import {
  ChatMessage,
  QuickReply,
  ChatFlowState,
  MenuItem,
  SauceOption,
  SpiceLevelOption,
  SideDish,
  CartItem,
  TableBooking,
  MenuCategoryType,
} from '../types';
import {
  RESTAURANT_INFO,
  MENU_ITEMS,
  ALL_MENU_ITEMS,
  MENU_CATEGORIES,
  SAUCE_OPTIONS,
  SPICE_LEVELS,
  SIDE_DISHES,
  PROMOTIONS,
  MEATBALL_DIP_OPTIONS,
  INITIAL_QUICK_REPLIES,
  SEAFOOD_EXCLUSION_OPTIONS,
  THAI_MONTHS,
  formatThaiDate,
} from '../data/restaurantData';

interface ChatbotProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
  onAddToCart: (item: CartItem) => void;
  onOpenCart?: () => void;
  onOpenCustomization?: (item: MenuItem) => void;
  externalQuery?: string | null;
  onClearExternalQuery?: () => void;
}

export const Chatbot: React.FC<ChatbotProps> = ({
  isOpen,
  onClose,
  onOpen,
  onAddToCart,
  onOpenCart,
  onOpenCustomization,
  externalQuery,
  onClearExternalQuery,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'bot',
      text: `สวัสดีครับ 👋 ยินดีต้อนรับสู่ Red Sea (เรด ซี ทะเลถัง)\nผมคือ **Red 🦐** พร้อมดูแลและรับออเดอร์ครับ\n\nวันนี้คุณลูกค้าต้องการ **(จองโต๊ะที่ร้าน)** หรือ **(ส่งถึงบ้าน / สั่งอาหาร)** ดีครับ?`,
      timestamp: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
      quickReplies: INITIAL_QUICK_REPLIES,
    },
  ]);

  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);

  // Chat Flow State Machine
  const [flowState, setFlowState] = useState<ChatFlowState>({
    step: 'idle',
    pendingOrder: {},
    recommendationState: {},
    pendingBooking: {},
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Handle external queries triggered from website buttons
  useEffect(() => {
    if (externalQuery && isOpen) {
      handleUserSendMessage(externalQuery);
      if (onClearExternalQuery) onClearExternalQuery();
    }
  }, [externalQuery, isOpen]);

  // Helper to add bot response
  const addBotMessage = (
    text: string,
    quickReplies?: QuickReply[],
    cardType?: ChatMessage['cardType'],
    cardData?: any,
    delay = 300
  ) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          sender: 'bot',
          text,
          timestamp: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
          quickReplies,
          cardType,
          cardData,
        },
      ]);
      if (!isOpen) {
        setHasUnread(true);
      }
    }, delay);
  };

  // Helper to add user message
  const addUserMessage = (text: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `user-${Date.now()}`,
        sender: 'user',
        text,
        timestamp: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  // Reset conversation
  const handleResetChat = () => {
    setFlowState({ step: 'idle', pendingOrder: {}, recommendationState: {}, pendingBooking: {} });
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'bot',
        text: `สวัสดีครับ 👋 ยินดีต้อนรับสู่ Red Sea (เรด ซี ทะเลถัง)\nผมคือ **Red 🦐** พร้อมดูแลและรับออเดอร์ครับ\n\nวันนี้คุณลูกค้าต้องการ **(จองโต๊ะที่ร้าน)** หรือ **(ส่งถึงบ้าน / สั่งอาหาร)** ดีครับ?`,
        timestamp: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
        quickReplies: INITIAL_QUICK_REPLIES,
      },
    ]);
  };

  // Helper NLP parsers
  const parseQuantityFromText = (rawText: string): number => {
    const match = rawText.match(/(\d+)\s*(ถัง|ที่|จาน|ขวด|อัน|ชิ้น|ชุด|รายการ)?/);
    if (match && match[1]) {
      const num = parseInt(match[1], 10);
      if (num > 0 && num <= 50) return num;
    }
    if (rawText.includes('สองถัง') || rawText.includes('2ถัง') || rawText.includes('สองที่') || rawText.includes('2 ที่')) return 2;
    if (rawText.includes('สามถัง') || rawText.includes('3ถัง') || rawText.includes('สามที่') || rawText.includes('3 ที่')) return 3;
    if (rawText.includes('สี่ถัง') || rawText.includes('4ถัง') || rawText.includes('สี่ที่') || rawText.includes('4 ที่')) return 4;
    return 1;
  };

  const parseSauceFromText = (rawText: string): SauceOption | undefined => {
    const lower = rawText.toLowerCase();
    if (lower.includes('กระเทียม') || lower.includes('garlic')) return SAUCE_OPTIONS[1];
    if (lower.includes('หม่าล่า') || lower.includes('หมาล่า') || lower.includes('mala')) return SAUCE_OPTIONS[3];
    if (lower.includes('ซอสเผ็ด') || lower.includes('เคจุน') || lower.includes('cajun')) return SAUCE_OPTIONS[2];
    if (lower.includes('original') || lower.includes('ออริจินอล') || lower.includes('สูตรเดิม') || lower.includes('สูตรลับ')) return SAUCE_OPTIONS[0];
    return undefined;
  };

  const parseSpiceFromText = (rawText: string): SpiceLevelOption | undefined => {
    const lower = rawText.toLowerCase();
    if (lower.includes('ไม่เผ็ด') || lower.includes('ไม่ใส่พริก') || lower.includes('เผ็ด 0') || lower.includes('เผ็ด0')) return SPICE_LEVELS[0];
    if (lower.includes('เผ็ดน้อย') || lower.includes('เผ็ดนิดเดียว') || lower.includes('เผ็ด 1') || lower.includes('เผ็ด1')) return SPICE_LEVELS[1];
    if (lower.includes('เผ็ดมาก') || lower.includes('เผ็ดจัด') || lower.includes('เผ็ดสุด') || lower.includes('เผ็ด 3') || lower.includes('เผ็ด3')) return SPICE_LEVELS[3];
    if (lower.includes('เผ็ดกลาง') || lower.includes('เผ็ดปานกลาง') || lower.includes('เผ็ด 2') || lower.includes('เผ็ด2')) return SPICE_LEVELS[2];
    return undefined;
  };

  // -------------------------------------------------------------
  // AUTO ADD TO CART & DIRECT ORDER LINKING
  // -------------------------------------------------------------
  const handleAutoAddToCart = (
    item: MenuItem,
    quantity = 1,
    customSauce?: SauceOption,
    customSpice?: SpiceLevelOption,
    customNote = '[สั่งผ่าน Red]'
  ) => {
    // Default sauce & spice: Red Sea Original + เผ็ดกลาง for buckets
    const sauce = customSauce || (item.isBucket ? SAUCE_OPTIONS[0] : undefined);
    const spiceLevel = customSpice || (item.isBucket ? SPICE_LEVELS[2] : undefined);
    const unitPrice = item.price;
    const totalPrice = unitPrice * quantity;

    const newCartItem: CartItem = {
      cartItemId: `chat-auto-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      menuItem: item,
      quantity,
      sauce,
      spiceLevel,
      sideDishes: [],
      note: customNote,
      totalPrice,
    };

    // 1. Direct integration with parent Cart state
    onAddToCart(newCartItem);

    // 2. Clear pending state
    setFlowState({ step: 'idle', pendingOrder: {} });

    // 3. Rich Bot confirmation message
    let messageText = `🦐 **ใส่ "${item.name}" ลงในคำสั่งซื้อเรียบร้อยแล้วครับ!**\n\n`;
    messageText += `• **รายการ:** ${item.name} (${item.price}.-) x ${quantity} ${item.isBucket ? 'ถัง' : 'ที่'}\n`;
    if (sauce) {
      messageText += `• **ซอส (ฟรี):** ${sauce.name} (สูตรลับต้นตำรับ)\n`;
    }
    if (spiceLevel) {
      messageText += `• **ระดับความเผ็ด:** ${spiceLevel.name} 🌶️\n`;
    }
    messageText += `• **ยอดรวม:** ${totalPrice.toLocaleString()} บาท\n\n`;
    messageText += `✨ *ระบบได้บันทึกเข้าตะกร้าสินค้าอัตโนมัติเรียบร้อยแล้วครับ คุณสามารถกด "เปิดดูตะกร้า" เพื่อไปหน้าชำระเงิน หรือกดปรับเปลี่ยนซอส/ความเผ็ดได้ทันทีครับ!*`;

    addBotMessage(
      messageText,
      [
        { id: 'auto-open-cart', label: '🛒 เปิดดูตะกร้า / ชำระเงิน', value: 'ดูตะกร้า', action: 'openCart' },
        ...(item.isBucket
          ? [{ id: 'auto-custom', label: `⚙️ ปรับแต่งซอส/ความเผ็ด`, value: `ปรับแต่ง ${item.name}`, action: 'customizeItem' }]
          : []),
        { id: 'auto-add-one', label: `➕ สั่ง ${item.name} เพิ่มอีก 1`, value: `ต้องการ ${item.name}` },
        { id: 'auto-fries', label: '🍟 สั่งเฟรนช์ฟรายส์ (+69.-)', value: 'ต้องการ เฟรนช์ฟรายส์' },
        { id: 'auto-water', label: '💧 สั่งน้ำเปล่า (+15.-)', value: 'ต้องการ น้ำเปล่า' },
        { id: 'auto-menu', label: '🍤 สั่งเมนูอื่นเพิ่ม', value: 'ดูเมนู', action: 'showMenu' },
        { id: 'auto-book', label: '🪑 จองโต๊ะ', value: 'จองโต๊ะ', action: 'startBooking' },
      ],
      'order_success',
      newCartItem
    );
  };

  // Quick Action Handlers
  const handleQuickAction = (action: string, value: string) => {
    addUserMessage(value);

    switch (action) {
      case 'openCart':
      case 'viewCart':
        if (onOpenCart) {
          onOpenCart();
          addBotMessage(
            `🛒 **เปิดหน้าตะกร้าสินค้าและคำสั่งซื้อให้แล้วครับ!**\nคุณสามารถตรวจสอบรายการอาหาร เพิ่ม/ลดจำนวน หรือกดยืนยันการสั่งซื้อและชำระเงินได้ทันทีครับ ✨`,
            [
              { id: 'c-menu', label: '🍤 สั่งเมนูอื่นเพิ่ม', value: 'ดูเมนู', action: 'showMenu' },
              { id: 'c-book', label: '🪑 จองโต๊ะ', value: 'จองโต๊ะ', action: 'startBooking' },
            ]
          );
        }
        break;
      case 'customizeItem': {
        const itemToCustom =
          ALL_MENU_ITEMS.find((m) => value.toLowerCase().includes(m.name.toLowerCase()) || value.includes(m.id)) ||
          ALL_MENU_ITEMS[0];
        if (onOpenCustomization) {
          onOpenCustomization(itemToCustom);
          addBotMessage(
            `⚙️ **เปิดหน้าต่างปรับแต่งสำหรับ "${itemToCustom.name}" ให้แล้วครับ!**\nคุณสามารถเลือกซอส เลือกระดับความเผ็ด และเลือกเครื่องเคียงเพิ่มเติมได้ตามใจชอบเลยครับ 😊`
          );
        } else {
          startOrderFlow(itemToCustom);
        }
        break;
      }
      case 'showMenu':
        showCategoryMenuResponse();
        break;
      case 'startOrder':
        startOrderFlow();
        break;
      case 'startBooking':
        startBookingFlow();
        break;
      case 'showPrice':
        showPriceResponse();
        break;
      case 'showSauces':
        showSauceResponse();
        break;
      case 'showPromotions':
        showPromotionsResponse();
        break;
      case 'showLocation':
        showLocationResponse();
        break;
      case 'showHours':
        showHoursResponse();
        break;
      case 'showContact':
        showContactResponse();
        break;
      case 'recommend':
        startRecommendationFlow();
        break;
      case 'deliveryOrder':
        startDeliveryOrderFlow();
        break;
      case 'mainMenu':
        handleResetChat();
        break;
      default:
        processUserInput(value);
        break;
    }
  };

  // -------------------------------------------------------------
  // 1. MENU EXPLORATION & CATEGORIES (Section 2 & 3)
  // -------------------------------------------------------------
  const showCategoryMenuResponse = () => {
    addBotMessage(
      `📋 **ร้าน Red Sea มีเมนูอาหารให้เลือก 8 หมวดหมู่นะครับ:**\n\n` +
        `1. 🦐 **ทะเลถัง (Bucket):** เริ่มต้น 199–499 บาท\n` +
        `2. 🍤 **อาหารทะเล (Seafood):** กุ้งเผา, ปลาหมึกย่าง, หอยอบ ฯลฯ\n` +
        `3. 🍟 **ของกินเล่น (Snacks):** เฟรนช์ฟรายส์, นักเก็ต, ชีสบอล ฯลฯ\n` +
        `4. 🍡 **ลูกชิ้น (Meatballs):** ลูกชิ้นปลา, กุ้ง, หมู, ไส้กรอกแดง ฯลฯ\n` +
        `5. 🍚 **ข้าวและอาหารจานเดียว:** ข้าวผัดทะเล, ข้าวกะเพราทะเล ฯลฯ\n` +
        `6. 🥤 **เครื่องดื่ม:** ชามะนาว, ชาเย็น, น้ำแดง, น้ำอัดลม ฯลฯ\n` +
        `7. 💧 **น้ำดื่ม:** น้ำเปล่า (15.-), น้ำแร่ (20.-)\n` +
        `8. ⭐ **เมนูแนะนำ:** เมนูยอดนิยมขายดีประจำร้าน\n\n` +
        `กรุณากดเลือกหมวดหมู่ที่ต้องการดูได้เลยครับ 👇`,
      [
        { id: 'cat-bucket', label: '🦐 1. ทะเลถัง', value: 'ดูหมวดทะเลถัง' },
        { id: 'cat-seafood', label: '🍤 2. อาหารทะเล', value: 'ดูหมวดอาหารทะเล' },
        { id: 'cat-snacks', label: '🍟 3. ของกินเล่น', value: 'ดูหมวดของกินเล่น' },
        { id: 'cat-balls', label: '🍡 4. ลูกชิ้น', value: 'ดูหมวดลูกชิ้น' },
        { id: 'cat-rice', label: '🍚 5. ข้าวและอาหารจานเดียว', value: 'ดูหมวดข้าว' },
        { id: 'cat-drinks', label: '🥤 6. เครื่องดื่ม', value: 'ดูหมวดเครื่องดื่ม' },
        { id: 'cat-water', label: '💧 7. น้ำดื่ม', value: 'ดูหมวดน้ำดื่ม' },
        { id: 'cat-recom', label: '⭐ 8. เมนูแนะนำ', value: 'ดูเมนูแนะนำ' },
      ],
      'category_list',
      MENU_CATEGORIES
    );
  };

  const showBucketMenuDetails = () => {
    addBotMessage(
      `🦐 **เมนูทะเลถังของร้าน Red Sea (ฟรีซอสและความเผ็ด):**\n\n` +
        `1. **Red Sea Original** — **199 บาท**\n   _กุ้ง หอย ปลาหมึก ข้าวโพด และมันฝรั่ง (เหมาะสำหรับ 1 ท่าน)_\n\n` +
        `2. **Seafood Mix** — **299 บาท** ⭐ (ขายดีอันดับ 1)\n   _กุ้ง ปู หอย ปลาหมึก ข้าวโพด และมันฝรั่ง (เหมาะสำหรับ 1-2 ท่าน)_\n\n` +
        `3. **Jumbo Seafood** — **399 บาท**\n   _ชุดใหญ่ กุ้ง ปู หอย ปลาหมึก ผัก ไส้กรอก (เหมาะสำหรับ 2-3 ท่าน)_\n\n` +
        `4. **Red Sea Special** — **499 บาท** 👑\n   _รวมซีฟู้ดจัดเต็ม กุ้งแม่น้ำ ปูม้า หอยเชลล์ หมึก ไส้กรอกชีส (เหมาะสำหรับ 3-4 ท่าน)_\n\n` +
        `กดเลือกสั่งทะเลถังที่ต้องการได้เลยครับ 👇`,
      [
        { id: 'ord-orig', label: '🦐 สั่ง Red Sea Original (199.-)', value: 'เอา Red Sea Original' },
        { id: 'ord-mix', label: '⭐ สั่ง Seafood Mix (299.-)', value: 'เอา Seafood Mix' },
        { id: 'ord-jumbo', label: '🔥 สั่ง Jumbo Seafood (399.-)', value: 'เอา Jumbo Seafood' },
        { id: 'ord-spec', label: '👑 สั่ง Red Sea Special (499.-)', value: 'เอา Red Sea Special' },
        { id: 'back-cat', label: '📋 ดูหมวดอื่น', value: 'ดูเมนู', action: 'showMenu' },
      ]
    );
  };

  const showItemsInCategory = (categoryKey: MenuCategoryType) => {
    if (categoryKey === 'bucket') {
      showBucketMenuDetails();
      return;
    }

    const items =
      categoryKey === 'recommended'
        ? ALL_MENU_ITEMS.filter((i) => i.popular)
        : ALL_MENU_ITEMS.filter((i) => i.category === categoryKey);

    const catObj = MENU_CATEGORIES.find((c) => c.id === categoryKey);
    const catName = catObj ? `${catObj.icon} ${catObj.name}` : 'เมนู';

    const textLines = items.map(
      (item, idx) => `${idx + 1}. **${item.name}** — **${item.price} บาท**\n   _${item.description}_`
    );

    addBotMessage(
      `📋 **รายการในหมวด ${catName} (${items.length} รายการ):**\n\n${textLines.join('\n\n')}\n\nคุณสามารถกดสั่งเมนูที่ต้องการได้ทันทีครับ 👇`,
      [
        ...items.slice(0, 6).map((item) => ({
          id: `ord-${item.id}`,
          label: `🛒 สั่ง ${item.name} (${item.price}.-)`,
          value: `สั่ง ${item.name}`,
        })),
        { id: 'back-cat', label: '📋 ดูหมวดอื่น', value: 'ดูเมนู', action: 'showMenu' },
        { id: 'back-home', label: '🔙 กลับเมนูหลัก', value: 'กลับเมนูหลัก', action: 'mainMenu' },
      ],
      'menu_list',
      items
    );
  };

  // -------------------------------------------------------------
  // 2. PROMOTIONS (Section 14)
  // -------------------------------------------------------------
  const showPromotionsResponse = () => {
    addBotMessage(
      `🎁 **โปรโมชั่นพิเศษร้าน Red Sea สุดคุ้ม:**\n\n` +
        `🔥 **1. RED SEA SET**\n` +
        `• **รายการในเซ็ต:** Seafood Mix (299.-) + เฟรนช์ฟรายส์ (69.-) + น้ำเปล่า (15.-)\n` +
        `• ราคาปกติ 383 บาท\n` +
        `• **ราคาโปรโมชั่น 349 บาท** (ประหยัด 34 บาท) ✨\n\n` +
        `👨‍👩‍👧‍👦 **2. FAMILY SET**\n` +
        `• สำหรับ 3–4 คน (มีอาหารให้เลือกหลากหลาย อิ่มครบเซ็ต)\n` +
        `• **ราคาพิเศษ 499 บาท**\n\n` +
        `กดสั่งเซ็ตโปรโมชั่นที่ต้องการได้เลยครับ 👇`,
      [
        { id: 'p-red-sea', label: '🔥 สั่ง RED SEA SET (349.-)', value: 'สั่ง RED SEA SET' },
        { id: 'p-family', label: '👨‍👩‍👧‍👦 สั่ง FAMILY SET (499.-)', value: 'สั่ง FAMILY SET' },
        { id: 'p-menu', label: '📋 ดูเมนูทั่วไป', value: 'ดูเมนู', action: 'showMenu' },
        { id: 'p-main', label: '🔙 กลับเมนูหลัก', value: 'กลับเมนูหลัก', action: 'mainMenu' },
      ]
    );
  };

  // -------------------------------------------------------------
  // 3. PRICE TABLE (Section 2 & 3)
  // -------------------------------------------------------------
  const showPriceResponse = () => {
    addBotMessage(
      `💰 **ข้อมูลราคาเมนูร้าน Red Sea:**\n\n` +
        `🦐 **ทะเลถัง (แถมฟรีซอสและความเผ็ด):**\n` +
        `• Red Sea Original — 199 บาท\n` +
        `• Seafood Mix — 299 บาท (ขายดี ⭐)\n` +
        `• Jumbo Seafood — 399 บาท\n` +
        `• Red Sea Special — 499 บาท\n\n` +
        `🍤 **อาหารทะเล:** กุ้งเผา 159.- | กุ้งทอดกระเทียม 149.- | กุ้งชุบแป้งทอด 129.- | ปลาหมึกย่าง 139.- | ปลาหมึกทอด 129.- | ปลาหมึกผัดกระเทียม 139.- | หอยแมลงภู่อบ 99.- | หอยทอด 89.-\n\n` +
        `🍟 **ของกินเล่น:** เฟรนช์ฟรายส์ 69.- | นักเก็ตไก่ 79.- | ชีสบอล 79.- | หอมทอด 69.- | ไก่ป๊อป 79.- | ข้าวโพดอบชีส 89.-\n\n` +
        `🍡 **ลูกชิ้น:** ลูกชิ้นปลา 59.- | ลูกชิ้นกุ้ง 69.- | ลูกชิ้นหมู 59.- | ไส้กรอกแดง 59.- | ปูอัด 69.- | รวมลูกชิ้น 99.-\n\n` +
        `🥤 **เครื่องดื่ม & น้ำดื่ม:** น้ำเปล่า 15.- | น้ำแร่ 20.- | น้ำอัดลม 25.- | ชามะนาว 35.- | ชาเย็น 35.- | น้ำแดง 30.- | น้ำมะนาว 35.-`,
      [
        { id: 'p-order', label: '🛒 เริ่มสั่งอาหาร', value: 'สั่งอาหาร', action: 'startOrder' },
        { id: 'p-rec', label: '⭐ เมนูแนะนำ', value: 'เมนูแนะนำ', action: 'recommend' },
        { id: 'p-promo', label: '🎁 โปรโมชั่น', value: 'โปรโมชั่น', action: 'showPromotions' },
      ]
    );
  };

  // -------------------------------------------------------------
  // 4. SAUCES & SPICE (Section 4)
  // -------------------------------------------------------------
  const showSauceResponse = () => {
    addBotMessage(
      `🌶️ **ระบบซอสและระดับความเผ็ดของทะเลถัง Red Sea:**\n\n` +
        `✨ **ซอส 4 รสชาติ:**\n` +
        `1. **Red Sea Original** — ซอสสูตรลับต้นตำรับ กลมกล่อม หอมกรุ่นเนยสดและเครื่องเทศเคจุน\n` +
        `2. **ซอสกระเทียม** — หอมกลิ่นกระเทียมสับและเนยสดแท้ ละมุนลิ้น ไม่เผ็ด เด็กทานได้\n` +
        `3. **ซอสเผ็ด** — เคจุนรสจัดจ้าน เผ็ดร้อนถึงใจ หอมพริกไทยดำ\n` +
        `4. **ซอสหม่าล่า** — หอมพริกฮวาเจียวและเครื่องเทศเสฉวน เผ็ดชาถึงใจ 🔥\n\n` +
        `🔥 **ระดับความเผ็ด 4 ระดับ:**\n` +
        `• ไม่เผ็ด | • เผ็ดน้อย | • เผ็ดกลาง (แนะนำ) | • เผ็ดมาก\n\n` +
        `💡 *ถ้าไม่ทานเผ็ด แนะนำ Red Sea Original หรือซอสกระเทียม และเลือกระดับ 'ไม่เผ็ด' ครับ* 😊`,
      [
        { id: 's-order', label: '🛒 สั่งอาหารพร้อมเลือกซอส', value: 'สั่งอาหาร', action: 'startOrder' },
        { id: 's-menu', label: '🍤 ดูเมนูทั้งหมด', value: 'ดูเมนู', action: 'showMenu' },
      ],
      'sauce_info'
    );
  };

  // -------------------------------------------------------------
  // 5. RESTAURANT INFO, LOCATION, HOURS, CONTACT (Section 10, 11, 12, 13)
  // -------------------------------------------------------------
  const showRestaurantInfoResponse = () => {
    addBotMessage(
      `🏠 **ข้อมูลร้าน Red Sea ทะเลถัง:**\n\n` +
        `• **ชื่อร้าน:** Red Sea (เรด ซี ทะเลถัง)\n` +
        `• **ประเภท:** ${RESTAURANT_INFO.type}\n` +
        `• **เวลาเปิด:** ${RESTAURANT_INFO.openingHours}\n` +
        `• **เปิด:** ${RESTAURANT_INFO.openingDays}\n` +
        `• **ที่ตั้ง:** ${RESTAURANT_INFO.address}\n` +
        `• **โทร:** ${RESTAURANT_INFO.phone}\n\n` +
        `🍽️ **บริการ:**\n` +
        `• รับประทานที่ร้าน\n` +
        `• จองโต๊ะล่วงหน้า\n` +
        `• รับกลับบ้าน (Takeaway)\n` +
        `• บริการส่งถึงบ้าน (Delivery ค่าส่งจำลอง 30 บาท) 🛵`,
      [
        { id: 'ri-order', label: '🛒 สั่งอาหาร', value: 'สั่งอาหาร', action: 'startOrder' },
        { id: 'ri-book', label: '🪑 จองโต๊ะ', value: 'จองโต๊ะ', action: 'startBooking' },
        { id: 'ri-deliv', label: '🛵 ส่งถึงบ้าน', value: 'ส่งถึงบ้าน', action: 'deliveryOrder' },
      ]
    );
  };

  const showLocationResponse = () => {
    addBotMessage(
      `📍 **ที่ตั้งร้าน Red Sea:**\n\nร้าน Red Sea ตั้งอยู่ที่ ${RESTAURANT_INFO.address} ครับ 📍\n\n(เปิดบริการทุกวัน 11:00–21:00 น. โทร: ${RESTAURANT_INFO.phone})`,
      [
        { id: 'l-contact', label: '💬 ติดต่อร้าน', value: 'ติดต่อร้าน', action: 'showContact' },
        { id: 'l-hours', label: '🕐 เวลาเปิด-ปิด', value: 'เวลาเปิด-ปิด', action: 'showHours' },
        { id: 'l-book', label: '🪑 จองโต๊ะล่วงหน้า', value: 'จองโต๊ะ', action: 'startBooking' },
      ],
      'location_info'
    );
  };

  const showHoursResponse = () => {
    addBotMessage(
      `Red Sea เปิดทุกวัน เวลา 11:00–21:00 น.ครับ 🕐\n(ครัวปิดรับออเดอร์สุดท้ายเวลา 20:30 น. ครับ 🦞)`,
      [
        { id: 'h-book', label: '🪑 จองโต๊ะ', value: 'จองโต๊ะ', action: 'startBooking' },
        { id: 'h-order', label: '🛒 สั่งอาหาร', value: 'สั่งอาหาร', action: 'startOrder' },
        { id: 'h-loc', label: '📍 ดูที่ตั้งร้าน', value: 'ที่ตั้งร้าน', action: 'showLocation' },
      ]
    );
  };

  const showContactResponse = () => {
    addBotMessage(
      `💬 **ช่องทางติดต่อร้าน Red Sea:**\n\n📞 **โทร:** ${RESTAURANT_INFO.phone} (${RESTAURANT_INFO.telDisplay})\n📱 **LINE:** ${RESTAURANT_INFO.lineId}\n📘 **Facebook:** ${RESTAURANT_INFO.facebook}\n📍 **ที่ตั้ง:** ${RESTAURANT_INFO.address}\n\n(ระบบต้นแบบจำลองสำหรับการสั่งอาหารและจองโต๊ะครับ)`,
      [
        { id: 'c-order', label: '🛒 สั่งอาหาร', value: 'สั่งอาหาร', action: 'startOrder' },
        { id: 'c-book', label: '🪑 จองโต๊ะ', value: 'จองโต๊ะ', action: 'startBooking' },
      ],
      'contact_info'
    );
  };

  const showDeliveryFAQResponse = () => {
    addBotMessage(
      `มีบริการส่งถึงบ้านครับ 🛵 สามารถสั่งผ่านเว็บไซต์ Red Sea ได้เลยครับ\n\n• **ค่าจัดส่ง:** ค่าส่งสำหรับระบบต้นแบบอยู่ที่ 30 บาทครับ\n• **พื้นที่จัดส่ง:** สำหรับเว็บไซต์ต้นแบบ ระบบสามารถรับที่อยู่จัดส่งจากลูกค้าได้ครับ`,
      [
        { id: 'del-start', label: '🛵 สั่งส่งถึงบ้านตอนนี้', value: 'สั่งส่งถึงบ้าน', action: 'deliveryOrder' },
        { id: 'del-menu', label: '🍤 ดูเมนูอาหาร', value: 'ดูเมนู', action: 'showMenu' },
      ]
    );
  };

  const showPaymentFAQResponse = () => {
    addBotMessage(
      `สำหรับระบบต้นแบบ สามารถจำลองการชำระเงินด้วยเงินสดหรือการโอนเงินได้ครับ 💳`,
      [
        { id: 'pay-order', label: '🛒 สั่งอาหาร', value: 'สั่งอาหาร', action: 'startOrder' },
        { id: 'pay-menu', label: '🍤 ดูเมนู', value: 'ดูเมนู', action: 'showMenu' },
      ]
    );
  };

  const showAllergyFAQResponse = () => {
    addBotMessage(
      `เมนูของ Red Sea มีวัตถุดิบจากอาหารทะเล เช่น กุ้ง ปู หอย และปลาหมึก หากมีอาการแพ้อาหาร กรุณาแจ้งพนักงานก่อนสั่งอาหารเพื่อสอบถามส่วนประกอบของเมนูครับ 🛡️\n\nนอกจากนี้ ในขั้นตอนการสั่งอาหารบนเว็บไซต์และในแชทบอท คุณสามารถเลือก **'ไม่รับวัตถุดิบบางอย่าง'** (เช่น ไม่เอากุ้ง, ไม่เอาปลาหมึก, ไม่เอาหอย, ไม่เอาปู ฯลฯ) ได้อย่างสะดวกครับ`,
      [
        { id: 'alg-order', label: '🛒 เริ่มสั่งอาหาร', value: 'สั่งอาหาร', action: 'startOrder' },
        { id: 'alg-menu', label: '🍤 ดูเมนูทะเลถัง', value: 'ดูหมวดทะเลถัง' },
      ]
    );
  };

  // -------------------------------------------------------------
  // 6. RECOMMENDATIONS (Section 1, 4, 5, 6) & BUCKET 1-4 PERSONS GUIDE
  // -------------------------------------------------------------
  const showBucketRecommendationFor1to4People = () => {
    addBotMessage(
      `🦐 **คู่มือแนะนำเมนูทะเลถัง Red Sea ที่เหมาะสำหรับ 1–4 คน:**\n\n` +
        `👤 **1. สำหรับ 1 คน — แนะนำ 'Red Sea Original' (199 บาท)**\n` +
        `• ขนาดพอดีอิ่มคนเดียว อัดแน่นด้วย กุ้ง หอย ปลาหมึก ข้าวโพดหวาน และมันฝรั่งต้มเนย\n` +
        `• คลุกเคล้าซอสสูตรเด็ดรสกลมกล่อม อิ่มอร่อยสุดคุ้ม\n\n` +
        `👥 **2. สำหรับ 2 คน — แนะนำ 'Seafood Mix' (299 บาท)** ⭐ *(ขายดีอันดับ 1)*\n` +
        `• มีทั้ง กุ้งแม่น้ำ ปูม้า หอยแมลงภู่ ปลาหมึก ข้าวโพด และมันฝรั่ง ปริมาณพอดีสำหรับ 2 ท่าน\n` +
        `• 🔥 *โปรสุดคุ้ม:* **RED SEA SET (349.-)** ได้ Seafood Mix + เฟรนช์ฟรายส์ (69.-) + น้ำเปล่า (15.-) ประหยัดทันที 34 บาท!\n\n` +
        `🦐 **3. สำหรับ 3 คน — แนะนำ 'Jumbo Seafood' (399 บาท)**\n` +
        `• ไซส์ใหญ่จุใจ กุ้งแม่น้ำตัวโต ปูม้าเนื้อแน่น หอยแมลงภู่นิวซีแลนด์ ปลาหมึกสด ไส้กรอก และผัก\n` +
        `• ปริมาณพอดีสำหรับ 2–3 คน อิ่มเต็มถัง\n\n` +
        `👨‍👩‍👧‍👦 **4. สำหรับ 4 คน — แนะนำ 'Red Sea Special' (499 บาท)** 👑 หรือ **FAMILY SET (499.-)**\n` +
        `• รวมซีฟู้ดพรีเมียมจัดเต็ม กุ้งแม่น้ำจัมโบ้ ปูม้าตัวใหญ่ หอยเชลล์ หอยแมลงภู่นิวซีแลนด์ หมึกทั้งตัว ไส้กรอกชีส และผักรวม\n` +
        `• อิ่มอร่อยฟินยกโต๊ะสำหรับ 3–4 คน หรือกลุ่มเพื่อน/ครอบครัวครับ\n\n` +
        `✨ *ทุกชุดเลือกซอส (Original/กระเทียม/เผ็ด/หม่าล่า) และระดับความเผ็ด (ไม่เผ็ด - เผ็ดมาก) ได้ฟรีครับ!*`,
      [
        { id: 'b-rec-1', label: '👤 1 คน: Original (199.-)', value: 'แนะนำสำหรับ 1 คน' },
        { id: 'b-rec-2', label: '👥 2 คน: Seafood Mix (299.-)', value: 'แนะนำสำหรับ 2 คน' },
        { id: 'b-rec-3', label: '🦐 3 คน: Jumbo (399.-)', value: 'แนะนำสำหรับ 3 คน' },
        { id: 'b-rec-4', label: '👨‍👩‍👧‍👦 4 คน: Special (499.-)', value: 'แนะนำสำหรับ 4 คน' },
        { id: 'b-rec-promo', label: '🎁 โปรโมชั่นเซ็ตสุดคุ้ม', value: 'มีโปรโมชั่นไหม', action: 'showPromotions' },
        { id: 'b-rec-order', label: '🛒 เริ่มสั่งอาหาร', value: 'สั่งอาหาร', action: 'startOrder' },
      ],
      'recommendation'
    );
  };

  const startRecommendationFlow = () => {
    setFlowState({
      step: 'recommending_choice',
      recommendationState: {},
    });

    addBotMessage(
      `🦐 **ยินดีแนะนำเมนูทะเลถังและอาหารที่เหมาะกับคุณครับ!**\n\n` +
        `• สำหรับ **1 ท่าน:** แนะนำ **Red Sea Original (199.-)**\n` +
        `• สำหรับ **2 ท่าน:** แนะนำ **Seafood Mix (299.-)** ⭐ *(ยอดนิยม)* หรือ **RED SEA SET (349.-)**\n` +
        `• สำหรับ **3 ท่าน:** แนะนำ **Jumbo Seafood (399.-)**\n` +
        `• สำหรับ **4 ท่าน:** แนะนำ **Red Sea Special (499.-)** 👑 หรือ **FAMILY SET (499.-)**\n\n` +
        `วันนี้มาทานกี่ท่าน หรือมีงบประมาณเท่าไหร่ กดเลือกหรือพิมพ์บอกผมได้เลยครับ 😊`,
      [
        { id: 'rec-all-1to4', label: '🦐 แนะนำ 1-4 คนทั้งหมด', value: 'แนะนำเมนูถังสำหรับ 1-4 คน' },
        { id: 'rec-p1', label: '👤 มาทาน 1 คน (199.-)', value: 'แนะนำสำหรับ 1 คน' },
        { id: 'rec-p2', label: '👥 มาทาน 2 คน (299.-)', value: 'แนะนำสำหรับ 2 คน' },
        { id: 'rec-p3', label: '🦐 มาทาน 3 คน (399.-)', value: 'แนะนำสำหรับ 3 คน' },
        { id: 'rec-p4', label: '👨‍👩‍👧‍👦 มาทาน 4 คน (499.-)', value: 'แนะนำสำหรับ 4 คน' },
        { id: 'rec-b200', label: '💰 งบ 200 บาท', value: 'มีงบ 200 บาท' },
        { id: 'rec-b300', label: '💰 งบ 300 บาท', value: 'มีงบ 300 บาท' },
        { id: 'rec-b500', label: '💰 งบ 500 บาท', value: 'มีงบ 500 บาท' },
        { id: 'rec-nospicy', label: '🥬 ไม่กินเผ็ด', value: 'ไม่กินเผ็ดควรเลือกซอสอะไร' },
        { id: 'rec-promo', label: '🎁 โปรโมชั่น', value: 'มีโปรโมชั่นไหม', action: 'showPromotions' },
      ]
    );
  };

  const handleRecommendationByPeople = (numPeople: number) => {
    if (numPeople === 1) {
      addBotMessage(
        `👤 **สำหรับ 1 ท่าน (ทานคนเดียว):**\n\n` +
          `แนะนำ 🦐 **Red Sea Original** ราคา **199 บาท** ครับ!\n\n` +
          `• **ความจุ:** เหมาะสำหรับ 1 ท่าน อิ่มเดี่ยวกำลังดี\n` +
          `• **วัตถุดิบ:** กุ้งสด หอยสด ปลาหมึกสด ข้าวโพดหวาน และมันฝรั่งต้มเนย\n` +
          `• **รสชาติ:** เสิร์ฟพร้อมซอสสูตรเด็ด เลือกระดับความเผ็ดได้ตามชอบ\n\n` +
          `💡 *แนะนำสั่งคู่กับ:* น้ำเปล่า (15.-) หรือ ชาเย็น (35.-) เพื่อความสดชื่นครับ ✨`,
        [
          { id: 'rec-ord-orig', label: '🛒 สั่ง Red Sea Original (199.-)', value: 'เอา Red Sea Original' },
          { id: 'rec-fries', label: '🍟 เพิ่มเฟรนช์ฟรายส์ (+69.-)', value: 'สั่ง เฟรนช์ฟรายส์' },
          { id: 'rec-p-all', label: '📋 ดูแนะนำ 1-4 คนทั้งหมด', value: 'แนะนำเมนูถังสำหรับ 1-4 คน' },
          { id: 'rec-p2', label: '👥 ดูสำหรับ 2 คน', value: 'แนะนำสำหรับ 2 คน' },
        ]
      );
    } else if (numPeople === 2) {
      addBotMessage(
        `👥 **สำหรับ 2 ท่าน (คู่รัก / เพื่อน 2 คน):**\n\n` +
          `แนะนำ 🦐 **Seafood Mix** ราคา **299 บาท** ครับ ⭐ *(เมนูขายดีอันดับ 1)*\n\n` +
          `• **ความจุ:** เหมาะสำหรับ 1–2 ท่าน ปริมาณกำลังพอดี\n` +
          `• **วัตถุดิบ:** กุ้งแม่น้ำ ปูม้า หอยแมลงภู่ ปลาหมึก ข้าวโพดหวาน และมันฝรั่ง\n\n` +
          `🔥 **หรือเลือกเซ็ตสุดคุ้ม:** **RED SEA SET (349.-)**\n` +
          `ได้ Seafood Mix + เฟรนช์ฟรายส์ (69.-) + น้ำเปล่า (15.-) ประหยัดทันที 34 บาทครับ! ✨`,
        [
          { id: 'rec-ord-mix', label: '🛒 สั่ง Seafood Mix (299.-)', value: 'เอา Seafood Mix' },
          { id: 'rec-ord-promo', label: '🔥 สั่ง RED SEA SET (349.-)', value: 'สั่ง RED SEA SET' },
          { id: 'rec-fries', label: '🍟 เพิ่มเฟรนช์ฟรายส์ (+69.-)', value: 'สั่ง เฟรนช์ฟรายส์' },
          { id: 'rec-book2', label: '🪑 จองโต๊ะ 2 คน', value: 'จองโต๊ะ 2 คน' },
          { id: 'rec-p-all', label: '📋 ดูแนะนำ 1-4 คนทั้งหมด', value: 'แนะนำเมนูถังสำหรับ 1-4 คน' },
        ]
      );
    } else if (numPeople === 3) {
      addBotMessage(
        `🦐 **สำหรับ 3 ท่าน (กลุ่มเพื่อน 2-3 คน):**\n\n` +
          `แนะนำ 🔥 **Jumbo Seafood** ราคา **399 บาท** ครับ!\n\n` +
          `• **ความจุ:** เหมาะสำหรับ 2–3 ท่าน ไซส์ L จุใจ\n` +
          `• **วัตถุดิบ:** กุ้งแม่น้ำตัวใหญ่ ปูม้าเนื้อแน่น หอยแมลงภู่นิวซีแลนด์ ปลาหมึกกล้วยสด ไส้กรอก และผักเครื่องเคียง\n\n` +
          `💡 *หรือถ้าต้องการของกินเล่นหลากหลาย:* แนะนำ **Family Set (499.-)** เซ็ตใหญ่ครบครันพร้อมเครื่องดื่มครับ`,
        [
          { id: 'rec-ord-jumbo', label: '🦐 สั่ง Jumbo Seafood (399.-)', value: 'เอา Jumbo Seafood' },
          { id: 'rec-ord-fam', label: '👨‍👩‍👧‍👦 สั่ง Family Set (499.-)', value: 'สั่ง Family Set' },
          { id: 'rec-book3', label: '🪑 จองโต๊ะ 3 คน', value: 'จองโต๊ะ' },
          { id: 'rec-p-all', label: '📋 ดูแนะนำ 1-4 คนทั้งหมด', value: 'แนะนำเมนูถังสำหรับ 1-4 คน' },
        ]
      );
    } else {
      addBotMessage(
        `👨‍👩‍👧‍👦 **สำหรับ 4 ท่าน (ครอบครัว / กลุ่มเพื่อน 4 คน):**\n\n` +
          `แนะนำ 👑 **Red Sea Special (499.-)** หรือ **FAMILY SET (499.-)** ครับ!\n\n` +
          `• **Red Sea Special (499.-):** รวมซีฟู้ดจัดเต็ม กุ้งแม่น้ำจัมโบ้ ปูม้าตัวโต หอยเชลล์ หอยแมลงภู่นิวซีแลนด์ ปลาหมึกทั้งตัว ไส้กรอกชีส และผักรวม อิ่มจุใจ 4 คน\n` +
          `• **Family Set (499.-):** เซ็ตสุดคุ้มรวมทะเลถังใหญ่ + ของกินเล่น (ชีสบอล/เฟรนช์ฟรายส์) + เครื่องดื่ม 2 แก้ว\n\n` +
          `💡 *แนะนำสั่งเพิ่ม:* ลูกชิ้นรวมทอด (89.-) หรือ ข้าวโพดอบชีส (79.-) ทานคู่กันเข้ากันมากครับ ✨`,
        [
          { id: 'rec-ord-spec', label: '👑 สั่ง Red Sea Special (499.-)', value: 'เอา Red Sea Special' },
          { id: 'rec-ord-fam', label: '👨‍👩‍👧‍👦 สั่ง Family Set (499.-)', value: 'สั่ง Family Set' },
          { id: 'rec-book4', label: '🪑 จองโต๊ะ 4 คน', value: 'จองโต๊ะ 4 คน' },
          { id: 'rec-balls', label: '🍡 เพิ่มลูกชิ้นรวม (89.-)', value: 'สั่ง รวมลูกชิ้น' },
          { id: 'rec-p-all', label: '📋 ดูแนะนำ 1-4 คนทั้งหมด', value: 'แนะนำเมนูถังสำหรับ 1-4 คน' },
        ]
      );
    }
  };

  const handleRecommendationByBudget = (budget: number) => {
    if (budget <= 200) {
      addBotMessage(
        `💰 **งบ 200 บาท แนะนำ:**\n\n🦐 **Red Sea Original (199.-)** — เหมาะสำหรับ 1 คน อิ่มเดี่ยวสุดคุ้ม กุ้ง หอย ปลาหมึก ข้าวโพด มันฝรั่ง`,
        [
          { id: 'rec-b-orig', label: '🦐 สั่ง Red Sea Original (199.-)', value: 'เอา Red Sea Original' },
          { id: 'rec-b-menu', label: '📋 ดูเมนูอื่น', value: 'ดูเมนู', action: 'showMenu' },
          { id: 'rec-b-all', label: '📋 ดูแนะนำ 1-4 คนทั้งหมด', value: 'แนะนำเมนูถังสำหรับ 1-4 คน' },
        ]
      );
    } else if (budget <= 300) {
      addBotMessage(
        `💰 **งบ 300 บาท แนะนำ:**\n\n⭐ **Seafood Mix (299.-)** — เมนูขายดีอันดับ 1 เหมาะสำหรับ 1–2 คน มีกุ้ง ปู หอย ปลาหมึก ข้าวโพด มันฝรั่ง ครบครันครับ`,
        [
          { id: 'rec-b-mix', label: '⭐ สั่ง Seafood Mix (299.-)', value: 'เอา Seafood Mix' },
          { id: 'rec-b-promo', label: '🔥 ดู RED SEA SET (349.-)', value: 'สั่ง RED SEA SET' },
          { id: 'rec-b-menu', label: '📋 ดูเมนูอื่น', value: 'ดูเมนู', action: 'showMenu' },
        ]
      );
    } else {
      addBotMessage(
        `💰 **งบ 500 บาท แนะนำ:**\n\n` +
          `• 👑 **Red Sea Special (499.-):** ทะเลถังพรีเมียม กุ้งจัมโบ้ ปูม้า หอยเชลล์ หมึกทั้งตัว ไส้กรอกชีส (สำหรับ 3-4 คน)\n` +
          `• 👨‍👩‍👧‍👦 **Family Set (499.-):** เซ็ตสุดคุ้มรวมทะเลถังใหญ่ + ของกินเล่น + เครื่องดื่ม 2 แก้ว`,
        [
          { id: 'rec-b-spec', label: '👑 สั่ง Red Sea Special (499.-)', value: 'เอา Red Sea Special' },
          { id: 'rec-b-fam', label: '👨‍👩‍👧‍👦 สั่ง Family Set (499.-)', value: 'สั่ง Family Set' },
          { id: 'rec-b-jumbo', label: '🦐 สั่ง Jumbo Seafood (399.-)', value: 'เอา Jumbo Seafood' },
          { id: 'rec-b-all', label: '📋 ดูแนะนำ 1-4 คนทั้งหมด', value: 'แนะนำเมนูถังสำหรับ 1-4 คน' },
        ]
      );
    }
  };

  // -------------------------------------------------------------
  // 7. TABLE BOOKING FLOW (Section 9)
  // -------------------------------------------------------------
  const startBookingFlow = (initialGuests?: string) => {
    setFlowState({
      step: 'booking_date',
      pendingBooking: initialGuests ? { guests: initialGuests } : {},
    });

    const today = new Date();
    const dynamicDateButtons = [
      { id: 'b-today', label: '📅 วันนี้', value: formatThaiDate(today.toISOString().split('T')[0]) },
    ];

    const tmrw = new Date(today);
    tmrw.setDate(today.getDate() + 1);
    dynamicDateButtons.push({
      id: 'b-tmrw',
      label: `📅 พรุ่งนี้ (${tmrw.getDate()} ${THAI_MONTHS[tmrw.getMonth()].short})`,
      value: formatThaiDate(tmrw.toISOString().split('T')[0]),
    });

    const nextDay = new Date(today);
    nextDay.setDate(today.getDate() + 2);
    const dayNames = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสฯ', 'ศุกร์', 'เสาร์'];
    dynamicDateButtons.push({
      id: 'b-next',
      label: `📅 ${dayNames[nextDay.getDay()]} (${nextDay.getDate()} ${THAI_MONTHS[nextDay.getMonth()].short})`,
      value: formatThaiDate(nextDay.toISOString().split('T')[0]),
    });

    addBotMessage(
      `🪑 **ระบบจองโต๊ะร้าน Red Sea**\n\n1. ขอทราบ **วันที่ต้องการจอง** ครับ (กดเลือกหรือพิมพ์ระบุวันที่ได้เลยครับ):`,
      dynamicDateButtons,
      'date_picker'
    );
  };

  const handleBookingDateStep = (dateText: string) => {
    const cleanDate = dateText.replace('จองโต๊ะ', '').replace('วันที่', '').trim() || 'วันนี้';
    setFlowState((prev) => ({
      ...prev,
      step: 'booking_time',
      pendingBooking: { ...prev.pendingBooking, date: cleanDate },
    }));

    addBotMessage(
      `วันที่ **${cleanDate}** ครับ 👍\n\n2. ขอทราบ **เวลาที่ต้องการ** ครับ (ร้านเปิด 11:00–21:00 น.):`,
      [
        { id: 'bt-12', label: '⏰ 12:00 น.', value: '12:00 น.' },
        { id: 'bt-13', label: '⏰ 13:00 น.', value: '13:00 น.' },
        { id: 'bt-1730', label: '⏰ 17:30 น.', value: '17:30 น.' },
        { id: 'bt-18', label: '⏰ 18:00 น. (ยอดนิยม)', value: '18:00 น.' },
        { id: 'bt-19', label: '⏰ 19:00 น.', value: '19:00 น.' },
        { id: 'bt-20', label: '⏰ 20:00 น.', value: '20:00 น.' },
      ]
    );
  };

  const handleBookingTimeStep = (timeText: string) => {
    const pendingGuests = flowState.pendingBooking?.guests;

    setFlowState((prev) => ({
      ...prev,
      step: pendingGuests ? 'booking_name' : 'booking_guests',
      pendingBooking: { ...prev.pendingBooking, time: timeText },
    }));

    if (pendingGuests) {
      addBotMessage(
        `เวลา **${timeText}** สำหรับ **${pendingGuests}** ครับ ✨\n\n4. ขอทราบ **ชื่อผู้จอง** ครับ (พิมพ์ชื่อส่งมาได้เลยครับ):`
      );
    } else {
      addBotMessage(
        `เวลา **${timeText}** ครับ 👍\n\n3. ขอทราบ **จำนวนคน** ครับ:`,
        [
          { id: 'bg-1', label: '👥 1–2 คน', value: '1–2 คน' },
          { id: 'bg-2', label: '👨‍👩‍👧 3–4 คน', value: '3–4 คน' },
          { id: 'bg-3', label: '🎉 5–6 คน', value: '5–6 คน' },
          { id: 'bg-4', label: '🌟 7–10 คน', value: '7–10 คน' },
        ]
      );
    }
  };

  const handleBookingGuestsStep = (guestsText: string) => {
    setFlowState((prev) => ({
      ...prev,
      step: 'booking_name',
      pendingBooking: { ...prev.pendingBooking, guests: guestsText },
    }));

    addBotMessage(
      `สำหรับ **${guestsText}** ครับ ✨\n\n4. ขอทราบ **ชื่อผู้จอง** ครับ (พิมพ์ชื่อส่งมาได้เลยครับ):`
    );
  };

  const handleBookingNameStep = (nameText: string) => {
    setFlowState((prev) => ({
      ...prev,
      step: 'booking_phone',
      pendingBooking: { ...prev.pendingBooking, name: nameText.trim() },
    }));

    addBotMessage(
      `คุณ **${nameText.trim()}** ครับ 🙏\n\n5. ขอทราบ **เบอร์โทรศัพท์** สำหรับติดต่อยืนยันครับ:`
    );
  };

  const handleBookingPhoneStep = (phoneText: string) => {
    const pending = flowState.pendingBooking || {};
    const completedBooking: TableBooking = {
      bookingId: `RS-BK-${Math.floor(1000 + Math.random() * 9000)}`,
      name: pending.name || 'คุณลูกค้า',
      phone: phoneText.trim(),
      date: pending.date || 'วันนี้',
      time: pending.time || '18:00 น.',
      guests: pending.guests || '2 คน',
      createdAt: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
    };

    setFlowState((prev) => ({
      ...prev,
      step: 'booking_confirm',
      pendingBooking: completedBooking,
    }));

    addBotMessage(
      `📋 **สรุปการจองโต๊ะ**\n\n` +
        `• **วันที่:** ${completedBooking.date}\n` +
        `• **เวลา:** ${completedBooking.time}\n` +
        `• **จำนวน:** ${completedBooking.guests}\n` +
        `• **ชื่อ:** ${completedBooking.name}\n` +
        `• **เบอร์โทร:** ${completedBooking.phone}\n\n` +
        `กรุณากดยืนยันการจองโต๊ะครับ 👇`,
      [
        { id: 'bconf-yes', label: '✅ ยืนยันการจอง', value: 'ยืนยันการจอง' },
        { id: 'bconf-edit', label: '🔄 แก้ไขข้อมูล', value: 'แก้ไขข้อมูล', action: 'startBooking' },
      ],
      'booking_summary',
      completedBooking
    );
  };

  const handleConfirmFinalBooking = () => {
    setFlowState({ step: 'idle', pendingBooking: {} });

    addBotMessage(
      `จองโต๊ะเรียบร้อยแล้วครับ 🎉\nRed Sea ขอบคุณที่เลือกใช้บริการครับ`,
      [
        { id: 'b-order-pre', label: '🛒 สั่งอาหารล่วงหน้า', value: 'สั่งอาหาร', action: 'startOrder' },
        { id: 'b-view-menu', label: '📋 ดูเมนูอาหาร', value: 'ดูเมนู', action: 'showMenu' },
        { id: 'b-home', label: '🔙 กลับเมนูหลัก', value: 'กลับเมนูหลัก', action: 'mainMenu' },
      ]
    );
  };

  // -------------------------------------------------------------
  // 8. ORDER WIZARD FLOW (Section 7 & 8)
  // -------------------------------------------------------------
  const startOrderFlow = (preselectedItem?: MenuItem) => {
    if (preselectedItem) {
      if (preselectedItem.isBucket) {
        setFlowState({
          step: 'order_sauce',
          pendingOrder: { menuItem: preselectedItem, quantity: 1, diningType: 'takeaway' },
        });

        addBotMessage(
          `คุณเลือก: 🦐 **${preselectedItem.name}** (${preselectedItem.price}.-)\n\n🌶️ **ขั้นตอนที่ 2: เลือกซอสสูตรเด็ด (ฟรี):**\nต้องการรับเป็นซอสสูตรไหนครับ?`,
          SAUCE_OPTIONS.map((sauce) => ({
            id: `sauce-${sauce.id}`,
            label: `${sauce.icon} ${sauce.name}`,
            value: sauce.name,
          }))
        );
      } else {
        setFlowState({
          step: 'order_sides',
          pendingOrder: { menuItem: preselectedItem, quantity: 1, diningType: 'takeaway' },
        });

        addBotMessage(
          `คุณเลือก: 🍤 **${preselectedItem.name}** (${preselectedItem.price}.-)\n\n🍽️ **ขั้นตอนที่ 3: ต้องการสั่งเมนูอื่นๆ เพิ่มเติมไหมครับ?**\n(ของทานเล่น, ลูกชิ้น, ข้าว หรือเครื่องดื่มเย็นๆ ชื่นใจ)`,
          [
            { id: 'side-none', label: '❌ ไม่รับเพิ่ม (ไปสรุปรายการ)', value: 'ไม่รับเพิ่ม' },
            { id: 'side-fries', label: '🍟 เพิ่มเฟรนช์ฟรายส์ (+69.-)', value: 'เพิ่มเฟรนช์ฟรายส์' },
            { id: 'side-cheese', label: '🧀 เพิ่มชีสบอล (+79.-)', value: 'เพิ่มชีสบอล' },
            { id: 'side-corn', label: '🌽 เพิ่มข้าวโพดหวาน (+30.-)', value: 'เพิ่มข้าวโพดหวาน' },
            { id: 'side-shrimp', label: '🍤 เพิ่มกุ้งเผา (+159.-)', value: 'เพิ่มกุ้งเผา' },
            { id: 'side-drink', label: '🥤 เพิ่มชาเย็น (+35.-)', value: 'เพิ่มชาเย็น' },
            { id: 'side-water', label: '💧 เพิ่มน้ำเปล่า (+15.-)', value: 'เพิ่มน้ำเปล่า' },
          ]
        );
      }
    } else {
      setFlowState({ step: 'order_select_item', pendingOrder: { diningType: 'takeaway' } });

      addBotMessage(
        `🦐 **ต้องการเมนูทะเลถังเซ็ตไหนดีครับ?**\n\n` +
          `• 👤 **1 คน:** **Red Sea Original (199.-)** — พอดีอิ่มเดี่ยว กุ้ง หอย หมึก ข้าวโพด มันฝรั่ง\n` +
          `• 👥 **2 คน:** **Seafood Mix (299.-)** ⭐ *(ยอดนิยมอันดับ 1)* — กุ้ง ปู หอย หมึก ครบเครื่อง\n` +
          `• 🦐 **3 คน:** **Jumbo Seafood (399.-)** — จัมโบ้ไซส์ L ซีฟู้ดแน่นๆ จุใจ\n` +
          `• 👨‍👩‍👧‍👦 **4 คน:** **Red Sea Special (499.-)** 👑 — พรีเมียม ปูม้า กุ้งแม่น้ำ หอยเชลล์ หมึก\n` +
          `• 🔥 **RED SEA SET (349.-)** — เซ็ตสุดคุ้ม (Seafood Mix + เฟรนช์ฟรายส์ + น้ำเปล่าฟรี)\n` +
          `• 👨‍👩‍👧‍👦 **FAMILY SET (499.-)** — เซ็ตใหญ่สำหรับครอบครัว 3–4 คน\n\n` +
          `กดเลือกเซ็ตทะเลถังที่ต้องการได้เลยครับ 👇`,
        [
          { id: 'o-mix', label: '⭐ Seafood Mix (299.-)', value: 'เอา Seafood Mix' },
          { id: 'o-orig', label: '🦐 Red Sea Original (199.-)', value: 'เอา Red Sea Original' },
          { id: 'o-jumbo', label: '🦐 Jumbo Seafood (399.-)', value: 'เอา Jumbo Seafood' },
          { id: 'o-spec', label: '👑 Red Sea Special (499.-)', value: 'เอา Red Sea Special' },
          { id: 'o-p-redsea', label: '🔥 RED SEA SET (349.-)', value: 'สั่ง RED SEA SET' },
          { id: 'o-p-fam', label: '👨‍👩‍👧‍👦 FAMILY SET (499.-)', value: 'สั่ง FAMILY SET' },
          { id: 'o-other', label: '🍤 ดูเมนูอาหารทะเลอื่นๆ', value: 'ดูเมนู', action: 'showMenu' },
        ]
      );
    }
  };

  const startDeliveryOrderFlow = () => {
    setFlowState({ step: 'order_select_item', pendingOrder: { diningType: 'delivery' } });

    addBotMessage(
      `🛵 **สั่งอาหารถึงบ้าน (Delivery - ค่าส่งจำลอง 30 บาท)**\n\n🦐 **ต้องการเมนูทะเลถังเซ็ตไหนดีครับ?**`,
      [
        { id: 'del-mix', label: '⭐ Seafood Mix (299.-)', value: 'เอา Seafood Mix' },
        { id: 'del-orig', label: '🦐 Red Sea Original (199.-)', value: 'เอา Red Sea Original' },
        { id: 'del-jumbo', label: '🦐 Jumbo Seafood (399.-)', value: 'เอา Jumbo Seafood' },
        { id: 'del-spec', label: '👑 Red Sea Special (499.-)', value: 'เอา Red Sea Special' },
        { id: 'del-redsea-set', label: '🔥 RED SEA SET (349.-)', value: 'สั่ง RED SEA SET' },
        { id: 'del-fam-set', label: '👨‍👩‍👧‍👦 FAMILY SET (499.-)', value: 'สั่ง FAMILY SET' },
      ]
    );
  };

  const handleOrderSelectItemStep = (item: MenuItem) => {
    if (item.isBucket) {
      setFlowState((prev) => ({
        ...prev,
        step: 'order_sauce',
        pendingOrder: { ...prev.pendingOrder, menuItem: item, quantity: 1 },
      }));

      addBotMessage(
        `คุณเลือก: 🦐 **${item.name}** (${item.price}.-)\n\n🌶️ **ขั้นตอนที่ 2: เลือกซอสสูตรเด็ด (ฟรี):**\n\n` +
          `• 🥫 **Red Sea Original** — สูตรลับต้นตำรับ กลมกล่อม หอมเนยเคจุน\n` +
          `• 🧄 **ซอสกระเทียม** — หอมกระเทียมสับและเนยสดแท้ ละมุนลิ้น (ไม่เผ็ด)\n` +
          `• 🌶️ **ซอสเผ็ด** — รสเผ็ดจัดจ้านสไตล์เคจุน เข้มข้นถึงใจ\n` +
          `• 🌶️ **ซอสหม่าล่า** — หอมเครื่องเทศเสฉวน ชาลิ้น อร่อยเด็ด\n\n` +
          `กดเลือกซอสที่ชอบได้เลยครับ 👇`,
        SAUCE_OPTIONS.map((sauce) => ({
          id: `sauce-${sauce.id}`,
          label: `${sauce.icon} ${sauce.name}`,
          value: sauce.name,
        }))
      );
    } else {
      setFlowState((prev) => ({
        ...prev,
        step: 'order_sides',
        pendingOrder: { ...prev.pendingOrder, menuItem: item, quantity: 1 },
      }));

      addBotMessage(
        `คุณเลือก: 🍤 **${item.name}** (${item.price}.-)\n\n🍽️ **ขั้นตอนที่ 3: ต้องการสั่งเมนูอื่นๆ เพิ่มเติมไหมครับ?**\n(ของทานเล่น, ลูกชิ้น หรือเครื่องดื่มเย็นๆ)`,
        [
          { id: 'side-none', label: '❌ ไม่รับเพิ่ม (ไปสรุปรายการ)', value: 'ไม่รับเพิ่ม' },
          { id: 'side-fries', label: '🍟 เพิ่มเฟรนช์ฟรายส์ (+69.-)', value: 'เพิ่มเฟรนช์ฟรายส์' },
          { id: 'side-cheese', label: '🧀 เพิ่มชีสบอล (+79.-)', value: 'เพิ่มชีสบอล' },
          { id: 'side-drink', label: '🥤 เพิ่มชาเย็น (+35.-)', value: 'เพิ่มชาเย็น' },
          { id: 'side-water', label: '💧 เพิ่มน้ำเปล่า (+15.-)', value: 'เพิ่มน้ำเปล่า' },
        ]
      );
    }
  };

  const handleOrderQuantityStep = (qty: number) => {
    const item = flowState.pendingOrder?.menuItem || ALL_MENU_ITEMS[1];

    if (item.isBucket) {
      setFlowState((prev) => ({
        ...prev,
        step: 'order_sauce',
        pendingOrder: { ...prev.pendingOrder, menuItem: item, quantity: qty },
      }));

      addBotMessage(
        `จำนวน **${qty} ถัง** ครับ 🪣\n\n🌶️ **ขั้นตอนที่ 2: เลือกซอสสูตรเด็ด (ฟรี):**\nต้องการเลือกซอสอะไรครับ?`,
        SAUCE_OPTIONS.map((sauce) => ({
          id: `sauce-${sauce.id}`,
          label: `${sauce.icon} ${sauce.name}`,
          value: sauce.name,
        }))
      );
    } else {
      setFlowState((prev) => ({
        ...prev,
        step: 'order_sides',
        pendingOrder: { ...prev.pendingOrder, menuItem: item, quantity: qty },
      }));

      addBotMessage(
        `จำนวน **${qty} ที่** ครับ 👍\n\n🍽️ **ขั้นตอนที่ 3: มีเมนูอื่นๆ เพิ่มเติมไหมครับ?**`,
        [
          { id: 'side-none', label: '❌ ไม่รับเพิ่ม (ไปสรุปรายการ)', value: 'ไม่รับเพิ่ม' },
          { id: 'side-fries', label: '🍟 เพิ่มเฟรนช์ฟรายส์ (+69.-)', value: 'เพิ่มเฟรนช์ฟรายส์' },
          { id: 'side-cheese', label: '🧀 เพิ่มชีสบอล (+79.-)', value: 'เพิ่มชีสบอล' },
          { id: 'side-drink', label: '🥤 เพิ่มชาเย็น (+35.-)', value: 'เพิ่มชาเย็น' },
          { id: 'side-water', label: '💧 เพิ่มน้ำเปล่า (+15.-)', value: 'เพิ่มน้ำเปล่า' },
        ]
      );
    }
  };

  const handleOrderSauceStep = (sauce: SauceOption) => {
    setFlowState((prev) => ({
      ...prev,
      step: 'order_spice',
      pendingOrder: { ...prev.pendingOrder, sauce },
    }));

    addBotMessage(
      `เลือก **${sauce.name}** เรียบร้อยครับ ✨\n\n🔥 **เลือกระดับความเผ็ดสำหรับซอส ${sauce.name}:**`,
      SPICE_LEVELS.map((spice) => ({
        id: `spice-${spice.id}`,
        label: `${spice.name} ${spice.level > 0 ? '🔥'.repeat(spice.level) : '🟢'}`,
        value: spice.name,
      }))
    );
  };

  const handleOrderSpiceStep = (spice: SpiceLevelOption) => {
    setFlowState((prev) => ({
      ...prev,
      step: 'order_sides',
      pendingOrder: { ...prev.pendingOrder, spiceLevel: spice },
    }));

    addBotMessage(
      `เลือกระดับ: **${spice.name}** 🌶️\n\n🍽️ **ขั้นตอนที่ 3: มีเมนูอื่นๆ เพิ่มเติมไหมครับ?**\n(ของทานเล่น, ลูกชิ้น, ข้าว หรือเครื่องดื่มเย็นๆ ชื่นใจ)`,
      [
        { id: 'side-none', label: '❌ ไม่รับเพิ่ม (ไปสรุปรายการ)', value: 'ไม่รับเพิ่ม' },
        { id: 'side-fries', label: '🍟 เพิ่มเฟรนช์ฟรายส์ (+69.-)', value: 'เพิ่มเฟรนช์ฟรายส์' },
        { id: 'side-cheeseball', label: '🧀 เพิ่มชีสบอล (+79.-)', value: 'เพิ่มชีสบอล' },
        { id: 'side-corn', label: '🌽 เพิ่มข้าวโพดหวาน (+30.-)', value: 'เพิ่มข้าวโพดหวาน' },
        { id: 'side-shrimp', label: '🍤 เพิ่มกุ้งเผา (+159.-)', value: 'เพิ่มกุ้งเผา' },
        { id: 'side-drink', label: '🥤 เพิ่มชาเย็น (+35.-)', value: 'เพิ่มชาเย็น' },
        { id: 'side-water', label: '💧 เพิ่มน้ำเปล่า (+15.-)', value: 'เพิ่มน้ำเปล่า' },
      ]
    );
  };

  const handleOrderSidesStep = (sideDishOption: SideDish | null) => {
    const sides: { side: SideDish; quantity: number }[] = sideDishOption
      ? [{ side: sideDishOption, quantity: 1 }]
      : [];

    const isDelivery = flowState.pendingOrder?.diningType === 'delivery';

    if (isDelivery) {
      setFlowState((prev) => ({
        ...prev,
        step: 'delivery_name',
        pendingOrder: { ...prev.pendingOrder, sideDishes: sides, deliveryFee: 30 },
      }));

      const sideNotice =
        sides.length > 0
          ? `เพิ่ม **${sides[0].side.name} (+${sides[0].side.price}.-)** เรียบร้อยครับ ✨\n\n`
          : '';

      addBotMessage(
        `${sideNotice}🛵 **บริการส่งถึงบ้าน (Delivery - ค่าส่ง 30 บาท)**\n\nขอทราบ **ชื่อผู้รับ** ครับ (พิมพ์ชื่อส่งมาได้เลยครับ):`
      );
    } else {
      const item = flowState.pendingOrder?.menuItem || ALL_MENU_ITEMS[0];
      const qty = flowState.pendingOrder?.quantity || 1;
      const sauce = flowState.pendingOrder?.sauce || (item.isBucket ? SAUCE_OPTIONS[0] : undefined);
      const spiceLevel = flowState.pendingOrder?.spiceLevel || (item.isBucket ? SPICE_LEVELS[2] : undefined);
      const sideTotal = sides.reduce((acc: number, s: any) => acc + s.side.price * s.quantity, 0);
      const totalPrice = (item.price + sideTotal) * qty;

      const newCartItem: CartItem = {
        cartItemId: `chat-step-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        menuItem: item,
        quantity: qty,
        sauce,
        spiceLevel,
        sideDishes: sides,
        note: '[สั่งผ่านแชตแบบทีละขั้นตอน]',
        totalPrice,
      };

      // Add to cart automatically
      onAddToCart(newCartItem);
      setFlowState({ step: 'idle', pendingOrder: {} });

      let summaryText = `🎉 **สรุปรายการคำสั่งซื้อเรียบร้อยแล้วครับ!** 🦐\n\n`;
      summaryText += `• **เมนู:** ${item.name} (${item.price}.-) x ${qty} ${item.isBucket ? 'ถัง' : 'ที่'}\n`;
      if (sauce) {
        summaryText += `• **ซอส (ฟรี):** ${sauce.name}\n`;
      }
      if (spiceLevel) {
        summaryText += `• **ระดับความเผ็ด:** ${spiceLevel.name} 🌶️\n`;
      }
      if (sides.length > 0) {
        summaryText += `• **เมนูเพิ่มเติม:** ${sides.map((s) => `${s.side.name} (+${s.side.price}.-)`).join(', ')}\n`;
      }
      summaryText += `• **ยอดรวมทั้งสิ้น:** ${totalPrice.toLocaleString()} บาท\n\n`;
      summaryText += `✨ *ระบบได้เพิ่มรายการนี้เข้าตะกร้าสินค้าอัตโนมัติแล้วครับ คุณสามารถกด "เปิดดูตะกร้า" เพื่อไปหน้าชำระเงิน หรือกดสั่งเมนูอื่นเพิ่มได้ทันทีครับ!*`;

      addBotMessage(
        summaryText,
        [
          { id: 'end-cart', label: '🛒 เปิดดูตะกร้า / ไปหน้าชำระเงิน', value: 'ดูตะกร้า', action: 'openCart' },
          ...(item.isBucket
            ? [{ id: 'end-custom', label: '⚙️ ปรับแต่งเพิ่มเติม', value: `ปรับแต่ง ${item.name}`, action: 'customizeItem' }]
            : []),
          { id: 'end-more', label: '➕ สั่งเมนูอื่นเพิ่ม', value: 'สั่งอาหาร', action: 'startOrder' },
          { id: 'end-book', label: '🪑 จองโต๊ะที่ร้าน', value: 'จองโต๊ะ', action: 'startBooking' },
          { id: 'end-main', label: '🔙 กลับเมนูหลัก', value: 'กลับเมนูหลัก', action: 'mainMenu' },
        ],
        'order_success',
        newCartItem
      );
    }
  };

  const handleOrderReceiveMethodStep = (methodText: string) => {
    const isDelivery = methodText.includes('ส่ง') || methodText.includes('บ้าน') || methodText.includes('delivery');

    if (isDelivery) {
      setFlowState((prev) => ({
        ...prev,
        step: 'delivery_name',
        pendingOrder: { ...prev.pendingOrder, diningType: 'delivery', deliveryFee: 30 },
      }));

      addBotMessage(
        `🛵 **บริการส่งถึงบ้าน (ค่าส่ง 30 บาท)**\n\nขอทราบ **ชื่อผู้รับ** ครับ (พิมพ์ชื่อส่งมาได้เลยครับ):`
      );
    } else {
      setFlowState((prev) => ({
        ...prev,
        step: 'order_confirm',
        pendingOrder: { ...prev.pendingOrder, diningType: 'takeaway', deliveryFee: 0 },
      }));

      showFinalOrderSummary({ diningType: 'takeaway', deliveryFee: 0 });
    }
  };

  const handleDeliveryNameStep = (nameText: string) => {
    setFlowState((prev) => ({
      ...prev,
      step: 'delivery_phone',
      pendingOrder: { ...prev.pendingOrder, customerName: nameText.trim() },
    }));

    addBotMessage(
      `คุณ **${nameText.trim()}** ครับ 🙏\n\nขอทราบ **เบอร์โทรศัพท์** สำหรับติดต่อส่งอาหารครับ:`
    );
  };

  const handleDeliveryPhoneStep = (phoneText: string) => {
    setFlowState((prev) => ({
      ...prev,
      step: 'delivery_address',
      pendingOrder: { ...prev.pendingOrder, phone: phoneText.trim() },
    }));

    addBotMessage(
      `เบอร์โทร **${phoneText.trim()}** ครับ 👍\n\nขอทราบ **ที่อยู่จัดส่ง** ครับ (เช่น บ้านเลขที่ ถนน ตำบล อำเภอ):`
    );
  };

  const handleDeliveryAddressStep = (addressText: string) => {
    setFlowState((prev) => ({
      ...prev,
      step: 'delivery_note',
      pendingOrder: { ...prev.pendingOrder, address: addressText.trim() },
    }));

    addBotMessage(
      `ที่อยู่: **${addressText.trim()}** ครับ 📍\n\nมี **รายละเอียดเพิ่มเติม** ไหมครับ? (เช่น จุดสังเกต หรือพิมพ์ "ไม่มี" ได้ครับ):`,
      [
        { id: 'dnote-none', label: 'ไม่มีรายละเอียดเพิ่มเติม', value: 'ไม่มี' },
      ]
    );
  };

  const handleDeliveryNoteStep = (noteText: string) => {
    const cleanNote = noteText.includes('ไม่มี') ? '' : noteText.trim();

    setFlowState((prev) => ({
      ...prev,
      step: 'order_confirm',
      pendingOrder: { ...prev.pendingOrder, deliveryNote: cleanNote },
    }));

    showFinalOrderSummary({ deliveryNote: cleanNote });
  };

  const showFinalOrderSummary = (extraData?: any) => {
    const currentPending = { ...flowState.pendingOrder, ...extraData };
    const item = currentPending.menuItem || ALL_MENU_ITEMS[1];
    const qty = currentPending.quantity || 1;
    const sauce = currentPending.sauce;
    const spice = currentPending.spiceLevel;
    const sides = currentPending.sideDishes || [];
    const isDelivery = currentPending.diningType === 'delivery';
    const deliveryFee = isDelivery ? 30 : 0;

    const sideTotal = sides.reduce((acc: number, s: any) => acc + s.side.price * s.quantity, 0);
    const foodTotal = (item.price + sideTotal) * qty;
    const grandTotal = foodTotal + deliveryFee;

    const completedOrderData = {
      ...currentPending,
      menuItem: item,
      quantity: qty,
      sauce,
      spiceLevel: spice,
      sideDishes: sides,
      totalPrice: grandTotal,
      foodTotal,
      deliveryFee,
    };

    setFlowState((prev) => ({
      ...prev,
      step: 'order_confirm',
      pendingOrder: completedOrderData,
    }));

    let summaryText = `📝 **สรุปออเดอร์:**\n\n`;
    summaryText += `• **รายการอาหาร:** ${item.name} (${item.price}.-) x ${qty} ${item.isBucket ? 'ถัง' : 'ที่'}\n`;
    if (sauce) summaryText += `• **ซอส:** ${sauce.name}\n`;
    if (spice) summaryText += `• **ระดับความเผ็ด:** ${spice.name}\n`;
    if (sides.length > 0) {
      summaryText += `• **เครื่องเคียง/เมนูเพิ่ม:** ${sides.map((s: any) => `${s.side.name} (+${s.side.price}.-)`).join(', ')}\n`;
    }
    summaryText += `• **วิธีรับอาหาร:** ${isDelivery ? '🛵 ส่งถึงบ้าน' : '🏪 รับที่ร้าน'}\n`;

    if (isDelivery) {
      if (completedOrderData.customerName) summaryText += `• **ผู้รับ:** ${completedOrderData.customerName}\n`;
      if (completedOrderData.phone) summaryText += `• **เบอร์โทร:** ${completedOrderData.phone}\n`;
      if (completedOrderData.address) summaryText += `• **ที่อยู่:** ${completedOrderData.address}\n`;
      if (completedOrderData.deliveryNote) summaryText += `• **หมายเหตุ:** ${completedOrderData.deliveryNote}\n`;
    }

    summaryText += `\n💰 **ค่าอาหาร:** ${foodTotal.toLocaleString()} บาท\n`;
    if (isDelivery) {
      summaryText += `🛵 **ค่าจัดส่ง:** ${deliveryFee} บาท\n`;
    }
    summaryText += `💳 **ยอดรวม:** ${grandTotal.toLocaleString()} บาท\n\n`;
    summaryText += `กรุณากดยืนยันออเดอร์ครับ 👇`;

    addBotMessage(
      summaryText,
      [
        { id: 'conf-yes', label: '✅ ยืนยันออเดอร์', value: 'ยืนยันออเดอร์' },
        { id: 'conf-cart', label: '🛒 เพิ่มลงตะกร้า', value: 'เพิ่มลงตะกร้า' },
        { id: 'conf-cancel', label: '🔄 เริ่มสั่งใหม่', value: 'สั่งอาหาร', action: 'startOrder' },
      ],
      'order_summary',
      completedOrderData
    );
  };

  const handleConfirmFinalOrder = () => {
    const pending = flowState.pendingOrder;
    if (!pending || !pending.menuItem) {
      addBotMessage('เกิดข้อผิดพลาด กรุณาลองเริ่มสั่งใหม่อีกครั้งครับ', INITIAL_QUICK_REPLIES);
      setFlowState({ step: 'idle' });
      return;
    }

    const item = pending.menuItem;
    const qty = pending.quantity || 1;
    const isDelivery = pending.diningType === 'delivery';
    const deliveryFee = isDelivery ? 30 : 0;
    const sideTotal = (pending.sideDishes || []).reduce((acc: number, s: any) => acc + s.side.price * s.quantity, 0);
    const itemTotal = (item.price + sideTotal) * qty;

    const newCartItem: CartItem = {
      cartItemId: `chat-ord-${Date.now()}`,
      menuItem: item,
      quantity: qty,
      sauce: pending.sauce,
      spiceLevel: pending.spiceLevel,
      sideDishes: pending.sideDishes || [],
      note: isDelivery
        ? `[Delivery 30.-] ผู้รับ: ${pending.customerName || '-'}, เบอร์: ${pending.phone || '-'}, ที่อยู่: ${pending.address || '-'}${pending.deliveryNote ? ` (${pending.deliveryNote})` : ''}`
        : '[รับที่ร้าน]',
      totalPrice: itemTotal,
    };

    onAddToCart(newCartItem);
    setFlowState({ step: 'idle', pendingOrder: {} });

    addBotMessage(
      `🎉 **สั่งอาหารเรียบร้อยแล้วครับ!**\n\nรายการ **${item.name}** จำนวน **${qty}** ได้ถูกบันทึกเข้าตะกร้าสินค้าของร้าน Red Sea เรียบร้อยแล้วครับ 🦞\n\nคุณสามารถกดดูตะกร้าเพื่อดำเนินการชำระเงิน หรือสั่งอาหารเพิ่มเติมได้เลยครับ ✨`,
      [
        { id: 'end-view-cart', label: '🛒 ดูตะกร้าสินค้า', value: 'ดูตะกร้า' },
        { id: 'end-order-more', label: '🍤 สั่งเมนูอื่นเพิ่ม', value: 'สั่งอาหาร', action: 'startOrder' },
        { id: 'end-book', label: '🪑 จองโต๊ะ', value: 'จองโต๊ะ', action: 'startBooking' },
        { id: 'end-contact', label: '💬 ติดต่อร้าน', value: 'ติดต่อร้าน', action: 'showContact' },
      ],
      'order_success',
      newCartItem
    );
  };

  // -------------------------------------------------------------
  // 9. NATURAL LANGUAGE UNDERSTANDING & INTENT ROUTING
  // -------------------------------------------------------------
  const processUserInput = (rawText: string) => {
    const text = rawText.trim().toLowerCase();

    // 1. Wizard State Machine Handlers
    if (flowState.step === 'booking_date') {
      handleBookingDateStep(rawText);
      return;
    }
    if (flowState.step === 'booking_time') {
      handleBookingTimeStep(rawText);
      return;
    }
    if (flowState.step === 'booking_guests') {
      handleBookingGuestsStep(rawText);
      return;
    }
    if (flowState.step === 'booking_name') {
      handleBookingNameStep(rawText);
      return;
    }
    if (flowState.step === 'booking_phone') {
      handleBookingPhoneStep(rawText);
      return;
    }
    if (flowState.step === 'booking_confirm') {
      if (text.includes('ยืนยัน') || text.includes('ตกลง') || text.includes('yes') || text.includes('จอง')) {
        handleConfirmFinalBooking();
        return;
      }
      if (text.includes('แก้ไข') || text.includes('ใหม่') || text.includes('cancel')) {
        startBookingFlow();
        return;
      }
    }

    if (flowState.step === 'order_select_item') {
      const match = ALL_MENU_ITEMS.find(
        (m) =>
          text.includes(m.name.toLowerCase()) ||
          text.includes(m.nameEn.toLowerCase()) ||
          text.includes(m.id.toLowerCase())
      );
      if (match) {
        handleOrderSelectItemStep(match);
        return;
      }
    }
    if (flowState.step === 'order_quantity') {
      const parsedNum = parseInt(text.replace(/[^0-9]/g, ''), 10);
      if (!isNaN(parsedNum) && parsedNum > 0) {
        handleOrderQuantityStep(parsedNum);
        return;
      }
      if (text.includes('1') || text.includes('หนึ่ง')) {
        handleOrderQuantityStep(1);
        return;
      }
      if (text.includes('2') || text.includes('สอง')) {
        handleOrderQuantityStep(2);
        return;
      }
      if (text.includes('3') || text.includes('สาม')) {
        handleOrderQuantityStep(3);
        return;
      }
      handleOrderQuantityStep(1);
      return;
    }
    if (flowState.step === 'order_sauce') {
      if (text.includes('original') || text.includes('ดั้งเดิม') || text.includes('เรดซี') || text.includes('ต้นตำรับ')) {
        handleOrderSauceStep(SAUCE_OPTIONS[0]);
        return;
      }
      if (text.includes('กระเทียม') || text.includes('garlic') || text.includes('เนย')) {
        handleOrderSauceStep(SAUCE_OPTIONS[1]);
        return;
      }
      if (text.includes('เผ็ด') || text.includes('spicy') || text.includes('เคจุน')) {
        handleOrderSauceStep(SAUCE_OPTIONS[2]);
        return;
      }
      if (text.includes('หม่าล่า') || text.includes('mala') || text.includes('ชา')) {
        handleOrderSauceStep(SAUCE_OPTIONS[3]);
        return;
      }
      handleOrderSauceStep(SAUCE_OPTIONS[0]);
      return;
    }
    if (flowState.step === 'order_spice') {
      if (text.includes('ไม่เผ็ด') || text.includes('0')) {
        handleOrderSpiceStep(SPICE_LEVELS[0]);
        return;
      }
      if (text.includes('น้อย') || text.includes('mild') || text.includes('1')) {
        handleOrderSpiceStep(SPICE_LEVELS[1]);
        return;
      }
      if (text.includes('กลาง') || text.includes('medium') || text.includes('2')) {
        handleOrderSpiceStep(SPICE_LEVELS[2]);
        return;
      }
      if (text.includes('มาก') || text.includes('hot') || text.includes('จัดจ้าน') || text.includes('3')) {
        handleOrderSpiceStep(SPICE_LEVELS[3]);
        return;
      }
      handleOrderSpiceStep(SPICE_LEVELS[2]);
      return;
    }
    if (flowState.step === 'order_sides') {
      if (text.includes('ไม่') || text.includes('no') || text.includes('พอแล้ว') || text.includes('ข้าม')) {
        handleOrderSidesStep(null);
        return;
      }
      if (text.includes('ข้าวโพด')) {
        handleOrderSidesStep(SIDE_DISHES[0]);
        return;
      }
      if (text.includes('ไส้กรอก')) {
        handleOrderSidesStep(SIDE_DISHES[1]);
        return;
      }
      if (text.includes('บะหมี่')) {
        handleOrderSidesStep(SIDE_DISHES[2]);
        return;
      }
      if (text.includes('เฟรนช์ฟราย') || text.includes('fries')) {
        const item = ALL_MENU_ITEMS.find((m) => m.id === 'snack-french-fries');
        handleOrderSidesStep(item ? { id: item.id, name: item.name, price: item.price, description: item.description, image: item.image } : null);
        return;
      }
      if (text.includes('ชีสบอล')) {
        const item = ALL_MENU_ITEMS.find((m) => m.id === 'snack-cheese-balls');
        handleOrderSidesStep(item ? { id: item.id, name: item.name, price: item.price, description: item.description, image: item.image } : null);
        return;
      }
      if (text.includes('กุ้งเผา') || text.includes('กุ้ง')) {
        const item = ALL_MENU_ITEMS.find((m) => m.id === 'single-grilled-shrimp');
        handleOrderSidesStep(item ? { id: item.id, name: item.name, price: item.price, description: item.description, image: item.image } : null);
        return;
      }
      if (text.includes('ลูกชิ้น')) {
        const item = ALL_MENU_ITEMS.find((m) => m.id === 'single-meatball-set');
        handleOrderSidesStep(item ? { id: item.id, name: item.name, price: item.price, description: item.description, image: item.image } : null);
        return;
      }
      if (text.includes('ชาเย็น') || text.includes('ชานม')) {
        const item = ALL_MENU_ITEMS.find((m) => m.id === 'drink-thai-tea');
        handleOrderSidesStep(item ? { id: item.id, name: item.name, price: item.price, description: item.description, image: item.image } : null);
        return;
      }
      if (text.includes('น้ำเปล่า') || text.includes('น้ำดื่ม')) {
        const item = ALL_MENU_ITEMS.find((m) => m.id === 'water-pure');
        handleOrderSidesStep(item ? { id: item.id, name: item.name, price: item.price, description: item.description, image: item.image } : null);
        return;
      }
      handleOrderSidesStep(null);
      return;
    }
    if (flowState.step === 'order_receive_method') {
      handleOrderReceiveMethodStep(rawText);
      return;
    }
    if (flowState.step === 'delivery_name') {
      handleDeliveryNameStep(rawText);
      return;
    }
    if (flowState.step === 'delivery_phone') {
      handleDeliveryPhoneStep(rawText);
      return;
    }
    if (flowState.step === 'delivery_address') {
      handleDeliveryAddressStep(rawText);
      return;
    }
    if (flowState.step === 'delivery_note') {
      handleDeliveryNoteStep(rawText);
      return;
    }
    if (flowState.step === 'order_confirm') {
      if (
        text.includes('ยืนยัน') ||
        text.includes('สั่งเลย') ||
        text.includes('ตกลง') ||
        text.includes('yes') ||
        text.includes('เพิ่มลงตะกร้า') ||
        text.includes('ใส่ตะกร้า')
      ) {
        handleConfirmFinalOrder();
        return;
      }
      if (text.includes('ยกเลิก') || text.includes('ไม่เอา') || text.includes('เปลี่ยน')) {
        setFlowState({ step: 'idle' });
        addBotMessage('ยกเลิกรายการเรียบร้อยแล้วครับ ต้องการให้ผมช่วยอะไรเพิ่มเติมไหมครับ?', INITIAL_QUICK_REPLIES);
        return;
      }
    }

    // 2. Direct Matching for Test Questions & Common Inquiries

    // 2.0 View Cart / Checkout / Direct Cart Linking Intent
    if (
      text.includes('ดูตะกร้า') ||
      text.includes('เปิดตะกร้า') ||
      text.includes('หน้าสั่งซื้อ') ||
      text.includes('ไปหน้าสั่งซื้อ') ||
      text.includes('หน้าชำระเงิน') ||
      text.includes('ไปหน้าชำระเงิน') ||
      text.includes('ดูคำสั่งซื้อ') ||
      text.includes('เช็คตะกร้า') ||
      text.includes('เช็คเอาท์') ||
      text.includes('checkout') ||
      text === 'ตะกร้า' ||
      text === 'cart' ||
      text.includes('ชำระเงินตอนนี้')
    ) {
      if (onOpenCart) {
        onOpenCart();
        addBotMessage(
          `🛒 **เปิดหน้าตะกร้าสินค้าและคำสั่งซื้อให้แล้วครับ!**\nคุณสามารถตรวจสอบรายการอาหาร เพิ่ม/ลดจำนวน หรือกดยืนยันการสั่งซื้อและชำระเงินได้ทันทีครับ ✨`,
          [
            { id: 'c-more', label: '🍤 สั่งเมนูอื่นเพิ่ม', value: 'ดูเมนู', action: 'showMenu' },
            { id: 'c-book', label: '🪑 จองโต๊ะ', value: 'จองโต๊ะ', action: 'startBooking' },
          ]
        );
      } else {
        addBotMessage('คุณสามารถเปิดดูตะกร้าสินค้าได้ที่ไอคอนตะกร้ามุมขวาบนของหน้าเว็บครับ 🛒');
      }
      return;
    }

    // 2.0.1 Customization Window Trigger
    if (text.includes('ปรับแต่ง') || text.includes('แก้ไขซอส') || text.includes('เลือกซอสเอง')) {
      const matchItem =
        ALL_MENU_ITEMS.find((m) => text.includes(m.name.toLowerCase()) || text.includes(m.id)) || ALL_MENU_ITEMS[0];
      if (onOpenCustomization) {
        onOpenCustomization(matchItem);
        addBotMessage(`⚙️ เปิดหน้าต่างปรับแต่งซอสและความเผ็ดสำหรับ **${matchItem.name}** ให้แล้วครับ!`);
        return;
      }
    }

    // 2.1 Table Booking Queries ("จองโต๊ะ", "ขอจองโต๊ะ", "อยากจองโต๊ะ", "มีโต๊ะว่างไหม?", "จองโต๊ะ 4 คน")
    if (text.includes('จองโต๊ะ') || text.includes('จองที่นั่ง') || text.includes('สำรองโต๊ะ') || text.includes('มีโต๊ะว่าง')) {
      if (text.includes('4 คน') || text.includes('สี่คน')) {
        startBookingFlow('4 คน');
      } else if (text.includes('2 คน') || text.includes('สองคน')) {
        startBookingFlow('2 คน');
      } else if (text.includes('6 คน') || text.includes('หกคน')) {
        startBookingFlow('6 คน');
      } else {
        startBookingFlow();
      }
      return;
    }

    // 2.2 Delivery Questions ("มีส่งอาหารไหม?", "ขอส่งอาหารถึงบ้าน", "ส่งถึงบ้าน", "ค่าส่งเท่าไหร่?", "ส่งถึงที่ไหนบ้าง?")
    if (text.includes('ค่าส่ง')) {
      addBotMessage(
        `ค่าส่งสำหรับระบบต้นแบบอยู่ที่ 30 บาทครับ`,
        [
          { id: 'qr-deliv', label: '🛵 สั่งส่งถึงบ้าน', value: 'ส่งถึงบ้าน', action: 'deliveryOrder' },
          { id: 'qr-menu', label: '🍤 ดูเมนู', value: 'ดูเมนู', action: 'showMenu' },
        ]
      );
      return;
    }
    if (text.includes('ส่งถึงที่ไหน') || text.includes('ส่งที่ไหน') || text.includes('ส่งถึงไหน')) {
      addBotMessage(
        `สำหรับเว็บไซต์ต้นแบบ ระบบสามารถรับที่อยู่จัดส่งจากลูกค้าได้ครับ 🛵`,
        [
          { id: 'qr-deliv', label: '🛵 สั่งส่งถึงบ้าน', value: 'ส่งถึงบ้าน', action: 'deliveryOrder' },
        ]
      );
      return;
    }
    if (text.includes('ส่งอาหารไหม') || text.includes('มีส่งไหม') || text.includes('มี delivery ไหม')) {
      showDeliveryFAQResponse();
      return;
    }
    if (text.includes('ส่งอาหารถึงบ้าน') || text.includes('ส่งถึงบ้าน') || text.includes('เดลิเวอรี') || text.includes('delivery')) {
      startDeliveryOrderFlow();
      return;
    }

    // 2.3 Opening Hours & Time ("ร้านเปิดกี่โมง?", "ร้านปิดกี่โมง?", "เปิดวันไหน?", "วันนี้เปิดไหม?", "สั่งอาหารได้ถึงกี่โมง?")
    if (
      text.includes('เปิดกี่โมง') ||
      text.includes('ปิดกี่โมง') ||
      text.includes('เปิดวันไหน') ||
      text.includes('วันนี้เปิดไหม') ||
      text.includes('สั่งอาหารได้ถึงกี่โมง') ||
      text.includes('เวลาเปิด') ||
      text.includes('เวลาปิด') ||
      text.includes('เปิด-ปิด')
    ) {
      showHoursResponse();
      return;
    }

    // 2.4 Restaurant Location & Info ("ร้านอยู่ที่ไหน?", "ร้านตั้งอยู่ที่ไหน?", "ที่ตั้งร้าน")
    if (
      text.includes('ร้านอยู่ที่ไหน') ||
      text.includes('อยู่ที่ไหน') ||
      text.includes('ที่ตั้งร้าน') ||
      text.includes('ร้านตั้งอยู่') ||
      text.includes('แผนที่') ||
      text.includes('พิกัด')
    ) {
      showLocationResponse();
      return;
    }

    if (text.includes('ข้อมูลร้าน') || text.includes('เกี่ยวกับร้าน')) {
      showRestaurantInfoResponse();
      return;
    }

    // 2.5 Payment Questions ("สามารถชำระเงินด้วยอะไร?", "จ่ายเงินยังไง?")
    if (text.includes('ชำระเงิน') || text.includes('จ่ายเงิน') || text.includes('โอนเงิน') || text.includes('payment')) {
      showPaymentFAQResponse();
      return;
    }

    // 2.6 Allergies ("มีอาหารที่แพ้ไหม?", "แพ้อาหาร", "แพ้กุ้ง")
    if (
      text.includes('แพ้') ||
      text.includes('ภูมิแพ้') ||
      text.includes('allergy') ||
      text.includes('สารก่อภูมิแพ้')
    ) {
      showAllergyFAQResponse();
      return;
    }

    // 2.7 Sauces & Spiciness ("ไม่กินเผ็ดควรเลือกซอสอะไร?", "มีอะไรไม่เผ็ดบ้าง?", "ซอส")
    if (
      text.includes('ไม่กินเผ็ด') ||
      text.includes('ไม่ทานเผ็ด') ||
      text.includes('ไม่เผ็ด') ||
      text.includes('อะไรไม่เผ็ด')
    ) {
      addBotMessage(
        `ถ้าไม่ทานเผ็ด แนะนำ Red Sea Original หรือซอสกระเทียมครับ 😊 และสามารถเลือกระดับความเผ็ดเป็น 'ไม่เผ็ด' ได้ครับ`,
        [
          { id: 's-order', label: '🛒 สั่งอาหารพร้อมเลือกซอส', value: 'สั่งอาหาร', action: 'startOrder' },
          { id: 's-menu', label: '🍤 ดูเมนูทั้งหมด', value: 'ดูเมนู', action: 'showMenu' },
        ]
      );
      return;
    }
    if (text.includes('ซอส') || text.includes('น้ำจิ้ม') || text.includes('ระดับความเผ็ด') || text.includes('หม่าล่า')) {
      showSauceResponse();
      return;
    }

    // 2.8 Recommendations for 1-4 People & Bucket Sizes
    // "แนะนำเมนูถังที่เหมาะสำหรับ 1-4 คน", "แนะนำเมนูถัง", "เมนูถัง 1-4 คน", "1-4 คน", "ขนาดถัง"
    if (
      text.includes('1-4') ||
      text.includes('1 - 4') ||
      text.includes('1ถึง4') ||
      text.includes('1 ถึง 4') ||
      (text.includes('ถัง') && (text.includes('กี่คน') || text.includes('คน') || text.includes('ขนาด') || text.includes('ไซส์'))) ||
      text.includes('แนะนำเมนูถัง') ||
      text.includes('แนะนำทะเลถัง') ||
      text.includes('เมนูถังแนะนำ')
    ) {
      showBucketRecommendationFor1to4People();
      return;
    }

    // Specific Recommendations by Number of People ("1 คน", "2 คน", "3 คน", "4 คน")
    if (
      text.includes('1 คน') ||
      text.includes('หนึ่งคน') ||
      text.includes('คนเดียว') ||
      text.includes('ทานคนเดียว') ||
      text.includes('กินคนเดียว') ||
      text.includes('1 ท่าน') ||
      text.includes('1ท่าน') ||
      text.includes('1 person')
    ) {
      handleRecommendationByPeople(1);
      return;
    }

    if (
      text.includes('2 คน') ||
      text.includes('สองคน') ||
      text.includes('คู่รัก') ||
      text.includes('2 ท่าน') ||
      text.includes('2ท่าน') ||
      text.includes('2 person')
    ) {
      handleRecommendationByPeople(2);
      return;
    }

    if (
      text.includes('3 คน') ||
      text.includes('สามคน') ||
      text.includes('3 ท่าน') ||
      text.includes('3ท่าน') ||
      text.includes('3 person')
    ) {
      handleRecommendationByPeople(3);
      return;
    }

    if (
      text.includes('4 คน') ||
      text.includes('สี่คน') ||
      text.includes('ครอบครัว') ||
      text.includes('4 ท่าน') ||
      text.includes('4ท่าน') ||
      text.includes('4 person')
    ) {
      handleRecommendationByPeople(4);
      return;
    }

    // 2.9 Recommendations by Budget ("มีงบ 200 บาท", "มีงบ 300 บาท", "มีงบ 500 บาท", "งบ 500")
    if (text.includes('200')) {
      handleRecommendationByBudget(200);
      return;
    }
    if (text.includes('300')) {
      handleRecommendationByBudget(300);
      return;
    }
    if (text.includes('500') || text.includes('ห้าร้อย')) {
      handleRecommendationByBudget(500);
      return;
    }

    // 2.10 General Recommendation & Hunger ("มีอะไรแนะนำบ้าง?", "แนะนำเมนูหน่อย", "เมนูไหนแนะนำ?", "เมนูไหนขายดี?", "หิวครับ")
    if (text.includes('หิว')) {
      addBotMessage(
        `ยินดีต้อนรับครับ! 🦐 วันนี้มาทานกี่คนครับ แนะนำทะเลถังตามจำนวนคนได้เลยครับ:`,
        [
          { id: 'h-1to4', label: '🦐 แนะนำ 1-4 คนทั้งหมด', value: 'แนะนำเมนูถังสำหรับ 1-4 คน' },
          { id: 'h-1p', label: '👤 1 คน (199.-)', value: 'แนะนำสำหรับ 1 คน' },
          { id: 'h-2p', label: '👥 2 คน (299.-)', value: 'แนะนำสำหรับ 2 คน' },
          { id: 'h-3p', label: '🦐 3 คน (399.-)', value: 'แนะนำสำหรับ 3 คน' },
          { id: 'h-4p', label: '👨‍👩‍👧‍👦 4 คน (499.-)', value: 'แนะนำสำหรับ 4 คน' },
          { id: 'h-500', label: '💰 มีงบ 500 บาท', value: 'มีงบ 500 บาท' },
        ]
      );
      return;
    }
    if (text.includes('แนะนำ') || text.includes('ขายดี') || text.includes('ยอดนิยม') || text.includes('กินอะไรดี')) {
      addBotMessage(
        `🦐 **เมนูแนะนำยอดนิยมประจำร้าน Red Sea:**\n\n` +
          `• 👤 **1 คน:** **Red Sea Original (199.-)** — อิ่มเดี่ยวสุดคุ้ม\n` +
          `• 👥 **2 คน:** **Seafood Mix (299.-)** ⭐ *(ยอดนิยมอันดับ 1)* หรือ **RED SEA SET (349.-)**\n` +
          `• 🦐 **3 คน:** **Jumbo Seafood (399.-)** — ไซส์ใหญ่จัดเต็ม\n` +
          `• 👨‍👩‍👧‍👦 **4 คน:** **Red Sea Special (499.-)** 👑 หรือ **FAMILY SET (499.-)**\n\n` +
          `คุณลูกค้าต้องการให้แนะนำสำหรับกี่คนดีครับ? 😊`,
        [
          { id: 'rec-all-btn', label: '🦐 แนะนำ 1-4 คนทั้งหมด', value: 'แนะนำเมนูถังสำหรับ 1-4 คน' },
          { id: 'rec-ord-mix', label: '⭐ สั่ง Seafood Mix (299.-)', value: 'เอา Seafood Mix' },
          { id: 'rec-p1', label: '👤 สำหรับ 1 คน', value: 'แนะนำสำหรับ 1 คน' },
          { id: 'rec-p2', label: '👥 สำหรับ 2 คน', value: 'แนะนำสำหรับ 2 คน' },
          { id: 'rec-p3', label: '🦐 สำหรับ 3 คน', value: 'แนะนำสำหรับ 3 คน' },
          { id: 'rec-p4', label: '👨‍👩‍👧‍👦 สำหรับ 4 คน', value: 'แนะนำสำหรับ 4 คน' },
          { id: 'rec-promo', label: '🎁 ดูโปรโมชั่น', value: 'มีโปรโมชั่นไหม', action: 'showPromotions' },
        ]
      );
      return;
    }

    // 2.11 Promotions ("มีโปรโมชั่นไหม?", "มีโปรโมชั่นอะไร?", "promotion", "ส่วนลด")
    if (text.includes('โปรโมชั่น') || text.includes('promotion') || text.includes('ส่วนลด') || text.includes('เซ็ตสุดคุ้ม')) {
      showPromotionsResponse();
      return;
    }

    // 2.12 Category Queries
    // "มีทะเลถังอะไรบ้าง?", "ทะเลถังแต่ละชุดมีอะไรบ้าง?"
    if (text.includes('ทะเลถังแต่ละชุด') || text.includes('มีทะเลถังอะไร') || text.includes('ชุดทะเลถัง') || text.includes('หมวดทะเลถัง')) {
      showBucketMenuDetails();
      return;
    }
    // "มีอาหารทะเลแยกขายไหม?", "อาหารทะเล", "เมนูทะเล"
    if (text.includes('อาหารทะเลแยกขาย') || text.includes('อาหารทะเล') || text.includes('เมนูทะเล')) {
      showItemsInCategory('seafood');
      return;
    }
    // "มีของกินเล่นอะไรบ้าง?", "ของกินเล่น"
    if (text.includes('ของกินเล่น') || text.includes('ของทานเล่น') || text.includes('ของทอด')) {
      showItemsInCategory('snacks');
      return;
    }
    // "มีลูกชิ้นอะไรบ้าง?", "ลูกชิ้น"
    if (text.includes('ลูกชิ้น')) {
      showItemsInCategory('meatballs');
      return;
    }
    // "มีเครื่องดื่มอะไรบ้าง?", "เครื่องดื่ม"
    if (text.includes('เครื่องดื่ม')) {
      showItemsInCategory('drinks');
      return;
    }
    // "มีน้ำดื่มไหม?", "น้ำดื่ม"
    if (text.includes('น้ำดื่ม')) {
      showItemsInCategory('water');
      return;
    }
    // "ร้านมีเมนูอะไรบ้าง?", "ขอเมนู", "ดูเมนู"
    if (text.includes('เมนูอะไรบ้าง') || text.includes('มีเมนูอะไร') || text.includes('ขอเมนู') || text.includes('ดูเมนู') || text.includes('รายการอาหาร')) {
      showCategoryMenuResponse();
      return;
    }

    // 2.13 Specific Item Price Checks
    // "น้ำเปล่าราคาเท่าไหร่?", "น้ำเปล่ากี่บาท"
    if (text.includes('น้ำเปล่า') && (text.includes('ราคา') || text.includes('กี่บาท') || text.includes('เท่าไหร่'))) {
      addBotMessage(
        `น้ำเปล่า (ขวด 550 ml) ราคา 15 บาทครับ 💧`,
        [
          { id: 'p-w-ord', label: '🛒 สั่งน้ำเปล่า', value: 'สั่ง น้ำเปล่า' },
          { id: 'p-w-menu', label: '🥤 ดูเครื่องดื่มอื่น', value: 'มีเครื่องดื่มอะไรบ้าง' },
        ]
      );
      return;
    }
    if (text.includes('น้ำแร่') && (text.includes('ราคา') || text.includes('กี่บาท') || text.includes('เท่าไหร่'))) {
      addBotMessage(`น้ำแร่ธรรมชาติ (ขวด 500 ml) ราคา 20 บาทครับ 💧`);
      return;
    }
    if (text.includes('กุ้งเผา') && (text.includes('ราคา') || text.includes('กี่บาท') || text.includes('เท่าไหร่'))) {
      addBotMessage(`กุ้งเผา (จานละ 4-6 ตัว) ราคา 159 บาทครับ 🦐`);
      return;
    }
    if (text.includes('เฟรนช์ฟราย') && (text.includes('ราคา') || text.includes('กี่บาท') || text.includes('เท่าไหร่'))) {
      addBotMessage(`เฟรนช์ฟรายส์กรอบ ราคา 69 บาทครับ 🍟`);
      return;
    }
    if (text.includes('ชีสบอล') && (text.includes('ราคา') || text.includes('กี่บาท') || text.includes('เท่าไหร่'))) {
      addBotMessage(`ชีสบอลยืด (5 ลูก) ราคา 79 บาทครับ 🧀`);
      return;
    }
    if (text.includes('seafood mix') && (text.includes('ราคา') || text.includes('กี่บาท') || text.includes('เท่าไหร่'))) {
      addBotMessage(`Seafood Mix ราคา 299 บาทครับ 🦐 (เหมาะสำหรับ 1-2 ท่าน)`);
      return;
    }
    if (text.includes('original') && (text.includes('ราคา') || text.includes('กี่บาท') || text.includes('เท่าไหร่'))) {
      addBotMessage(`Red Sea Original ราคา 199 บาทครับ 🦐 (เหมาะสำหรับ 1 ท่าน)`);
      return;
    }
    if (text.includes('jumbo') && (text.includes('ราคา') || text.includes('กี่บาท') || text.includes('เท่าไหร่'))) {
      addBotMessage(`Jumbo Seafood ราคา 399 บาทครับ 🦐 (เหมาะสำหรับ 2-3 ท่าน)`);
      return;
    }
    if (text.includes('special') && (text.includes('ราคา') || text.includes('กี่บาท') || text.includes('เท่าไหร่'))) {
      addBotMessage(`Red Sea Special ราคา 499 บาทครับ 👑 (เหมาะสำหรับ 3-4 ท่าน)`);
      return;
    }

    // General price inquiry
    if (text.includes('ราคา') || text.includes('กี่บาท') || text.includes('price')) {
      showPriceResponse();
      return;
    }

    // 2.14 Automatic Menu Item Insertion to Order / Cart ("ต้องการเมนูถังRed sea original", "เอา Seafood Mix", "สั่ง Jumbo Seafood", "เพิ่มเฟรนช์ฟรายส์", etc.)
    const detectedQty = parseQuantityFromText(rawText);
    const detectedSauce = parseSauceFromText(rawText);
    const detectedSpice = parseSpiceFromText(rawText);

    // Promotion Sets
    if (text.includes('red sea set') || text.includes('เซ็ตเรดซี')) {
      handleAutoAddToCart(
        ALL_MENU_ITEMS[1],
        detectedQty,
        detectedSauce,
        detectedSpice,
        '[โปรโมชั่น RED SEA SET 349.- รวมเฟรนช์ฟรายส์ + น้ำเปล่าฟรี]'
      );
      return;
    }
    if (text.includes('family set') || text.includes('แฟมิลี่เซ็ต') || text.includes('แฟมิลี่') || text.includes('เซ็ตครอบครัว')) {
      handleAutoAddToCart(
        ALL_MENU_ITEMS[3],
        detectedQty,
        detectedSauce,
        detectedSpice,
        '[โปรโมชั่น FAMILY SET 499.- สำหรับ 3-4 คน]'
      );
      return;
    }

    // Bucket items (199 / 299 / 399 / 499)
    if (
      text.includes('red sea original') ||
      text.includes('redsea original') ||
      text.includes('red sea orig') ||
      text.includes('original') ||
      text.includes('ออริจินอล') ||
      text.includes('ถัง 199') ||
      text.includes('ถัง199') ||
      text.includes('199 บาท')
    ) {
      handleAutoAddToCart(ALL_MENU_ITEMS[0], detectedQty, detectedSauce, detectedSpice);
      return;
    }
    if (
      text.includes('seafood mix') ||
      text.includes('seafoodmix') ||
      text.includes('ซีฟู้ดมิกซ์') ||
      text.includes('ซีฟู้ด มิกซ์') ||
      text.includes('มิกซ์') ||
      text.includes('ถัง 299') ||
      text.includes('ถัง299') ||
      text.includes('299 บาท')
    ) {
      handleAutoAddToCart(ALL_MENU_ITEMS[1], detectedQty, detectedSauce, detectedSpice);
      return;
    }
    if (
      text.includes('jumbo seafood') ||
      text.includes('jumbo') ||
      text.includes('จัมโบ้') ||
      text.includes('ถัง 399') ||
      text.includes('ถัง399') ||
      text.includes('399 บาท')
    ) {
      handleAutoAddToCart(ALL_MENU_ITEMS[2], detectedQty, detectedSauce, detectedSpice);
      return;
    }
    if (
      text.includes('red sea special') ||
      text.includes('special') ||
      text.includes('สเปเชียล') ||
      text.includes('ถัง 499') ||
      text.includes('ถัง499') ||
      text.includes('499 บาท')
    ) {
      handleAutoAddToCart(ALL_MENU_ITEMS[3], detectedQty, detectedSauce, detectedSpice);
      return;
    }

    // Seafood Dishes
    if (text.includes('กุ้งเผา')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'sf-grilled-shrimp') || ALL_MENU_ITEMS[4], detectedQty);
      return;
    }
    if (text.includes('กุ้งทอดกระเทียม') || text.includes('กุ้งกระเทียม')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'sf-garlic-shrimp') || ALL_MENU_ITEMS[5], detectedQty);
      return;
    }
    if (text.includes('กุ้งชุบแป้งทอด') || text.includes('กุ้งทอด')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'sf-fried-shrimp') || ALL_MENU_ITEMS[6], detectedQty);
      return;
    }
    if (text.includes('ปลาหมึกย่าง') || text.includes('หมึกย่าง')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'sf-grilled-squid') || ALL_MENU_ITEMS[7], detectedQty);
      return;
    }
    if (text.includes('ปลาหมึกทอด') || text.includes('หมึกทอด')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'sf-fried-squid') || ALL_MENU_ITEMS[8], detectedQty);
      return;
    }
    if (text.includes('หมึกผัดกระเทียม') || text.includes('ปลาหมึกผัดกระเทียม')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'sf-garlic-squid') || ALL_MENU_ITEMS[9], detectedQty);
      return;
    }
    if (text.includes('หอยแมลงภู่อบ') || text.includes('หอยอบ')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'sf-steamed-mussels') || ALL_MENU_ITEMS[10], detectedQty);
      return;
    }
    if (text.includes('หอยทอด')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'sf-fried-mussels') || ALL_MENU_ITEMS[11], detectedQty);
      return;
    }

    // Snacks
    if (text.includes('เฟรนช์ฟราย') || text.includes('เฟรนฟราย') || text.includes('french fries')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'snack-french-fries') || ALL_MENU_ITEMS[12], detectedQty);
      return;
    }
    if (text.includes('นักเก็ต')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'snack-nuggets') || ALL_MENU_ITEMS[13], detectedQty);
      return;
    }
    if (text.includes('ชีสบอล')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'snack-cheese-balls') || ALL_MENU_ITEMS[14], detectedQty);
      return;
    }
    if (text.includes('หอมทอด') || text.includes('onion ring')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'snack-onion-rings') || ALL_MENU_ITEMS[15], detectedQty);
      return;
    }
    if (text.includes('ไก่ป๊อป')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'snack-pop-chicken') || ALL_MENU_ITEMS[16], detectedQty);
      return;
    }
    if (text.includes('ข้าวโพดอบชีส')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'snack-corn-cheese') || ALL_MENU_ITEMS[17], detectedQty);
      return;
    }

    // Meatballs
    if (text.includes('ลูกชิ้นปลา')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'ball-fish') || ALL_MENU_ITEMS[18], detectedQty);
      return;
    }
    if (text.includes('ลูกชิ้นกุ้ง')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'ball-shrimp') || ALL_MENU_ITEMS[19], detectedQty);
      return;
    }
    if (text.includes('ลูกชิ้นหมู')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'ball-pork') || ALL_MENU_ITEMS[20], detectedQty);
      return;
    }
    if (text.includes('ไส้กรอกแดง') || text.includes('ไส้กรอก')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'ball-red-sausage') || ALL_MENU_ITEMS[21], detectedQty);
      return;
    }
    if (text.includes('ปูอัด')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'ball-crab-stick') || ALL_MENU_ITEMS[22], detectedQty);
      return;
    }
    if (text.includes('รวมลูกชิ้น')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'ball-mix') || ALL_MENU_ITEMS[23], detectedQty);
      return;
    }

    // Rice Dishes
    if (text.includes('ข้าวผัด')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'rice-seafood-fried') || ALL_MENU_ITEMS[24], detectedQty);
      return;
    }
    if (text.includes('กะเพรา') || text.includes('กระเพรา')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'rice-basil-seafood') || ALL_MENU_ITEMS[25], detectedQty);
      return;
    }
    if (text.includes('ข้าวปลาหมึกกระเทียม')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'rice-garlic-squid') || ALL_MENU_ITEMS[26], detectedQty);
      return;
    }

    // Drinks & Water
    if (text.includes('ชามะนาว')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'drink-lemon-tea') || ALL_MENU_ITEMS[27], detectedQty);
      return;
    }
    if (text.includes('ชาเย็น') || text.includes('ชาไทย')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'drink-thai-tea') || ALL_MENU_ITEMS[28], detectedQty);
      return;
    }
    if (text.includes('น้ำแดง') || text.includes('น้ำแดงโซดา')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'drink-red-soda') || ALL_MENU_ITEMS[29], detectedQty);
      return;
    }
    if (text.includes('น้ำอัดลม') || text.includes('โค้ก') || text.includes('coke') || text.includes('เป๊ปซี่')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'drink-soft') || ALL_MENU_ITEMS[30], detectedQty);
      return;
    }
    if (text.includes('น้ำมะนาว')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'drink-lime-juice') || ALL_MENU_ITEMS[31], detectedQty);
      return;
    }
    if (text.includes('น้ำแร่')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'water-mineral') || ALL_MENU_ITEMS[33], detectedQty);
      return;
    }
    if (text.includes('น้ำเปล่า') || text.includes('น้ำดื่ม')) {
      handleAutoAddToCart(ALL_MENU_ITEMS.find((m) => m.id === 'water-pure') || ALL_MENU_ITEMS[32], detectedQty);
      return;
    }

    // General Ordering Trigger ("สั่งอาหาร", "อยากสั่งอาหาร", "สั่งกลับบ้าน", "สั่ง")
    if (text.includes('สั่งอาหาร') || text.includes('อยากสั่ง') || text.includes('สั่งกลับบ้าน') || text.includes('สั่ง') || text.includes('ต้องการ')) {
      startOrderFlow();
      return;
    }

    // 2.15 Contact & Phone Queries ("ติดต่อร้าน", "เบอร์โทร")
    if (text.includes('โทร') || text.includes('ติดต่อ') || text.includes('เบอร์') || text.includes('line') || text.includes('facebook')) {
      showContactResponse();
      return;
    }

    // 2.16 Greetings & Polite remarks
    if (text.includes('สวัสดี') || text.includes('ดีครับ') || text.includes('ดีค่ะ') || text.includes('hello') || text.includes('hi')) {
      addBotMessage(
        `สวัสดีครับ 👋 ยินดีต้อนรับสู่ Red Sea ทะเลถังครับ 🦐\nผม **Red** พร้อมช่วยแนะนำเมนู ดูราคา จองโต๊ะ และสั่งอาหารครับ\n\nวันนี้ให้ผมช่วยอะไรดีครับ?`,
        INITIAL_QUICK_REPLIES
      );
      return;
    }
    if (text.includes('ขอบคุณ') || text.includes('thank')) {
      addBotMessage(
        `ยินดีให้บริการด้วยความเต็มใจครับ! ขอให้อร่อยกับทะเลถัง Red Sea สด อร่อย จัดเต็มทุกถังนะครับ 🦐✨`,
        INITIAL_QUICK_REPLIES
      );
      return;
    }

    // 2.17 Fallback Scenario (Section 16)
    addBotMessage(
      `ขออภัยครับ 😅 ตอนนี้ผมยังไม่มีข้อมูลเกี่ยวกับเรื่องนี้\n\nผมสามารถช่วยเรื่อง:\n🍤 เมนูอาหาร\n💰 ราคา\n🛒 สั่งอาหาร\n🪑 จองโต๊ะ\n🛵 Delivery\n📍 ที่ตั้งร้าน\n🕐 เวลาเปิด-ปิด\n🎁 โปรโมชั่น\n\nได้ครับ`,
      INITIAL_QUICK_REPLIES
    );
  };

  const handleUserSendMessage = (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text) return;

    addUserMessage(text);
    setInputText('');
    processUserInput(text);
  };

  return (
    <>
      {/* Floating Chat Trigger Button */}
      {!isOpen && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5">
          {/* Notification bubble */}
          <div
            onClick={onOpen}
            className="hidden sm:flex items-center gap-2 bg-[#1B1B3A] text-white px-3 py-1.5 rounded-lg shadow-xl border border-slate-700 text-xs font-semibold cursor-pointer hover:bg-slate-900 transition-all"
          >
            <span className="text-sm">🦐</span>
            <span>สอบถาม, จองโต๊ะ & สั่งทะเลถัง</span>
          </div>

          <button
            id="floating-chatbot-toggle"
            onClick={onOpen}
            className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-xl shadow-red-600/30 active:scale-95 transition-all group cursor-pointer border border-red-500"
            aria-label="Open Red Chatbot"
          >
            <MessageSquare className="w-6 h-6 group-hover:scale-110 transition-transform" />
            <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-white"></span>
            </span>
          </button>
        </div>
      )}

      {/* Interactive Chat Window Modal */}
      {isOpen && (
        <div
          id="chatbot-window"
          className={`fixed z-50 transition-all duration-200 ${
            isExpanded
              ? 'inset-2 sm:inset-6 md:inset-10 max-w-4xl mx-auto h-[92vh]'
              : 'bottom-4 right-4 sm:bottom-5 sm:right-5 w-[94vw] sm:w-[420px] h-[580px] max-h-[88vh]'
          } bg-[#FDFBF7] rounded-2xl shadow-2xl border border-slate-300 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4`}
        >
          {/* Header */}
          <div className="bg-[#1B1B3A] text-white px-4 py-3 flex items-center justify-between border-b border-slate-800 shrink-0">
            <div className="flex items-center space-x-2.5">
              <div className="relative">
                <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center text-base shadow-xs border border-red-400/40">
                  🦐
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-[#1B1B3A] rounded-full"></span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-xs sm:text-sm text-white">
                    Red
                  </h3>
                  <span className="text-[9px] bg-red-600 text-white px-1.5 py-0.2 rounded font-semibold">
                    AI Bot
                  </span>
                </div>
                <p className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  ออนไลน์ • บริการสั่งอาหาร & จองโต๊ะ
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-1">
              <button
                onClick={handleResetChat}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
                title="เริ่มการสนทนาใหม่"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="hidden sm:block p-1.5 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
                title={isExpanded ? 'ย่อหน้าต่าง' : 'ขยายหน้าต่าง'}
              >
                {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                id="btn-close-chatbot"
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
                title="ปิดหน้าต่างแชท"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Service sub-banner */}
          <div className="bg-amber-50 px-3 py-1 border-b border-amber-200/70 text-[10px] text-amber-900 flex items-center justify-between shrink-0 font-medium">
            <span>🦐 บริการแนะนำเมนู จองโต๊ะ และสั่งอาหารออนไลน์</span>
            <span className="text-[9px] font-bold text-red-700 bg-white px-1.5 py-0.2 rounded border border-amber-300">
              จ.ตรัง
            </span>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 bg-[#FDFBF7] custom-scrollbar">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-end gap-2 max-w-[88%] sm:max-w-[82%]">
                  {msg.sender === 'bot' && (
                    <div className="w-6 h-6 rounded-lg bg-red-600 text-white text-[11px] flex items-center justify-center shrink-0 mb-0.5 shadow-2xs">
                      🦐
                    </div>
                  )}

                  <div
                    className={`rounded-xl p-3 text-xs leading-relaxed shadow-2xs ${
                      msg.sender === 'user'
                        ? 'bg-red-600 text-white rounded-br-xs'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-bl-xs'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>
                    <div
                      className={`text-[9px] mt-1 text-right ${
                        msg.sender === 'user' ? 'text-red-200' : 'text-slate-400'
                      }`}
                    >
                      {msg.timestamp}
                    </div>
                  </div>
                </div>

                {/* Optional Custom Card Attachments */}
                {msg.cardType === 'date_picker' && (
                  <ChatDatePickerCard onSelectDate={(dateStr) => handleBookingDateStep(dateStr)} />
                )}

                {msg.cardType === 'order_summary' && msg.cardData && (
                  <div className="mt-1.5 ml-8 p-2.5 bg-white rounded-xl border border-red-300 shadow-xs max-w-sm text-xs space-y-1.5">
                    <div className="font-bold text-red-700 flex items-center gap-1 text-xs">
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>สรุปรายการสั่งซื้อ</span>
                    </div>
                    <div className="text-slate-700 space-y-0.5 text-[11px]">
                      <div>• เมนู: {msg.cardData.menuItem?.name} x {msg.cardData.quantity}</div>
                      {msg.cardData.sauce && <div>• ซอส: {msg.cardData.sauce.name}</div>}
                      {msg.cardData.spiceLevel && <div>• เผ็ด: {msg.cardData.spiceLevel.name}</div>}
                      {msg.cardData.sideDishes?.length > 0 && (
                        <div>• เครื่องเคียง/เมนูเพิ่ม: {msg.cardData.sideDishes.map((s: any) => `${s.side.name} (+${s.side.price}.-)`).join(', ')}</div>
                      )}
                      <div>• วิธีรับอาหาร: {msg.cardData.diningType === 'delivery' ? '🛵 ส่งถึงบ้าน' : '🏪 รับที่ร้าน'}</div>
                      {msg.cardData.diningType === 'delivery' && (
                        <>
                          {msg.cardData.customerName && <div>• ผู้รับ: {msg.cardData.customerName}</div>}
                          {msg.cardData.phone && <div>• เบอร์โทร: {msg.cardData.phone}</div>}
                          {msg.cardData.address && <div>• ที่อยู่: {msg.cardData.address}</div>}
                        </>
                      )}
                    </div>
                    <div className="pt-1 border-t border-slate-100 font-bold text-red-600 flex justify-between text-xs">
                      <span>ยอดสุทธิ{msg.cardData.diningType === 'delivery' ? ' (รวมค่าส่ง 30.-)' : ''}:</span>
                      <span>{msg.cardData.totalPrice?.toLocaleString()} บาท</span>
                    </div>
                  </div>
                )}

                {msg.cardType === 'booking_summary' && msg.cardData && (
                  <div className="mt-1.5 ml-8 p-2.5 bg-white rounded-xl border border-emerald-300 shadow-xs max-w-sm text-xs space-y-1.5">
                    <div className="font-bold text-emerald-800 flex items-center gap-1 text-xs">
                      <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                      <span>สรุปข้อมูลการจองโต๊ะ</span>
                    </div>
                    <div className="text-slate-700 space-y-0.5 text-[11px]">
                      <div>• วันที่: <strong>{msg.cardData.date}</strong></div>
                      <div>• เวลา: <strong>{msg.cardData.time}</strong></div>
                      <div>• จำนวน: <strong>{msg.cardData.guests}</strong></div>
                      <div>• ชื่อผู้จอง: <strong>{msg.cardData.name}</strong></div>
                      <div>• เบอร์โทร: <strong>{msg.cardData.phone}</strong></div>
                    </div>
                  </div>
                )}

                {/* Quick Reply Buttons */}
                {msg.quickReplies && msg.quickReplies.length > 0 && (
                  <div className="mt-2 ml-8 flex flex-wrap gap-1 max-w-sm sm:max-w-md">
                    {msg.quickReplies.map((qr) => (
                      <button
                        key={qr.id}
                        onClick={() => handleQuickAction(qr.action || 'message', qr.value)}
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-red-50 text-slate-800 hover:text-red-600 border border-slate-300 hover:border-red-400 text-[11px] font-medium shadow-2xs transition-all active:scale-95 text-left flex items-center gap-1 cursor-pointer"
                      >
                        <span>{qr.label}</span>
                        <ChevronRight className="w-3 h-3 text-slate-400" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Typing indicator */}
            {isTyping && (
              <div className="flex items-end gap-2">
                <div className="w-6 h-6 rounded-lg bg-red-600 text-white text-[11px] flex items-center justify-center shrink-0 mb-0.5">
                  🦐
                </div>
                <div className="bg-white border border-slate-200 rounded-xl rounded-bl-xs p-2.5 shadow-2xs">
                  <div className="flex items-center space-x-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-bounce"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestions Strip */}
          <div className="px-2.5 py-1.5 bg-[#F4F1EA] border-t border-slate-200 overflow-x-auto flex gap-1 whitespace-nowrap custom-scrollbar shrink-0">
            <button
              onClick={() => handleQuickAction('showMenu', 'ดูเมนู')}
              className="px-2 py-0.5 bg-white hover:bg-red-50 text-slate-700 hover:text-red-600 text-[10px] font-semibold rounded border border-slate-300 hover:border-red-300 transition-colors shrink-0 cursor-pointer"
            >
              🍤 ดูเมนู
            </button>
            <button
              onClick={() => handleQuickAction('recommend', 'เมนูแนะนำ')}
              className="px-2 py-0.5 bg-white hover:bg-amber-50 text-slate-700 hover:text-amber-800 text-[10px] font-semibold rounded border border-slate-300 transition-colors shrink-0 cursor-pointer"
            >
              ⭐ เมนูแนะนำ
            </button>
            <button
              onClick={() => handleQuickAction('showPrice', 'ราคา')}
              className="px-2 py-0.5 bg-white hover:bg-red-50 text-slate-700 hover:text-red-600 text-[10px] font-semibold rounded border border-slate-300 transition-colors shrink-0 cursor-pointer"
            >
              💰 ราคา
            </button>
            <button
              onClick={() => handleQuickAction('startOrder', 'สั่งอาหาร')}
              className="px-2 py-0.5 bg-white hover:bg-red-50 text-slate-700 hover:text-red-600 text-[10px] font-semibold rounded border border-slate-300 hover:border-red-300 transition-colors shrink-0 cursor-pointer"
            >
              🛒 สั่งอาหาร
            </button>
            <button
              onClick={() => handleQuickAction('deliveryOrder', 'ส่งถึงบ้าน')}
              className="px-2 py-0.5 bg-white hover:bg-blue-50 text-blue-800 hover:text-blue-900 text-[10px] font-semibold rounded border border-blue-300 hover:border-blue-400 transition-colors shrink-0 cursor-pointer"
            >
              🛵 ส่งถึงบ้าน
            </button>
            <button
              onClick={() => handleQuickAction('startBooking', 'จองโต๊ะ')}
              className="px-2 py-0.5 bg-white hover:bg-emerald-50 text-emerald-800 hover:text-emerald-900 text-[10px] font-semibold rounded border border-emerald-300 hover:border-emerald-400 transition-colors shrink-0 cursor-pointer"
            >
              🪑 จองโต๊ะ
            </button>
            <button
              onClick={() => handleQuickAction('showPromotions', 'โปรโมชั่น')}
              className="px-2 py-0.5 bg-white hover:bg-amber-50 text-amber-800 text-[10px] font-semibold rounded border border-amber-300 transition-colors shrink-0 cursor-pointer"
            >
              🎁 โปรโมชั่น
            </button>
            <button
              onClick={() => handleQuickAction('showLocation', 'ที่ตั้งร้าน')}
              className="px-2 py-0.5 bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-600 text-[10px] font-semibold rounded border border-slate-300 hover:border-blue-300 transition-colors shrink-0 cursor-pointer"
            >
              📍 ที่ตั้งร้าน
            </button>
            <button
              onClick={() => handleQuickAction('showHours', 'เวลาเปิด-ปิด')}
              className="px-2 py-0.5 bg-white hover:bg-slate-100 text-slate-700 text-[10px] font-semibold rounded border border-slate-300 transition-colors shrink-0 cursor-pointer"
            >
              🕐 เวลาเปิด-ปิด
            </button>
            <button
              onClick={() => handleQuickAction('showContact', 'ติดต่อร้าน')}
              className="px-2 py-0.5 bg-white hover:bg-slate-100 text-slate-700 text-[10px] font-semibold rounded border border-slate-300 transition-colors shrink-0 cursor-pointer"
            >
              💬 ติดต่อร้าน
            </button>
          </div>

          {/* Chat Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleUserSendMessage();
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-1.5 shrink-0"
          >
            <input
              id="chatbot-input-field"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="พิมพ์คำถาม หรือข้อความสั่งอาหาร / จองโต๊ะ..."
              className="flex-1 px-3 py-2 text-xs bg-slate-50 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-red-500 focus:bg-white transition-all text-slate-900"
            />
            <button
              id="chatbot-send-btn"
              type="submit"
              disabled={!inputText.trim()}
              className="p-2 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-xs transition-all active:scale-95 cursor-pointer"
              aria-label="Send Message"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

// -------------------------------------------------------------
// SUB-COMPONENTS FOR INTERACTIVE CHAT CARDS
// -------------------------------------------------------------

interface ChatDatePickerCardProps {
  onSelectDate: (dateStr: string) => void;
}

const ChatDatePickerCard: React.FC<ChatDatePickerCardProps> = ({ onSelectDate }) => {
  const today = new Date();
  const [selectedDay, setSelectedDay] = useState<number>(today.getDate());
  const [selectedMonth, setSelectedMonth] = useState<number>(today.getMonth());
  const [selectedYear, setSelectedYear] = useState<number>(today.getFullYear());
  const [customDateInput, setCustomDateInput] = useState<string>(
    today.toISOString().split('T')[0]
  );
  const [submitted, setSubmitted] = useState<boolean>(false);

  const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();

  const handleConfirm = () => {
    setSubmitted(true);
    const formatted = `${selectedDay} ${THAI_MONTHS[selectedMonth].name} ${selectedYear + 543}`;
    onSelectDate(formatted);
  };

  const handleCustomDateChange = (val: string) => {
    setCustomDateInput(val);
    if (val) {
      const parts = val.split('-');
      if (parts.length === 3) {
        setSelectedYear(parseInt(parts[0], 10));
        setSelectedMonth(parseInt(parts[1], 10) - 1);
        setSelectedDay(parseInt(parts[2], 10));
      }
    }
  };

  if (submitted) {
    return (
      <div className="mt-1.5 ml-8 p-2.5 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2 max-w-sm">
        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
        <span>
          เลือกวันที่ <strong>{selectedDay} {THAI_MONTHS[selectedMonth].name} {selectedYear + 543}</strong> เรียบร้อยแล้วครับ
        </span>
      </div>
    );
  }

  return (
    <div className="mt-2 ml-8 p-3 bg-white rounded-xl border border-red-200 shadow-xs max-w-sm text-xs space-y-2.5">
      <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
        <div className="font-bold text-red-700 flex items-center gap-1.5 text-xs">
          <Calendar className="w-4 h-4 text-red-600" />
          <span>เลือกวัน และเดือน ที่ต้องการจอง</span>
        </div>
      </div>

      {/* Month Selector */}
      <div className="space-y-1">
        <label className="text-[11px] font-semibold text-slate-700 flex items-center justify-between">
          <span>เลือกเดือน:</span>
          <span className="text-red-600 font-bold">{THAI_MONTHS[selectedMonth].name} ({selectedYear + 543})</span>
        </label>
        <div className="grid grid-cols-4 gap-1">
          {THAI_MONTHS.slice(0, 12).map((m, idx) => (
            <button
              key={m.value}
              type="button"
              onClick={() => setSelectedMonth(idx)}
              className={`px-1.5 py-1 text-[10px] rounded font-medium transition-all cursor-pointer ${
                selectedMonth === idx
                  ? 'bg-red-600 text-white font-bold shadow-xs'
                  : 'bg-slate-50 hover:bg-red-50 text-slate-700 border border-slate-200'
              }`}
            >
              {m.short}
            </button>
          ))}
        </div>
      </div>

      {/* Day Selector */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-semibold text-slate-700">เลือกวันที่:</label>
          <span className="text-[10px] text-red-600 font-bold">
            วันที่ {selectedDay}
          </span>
        </div>
        <div className="grid grid-cols-7 gap-1 max-h-24 overflow-y-auto p-1 bg-slate-50 rounded-lg border border-slate-200 custom-scrollbar">
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setSelectedDay(d)}
              className={`h-6 text-[10px] rounded font-medium transition-all cursor-pointer ${
                selectedDay === d
                  ? 'bg-red-600 text-white font-bold'
                  : 'hover:bg-red-100 text-slate-700'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Or Native Date Input */}
      <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
        <span className="text-[10px] text-slate-500 shrink-0">หรือระบุวันที่:</span>
        <input
          type="date"
          min={new Date().toISOString().split('T')[0]}
          value={customDateInput}
          onChange={(e) => handleCustomDateChange(e.target.value)}
          className="flex-1 px-2 py-1 text-[11px] bg-slate-50 border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-red-500"
        />
      </div>

      {/* Action Button */}
      <button
        type="button"
        onClick={handleConfirm}
        className="w-full py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg shadow-xs transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
      >
        <Check className="w-3.5 h-3.5" />
        <span>ยืนยันเลือกวันที่ {selectedDay} {THAI_MONTHS[selectedMonth].short} {selectedYear + 543}</span>
      </button>
    </div>
  );
};
