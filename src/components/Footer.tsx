import React from 'react';
import { RESTAURANT_INFO } from '../data/restaurantData';
import { Heart, Sparkles, MapPin, Clock, Phone } from 'lucide-react';

interface FooterProps {
  onOpenChat: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenChat }) => {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-[#1B1B3A] text-white pt-10 pb-6 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pb-8 border-b border-slate-700/60">
          {/* Col 1: Brand & Slogan */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="bg-red-600 px-2 py-0.5 rounded text-base font-black tracking-tighter text-white">
                🦐 RED SEA
              </div>
            </div>
            <p className="text-xs text-amber-300 font-medium">
              “{RESTAURANT_INFO.slogan}”
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              ร้านอาหารทะเลถังต้นตำรับ คัดสรรกุ้ง หอย ปู ปลาหมึกสดใหม่จากอันดามัน ปรุงพร้อมซอสสูตรเด็ด 3 รสชาติ
            </p>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="space-y-2">
            <h4 className="font-bold text-xs text-white uppercase tracking-wider">เมนูลัด</h4>
            <ul className="space-y-1.5 text-xs text-slate-300">
              <li>
                <button onClick={() => scrollTo('hero')} className="hover:text-red-400 transition-colors cursor-pointer">
                  • หน้าแรก
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('menu')} className="hover:text-red-400 transition-colors cursor-pointer">
                  • เมนูอาหารทะเลถัง (4 เซ็ต)
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('sauces-section')} className="hover:text-red-400 transition-colors cursor-pointer">
                  • ซอสและระดับความเผ็ด
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('about')} className="hover:text-red-400 transition-colors cursor-pointer">
                  • เกี่ยวกับเราและโครงงาน
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('contact')} className="hover:text-red-400 transition-colors cursor-pointer">
                  • ติดต่อและที่ตั้งร้าน
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Hours & Location */}
          <div className="space-y-2 text-xs text-slate-300">
            <h4 className="font-bold text-xs text-white uppercase tracking-wider">เวลาและสถานที่</h4>
            <div className="space-y-1.5">
              <p className="flex items-start gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>{RESTAURANT_INFO.openingHours} ({RESTAURANT_INFO.openingDays})</span>
              </p>
              <p className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                <span>{RESTAURANT_INFO.shortAddress}</span>
              </p>
              <p className="flex items-start gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{RESTAURANT_INFO.telDisplay}</span>
              </p>
            </div>
          </div>

          {/* Col 4: Chatbot Assistant */}
          <div className="space-y-2">
            <h4 className="font-bold text-xs text-white uppercase tracking-wider">ระบบแชทบอท</h4>
            <p className="text-xs text-slate-300">
              สั่งอาหารและรับคำแนะนำผ่าน Red
            </p>
            <button
              onClick={onOpenChat}
              className="w-full py-1.5 px-3 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>เปิดใช้งาน Chatbot 🦐</span>
            </button>
            <div className="p-2 rounded-lg bg-white/5 border border-white/10 text-[10px] text-amber-200/80">
              🦐 ทะเลถัง สด อร่อย จัดเต็มทุกถัง
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <div>
            © {new Date().getFullYear()} ร้านอาหารทะเลถัง <strong>Red Sea</strong>. All rights reserved.
          </div>
          <div className="flex items-center gap-1 text-[11px] text-slate-400">
            <span>จัดทำเพื่อการศึกษาและสาธิต</span>
            <span>•</span>
            <span>{RESTAURANT_INFO.projectDept}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
