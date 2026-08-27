import React from 'react';
import { Flame, Sparkles, ShoppingBag, ArrowDown, ChevronRight, Award, ShieldCheck, Clock } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';

interface HeroProps {
  onExploreMenu: () => void;
  onStartOrder: () => void;
  onOpenChat: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onExploreMenu, onStartOrder, onOpenChat }) => {
  return (
    <section id="hero" className="relative pt-24 pb-10 sm:pt-28 sm:pb-12 bg-red-600 text-white overflow-hidden shadow-inner">
      {/* High Density Dot Pattern Overlay */}
      <div className="absolute inset-0 bg-dot-pattern opacity-20 pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Headline & Action Buttons */}
          <div className="lg:col-span-7 space-y-4 text-center lg:text-left">
            {/* Tagline Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/20 text-white text-xs font-bold border border-white/20">
              <span>🦐 ทะเลถังสดส่งตรงจากอันดามัน</span>
              <span className="opacity-60">•</span>
              <span className="text-amber-200">จังหวัดตรัง</span>
            </div>

            {/* Main Headline */}
            <div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight drop-shadow-md leading-tight">
                RED SEA SEAFOOD BUCKET
              </h1>
              <p className="text-sm sm:text-base text-red-50 font-medium mt-1.5 max-w-xl mx-auto lg:mx-0 opacity-95">
                สัมผัสรสชาติทะเลแท้ๆ สดจากท่าเรือทุกวัน กุ้ง ปู หอย ปลาหมึก คลุกเคล้าซอสสูตรเด็ด เสิร์ฟร้อนๆ สดสะอาดทุกถัง
              </p>
            </div>

            {/* High Density Pill Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1">
              <button
                id="hero-btn-menu"
                onClick={onExploreMenu}
                className="bg-white text-red-600 px-5 py-2 rounded-full text-xs sm:text-sm font-bold shadow-md hover:bg-slate-50 transition-transform active:scale-95 flex items-center gap-1.5 cursor-pointer"
              >
                <span>ดูเมนูอาหาร</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </button>

              <button
                id="hero-btn-order"
                onClick={onStartOrder}
                className="bg-[#1B1B3A] hover:bg-slate-900 text-white px-5 py-2 rounded-full text-xs sm:text-sm font-bold shadow-md transition-transform active:scale-95 flex items-center gap-1.5 cursor-pointer border border-white/15"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-red-400" />
                <span>สั่งอาหารทันที</span>
              </button>

              <button
                id="hero-btn-ai-chat"
                onClick={onOpenChat}
                className="bg-red-700/80 hover:bg-red-800 text-white px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border border-white/25 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>ให้แชทบอทแนะนำ</span>
              </button>
            </div>

            {/* Quick Micro-Highlights */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-3 border-t border-white/20 text-xs text-red-100 font-medium">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-white" />
                <span>สดใหม่ 100%</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-200" />
                <span>ซอสเคี่ยวสด 3 แบบ</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-white" />
                <span>ปรุงสดร้อนๆ ทุกถัง</span>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Visual Showcase */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl overflow-hidden shadow-xl border-2 border-white/30 bg-[#1B1B3A]">
              <img
                src="https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=800&auto=format&fit=crop&q=80"
                alt="RED SEA Seafood Bucket ทะเลถังจัดเต็ม"
                className="w-full h-64 sm:h-72 object-cover object-center"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1B1B3A]/90 via-transparent to-black/20"></div>

              {/* High Density Floating Badge */}
              <div className="absolute top-3 right-3 bg-[#1B1B3A] text-white font-black px-3 py-1 rounded-full shadow-md border border-white/20 text-xs flex items-center gap-1">
                <span>เริ่มต้น 199.-</span>
              </div>

              {/* Bottom Quick Card */}
              <div className="absolute bottom-3 left-3 right-3 p-2.5 bg-[#1B1B3A]/80 backdrop-blur-md rounded-xl border border-white/10 flex items-center justify-between text-left">
                <div>
                  <div className="text-[11px] text-amber-300 font-bold">⭐ แนะนำยอดนิยม</div>
                  <div className="text-white font-bold text-xs sm:text-sm">Seafood Mix & Jumbo Feast</div>
                </div>
                <button
                  onClick={onStartOrder}
                  className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  สั่งเลย
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
