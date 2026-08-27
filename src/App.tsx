import React, { useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { PromotionsSection } from './components/PromotionsSection';
import { MenuSection } from './components/MenuSection';
import { TableBookingSection } from './components/TableBookingSection';
import { CustomizeOrderModal } from './components/CustomizeOrderModal';
import { CartDrawer } from './components/CartDrawer';
import { OrderSuccessModal } from './components/OrderSuccessModal';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { Chatbot } from './components/Chatbot';
import { CartItem, MenuItem, Order } from './types';
import { MENU_ITEMS, ALL_MENU_ITEMS } from './data/restaurantData';
import { Check } from 'lucide-react';

export default function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Customization modal state
  const [selectedMenuItem, setSelectedMenuItem] = useState<MenuItem | null>(null);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);

  // Order receipt modal
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [isOrderSuccessOpen, setIsOrderSuccessOpen] = useState(false);

  // External query for Chatbot (when clicking buttons on page)
  const [externalChatQuery, setExternalChatQuery] = useState<string | null>(null);

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Add Item to Cart
  const handleAddToCart = (newItem: CartItem) => {
    setCartItems((prev) => {
      // Check if exact same item configuration exists
      const existingIdx = prev.findIndex(
        (i) =>
          i.menuItem.id === newItem.menuItem.id &&
          i.sauce?.id === newItem.sauce?.id &&
          i.spiceLevel?.id === newItem.spiceLevel?.id &&
          JSON.stringify(i.sideDishes || []) === JSON.stringify(newItem.sideDishes || []) &&
          i.note === newItem.note
      );

      if (existingIdx > -1) {
        const updated = [...prev];
        const current = updated[existingIdx];
        const newQty = current.quantity + newItem.quantity;
        const unitPrice = current.totalPrice / current.quantity;
        updated[existingIdx] = {
          ...current,
          quantity: newQty,
          totalPrice: unitPrice * newQty,
        };
        return updated;
      }
      return [...prev, newItem];
    });

    showToast(`เพิ่ม "${newItem.menuItem.name} (${newItem.quantity})" ลงในตะกร้าแล้ว! 🦐`);
  };

  const handleUpdateQuantity = (cartItemId: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveCartItem(cartItemId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => {
        if (item.cartItemId === cartItemId) {
          const unitPrice = item.totalPrice / item.quantity;
          return {
            ...item,
            quantity: newQty,
            totalPrice: unitPrice * newQty,
          };
        }
        return item;
      })
    );
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    setCartItems((prev) => prev.filter((i) => i.cartItemId !== cartItemId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  // Trigger Menu customization modal
  const handleSelectItemForCustomization = (item: MenuItem) => {
    setSelectedMenuItem(item);
    setIsCustomModalOpen(true);
  };

  // Checkout Success
  const handleCheckoutSuccess = (order: Order) => {
    setCompletedOrder(order);
    setIsOrderSuccessOpen(true);
  };

  // Scroll to section helper
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const yOffset = -80;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const handleOpenChatWithQuery = (query: string) => {
    setExternalChatQuery(query);
    setIsChatOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7] text-[#1E293B]">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-4 sm:right-8 z-50 bg-[#1B1B3A] text-white px-4 py-3 rounded-2xl shadow-2xl border border-red-500/50 flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="w-7 h-7 rounded-xl bg-red-600 flex items-center justify-center text-white shrink-0">
            <Check className="w-4 h-4" />
          </div>
          <span className="text-xs sm:text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* 1. Header Navigation */}
      <Header
        cartItems={cartItems}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenChat={() => setIsChatOpen(!isChatOpen)}
        isChatOpen={isChatOpen}
      />

      {/* 2. Main Content Sections */}
      <main className="flex-1">
        {/* Hero Section */}
        <Hero
          onExploreMenu={() => scrollToSection('menu')}
          onStartOrder={() => handleSelectItemForCustomization(ALL_MENU_ITEMS[1])}
          onOpenChat={() => handleOpenChatWithQuery('แนะนำเมนูตามจำนวนคนและงบประมาณ')}
        />

        {/* Promotions Section */}
        <PromotionsSection
          onSelectItem={handleSelectItemForCustomization}
          onAddToCartDirect={handleAddToCart}
          onOpenBooking={() => scrollToSection('booking')}
        />

        {/* Menu Section with 8 categories, search, sauces, spice levels & sides */}
        <MenuSection
          onSelectItem={handleSelectItemForCustomization}
          onAddToCartDirect={handleAddToCart}
          onOpenChatWithQuery={handleOpenChatWithQuery}
        />

        {/* Table Booking Reservation Section */}
        <TableBookingSection onOpenChatWithQuery={handleOpenChatWithQuery} />

        {/* About Section with Student Project Context */}
        <AboutSection />

        {/* Contact & Location Section */}
        <ContactSection onOpenChat={() => setIsChatOpen(true)} />
      </main>

      {/* 3. Footer */}
      <Footer onOpenChat={() => setIsChatOpen(true)} />

      {/* 4. Interactive Dialogs & Side Panels */}
      {/* Customize Order Modal */}
      <CustomizeOrderModal
        item={selectedMenuItem}
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        onAddToCart={handleAddToCart}
      />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onCheckoutSuccess={handleCheckoutSuccess}
      />

      {/* Order Confirmation Receipt Modal */}
      <OrderSuccessModal
        order={completedOrder}
        isOpen={isOrderSuccessOpen}
        onClose={() => setIsOrderSuccessOpen(false)}
      />

      {/* Red Chatbot */}
      <Chatbot
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        onOpen={() => setIsChatOpen(true)}
        onAddToCart={handleAddToCart}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenCustomization={handleSelectItemForCustomization}
        externalQuery={externalChatQuery}
        onClearExternalQuery={() => setExternalChatQuery(null)}
      />
    </div>
  );
}
