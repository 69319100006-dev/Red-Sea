import React, { useState, useEffect } from 'react';
import { ShoppingBag, MessageSquare, Menu, X, Phone, Clock, MapPin, Sparkles, Flame, Gift, Calendar } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';
import { CartItem } from '../types';

interface HeaderProps {
  cartItems: CartItem[];
  onOpenCart: () => void;
  onOpenChat: () => void;
  isChatOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  cartItems,
  onOpenCart,
  onOpenChat,
  isChatOpen,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -80;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <header
      id="main-header"
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-200 ${
        isScrolled
          ? 'bg-[#1B1B3A]/98 backdrop-blur-md shadow-md py-2 border-b border-slate-700/50'
          : 'bg-[#1B1B3A] py-2.5 sm:py-3 border-b border-slate-800'
      }`}
    >
      {/* Top micro banner */}
      <div className="hidden lg:block bg-red-600 text-white text-xs py-1 px-4 -mt-2.5 sm:-mt-3 mb-2">
        <div className="max-w-7xl mx-auto flex justify-between items-center font-medium">
          <div className="flex items-center space-x-4 text-[11px]">
            <span className="flex items-center gap-1.5 font-semibold">
              <Clock className="w-3.5 h-3.5" />
              เปิดทุกวัน: {RESTAURANT_INFO.openingHours}
            </span>
            <span className="opacity-40">|</span>
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              {RESTAURANT_INFO.shortAddress}
            </span>
          </div>
          <div className="flex items-center space-x-3 text-red-100 text-[11px]">
            <span className="bg-black/20 px-2 py-0.5 rounded font-semibold text-white">
              🦐 บริการสั่งอาหารออนไลน์ & จองโต๊ะ
            </span>
            <span>{RESTAURANT_INFO.projectDept}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand Logo */}
          <div
            id="header-brand"
            className="flex items-center space-x-3 cursor-pointer group"
            onClick={() => scrollToSection('hero')}
          >
            <div className="bg-red-600 px-2.5 py-1 rounded-lg text-lg sm:text-xl font-black tracking-tighter text-white shadow-sm group-hover:bg-red-700 transition-colors flex items-center gap-1.5">
              <span>🦐</span>
              <span>RED SEA</span>
            </div>
            <div className="hidden sm:block">
              <span className="text-xs font-light text-slate-300">
                {RESTAURANT_INFO.slogan}
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-5 text-xs lg:text-sm font-medium">
            <button
              id="nav-home"
              onClick={() => scrollToSection('hero')}
              className="text-slate-200 hover:text-red-400 transition-colors cursor-pointer"
            >
              หน้าแรก
            </button>
            <button
              id="nav-promotions"
              onClick={() => scrollToSection('promotions')}
              className="text-slate-200 hover:text-red-400 transition-colors cursor-pointer flex items-center gap-1"
            >
              <Gift className="w-3.5 h-3.5 text-amber-400" />
              <span>โปรโมชั่น</span>
            </button>
            <button
              id="nav-menu"
              onClick={() => scrollToSection('menu')}
              className="text-slate-200 hover:text-red-400 transition-colors cursor-pointer flex items-center gap-1"
            >
              <Flame className="w-3.5 h-3.5 text-red-500" />
              <span>เมนูอาหาร</span>
            </button>
            <button
              id="nav-booking"
              onClick={() => scrollToSection('booking')}
              className="text-slate-200 hover:text-red-400 transition-colors cursor-pointer flex items-center gap-1"
            >
              <Calendar className="w-3.5 h-3.5 text-emerald-400" />
              <span>จองโต๊ะ</span>
            </button>
            <button
              id="nav-sauces"
              onClick={() => scrollToSection('sauces-section')}
              className="text-slate-200 hover:text-red-400 transition-colors cursor-pointer"
            >
              ซอส & ความเผ็ด
            </button>
            <button
              id="nav-contact"
              onClick={() => scrollToSection('contact')}
              className="text-slate-200 hover:text-red-400 transition-colors cursor-pointer"
            >
              ติดต่อร้าน
            </button>
          </nav>

          {/* Action Buttons: Chat & Cart */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Chatbot Trigger Button */}
            <button
              id="header-chat-btn"
              onClick={onOpenChat}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm cursor-pointer ${
                isChatOpen
                  ? 'bg-red-600 text-white'
                  : 'bg-white/10 hover:bg-white/15 text-slate-200 border border-white/15'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5 text-red-400" />
              <span className="hidden sm:inline">ผู้ช่วยสั่งอาหาร & จองโต๊ะ</span>
              <span className="sm:hidden">Chatbot</span>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </button>

            {/* Cart Button */}
            <button
              id="header-cart-btn"
              onClick={onOpenCart}
              className="relative px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>ตะกร้า</span>
              {totalCartCount > 0 && (
                <span
                  id="cart-count-badge"
                  className="bg-white text-red-600 font-black text-[10px] px-1.5 py-0.2 rounded-full min-w-[16px] text-center"
                >
                  {totalCartCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              id="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            id="mobile-navigation"
            className="md:hidden mt-2 pt-2 pb-3 border-t border-slate-700 bg-[#1B1B3A] rounded-xl p-3 space-y-1.5 shadow-xl animate-in fade-in slide-in-from-top-2 duration-150"
          >
            <div className="p-2 rounded-lg bg-red-950/60 border border-red-800/40 text-[11px] text-red-200 flex items-center justify-between mb-1.5">
              <span className="font-semibold">📞 โทร: {RESTAURANT_INFO.telDisplay}</span>
              <span className="text-[10px] bg-red-600 text-white px-2 py-0.5 rounded">เปิด 11:00-21:00</span>
            </div>
            <button
              id="mobile-nav-home"
              onClick={() => scrollToSection('hero')}
              className="w-full text-left px-3 py-2 text-xs font-medium text-slate-200 hover:text-white hover:bg-white/10 rounded-lg flex items-center justify-between"
            >
              <span>🏠 หน้าแรก (Home)</span>
            </button>
            <button
              id="mobile-nav-promotions"
              onClick={() => scrollToSection('promotions')}
              className="w-full text-left px-3 py-2 text-xs font-medium text-slate-200 hover:text-white hover:bg-white/10 rounded-lg flex items-center justify-between"
            >
              <span>🎁 โปรโมชั่นพิเศษ (Promotions)</span>
              <span className="text-[10px] bg-amber-500 text-slate-950 font-bold px-1.5 py-0.5 rounded">คุ้มมาก</span>
            </button>
            <button
              id="mobile-nav-menu"
              onClick={() => scrollToSection('menu')}
              className="w-full text-left px-3 py-2 text-xs font-medium text-slate-200 hover:text-white hover:bg-white/10 rounded-lg flex items-center justify-between"
            >
              <span>🍤 เมนูอาหาร (8 หมวดหมู่)</span>
            </button>
            <button
              id="mobile-nav-booking"
              onClick={() => scrollToSection('booking')}
              className="w-full text-left px-3 py-2 text-xs font-medium text-slate-200 hover:text-white hover:bg-white/10 rounded-lg flex items-center justify-between"
            >
              <span>🪑 จองโต๊ะล่วงหน้า (Reservation)</span>
            </button>
            <button
              id="mobile-nav-sauces"
              onClick={() => scrollToSection('sauces-section')}
              className="w-full text-left px-3 py-2 text-xs font-medium text-slate-200 hover:text-white hover:bg-white/10 rounded-lg flex items-center justify-between"
            >
              <span>🌶️ ซอส & ระดับความเผ็ด</span>
            </button>
            <button
              id="mobile-nav-contact"
              onClick={() => scrollToSection('contact')}
              className="w-full text-left px-3 py-2 text-xs font-medium text-slate-200 hover:text-white hover:bg-white/10 rounded-lg flex items-center justify-between"
            >
              <span>📍 ที่ตั้งและติดต่อร้าน</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
