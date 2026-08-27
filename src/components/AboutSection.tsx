import React from 'react';
import { ShieldCheck, Flame, Users, Heart } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';

export const AboutSection: React.FC = () => {
  return (
    <section id="about" className="py-12 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Restaurant Story & Quality Pillars */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Image */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl overflow-hidden shadow-sm border border-slate-200 bg-slate-900">
              <img
                src="https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop&q=80"
                alt="ร้านอาหารทะเลถัง Red Sea"
                className="w-full h-72 sm:h-80 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <div className="text-[11px] text-amber-300 font-bold uppercase tracking-wider">Fresh & Delicious</div>
                <div className="text-lg font-bold">สด สะอาด อร่อย จัดเต็มทุกถัง</div>
              </div>
            </div>
          </div>

          {/* Right Column: Story Text */}
          <div className="lg:col-span-7 space-y-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-bold uppercase tracking-wider mb-1.5">
                <Heart className="w-3 h-3" />
                <span>เรื่องราวร้าน Red Sea</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#1B1B3A]">
                ต้นตำรับทะเลถังอันดามัน รสชาติเข้มข้นถึงใจ
              </h2>
            </div>

            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              ร้าน <strong>Red Sea</strong> เกิดจากความตั้งใจที่อยากให้ทุกคนได้สัมผัสความสุขในการทานอาหารทะเลร่วมกับเพื่อนและครอบครัว 
              เราคัดสรรวัตถุดิบสดใหม่ทั้งกุ้งแม่น้ำ ปูม้า หอยแมลงภู่นิวซีแลนด์ และปลาหมึกสดๆ จากแหล่งประมงคุณภาพ 
              นำมาคลุกเคล้ากับน้ำซอสสูตรเด็ดที่เคี่ยวสดใหม่ทุกวัน เพื่อให้ได้รสชาติกลมกล่อม หอมเนยและเครื่องเทศเคจุนแท้
            </p>

            {/* 3 Core Values */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <ShieldCheck className="w-5 h-5 text-emerald-600 mb-1.5" />
                <h4 className="font-bold text-xs sm:text-sm text-[#1B1B3A]">สดใหม่ ปลอดภัย</h4>
                <p className="text-xs text-slate-500 mt-0.5">คัดสดวันต่อวัน สะอาดถูกหลักอนามัย</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <Flame className="w-5 h-5 text-red-600 mb-1.5" />
                <h4 className="font-bold text-xs sm:text-sm text-[#1B1B3A]">ซอสเคี่ยวสดใหม่</h4>
                <p className="text-xs text-slate-500 mt-0.5">สูตรลับ 3 สไตล์ เลือกระดับความเผ็ดได้</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <Users className="w-5 h-5 text-blue-600 mb-1.5" />
                <h4 className="font-bold text-xs sm:text-sm text-[#1B1B3A]">คุ้มค่าทุกขนาด</h4>
                <p className="text-xs text-slate-500 mt-0.5">เริ่มต้นเพียง 199 บาท อิ่มจุใจ</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
