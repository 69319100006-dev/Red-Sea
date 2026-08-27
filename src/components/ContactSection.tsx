import React, { useState } from 'react';
import { MapPin, Clock, Phone, Mail, Send, CheckCircle2, MessageSquare, Car, ExternalLink } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';

interface ContactSectionProps {
  onOpenChat: () => void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ onOpenChat }) => {
  const [formData, setFormData] = useState({ name: '', phone: '', message: '' });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) return;
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setFormData({ name: '', phone: '', message: '' });
    }, 4000);
  };

  return (
    <section id="contact" className="py-12 bg-[#FDFBF7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-slate-200 text-[#1B1B3A] text-xs font-bold uppercase tracking-wider mb-2">
            <MapPin className="w-3.5 h-3.5" />
            <span>พิกัดและการติดต่อ</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#1B1B3A]">
            ติดต่อร้าน <span className="text-red-600">RED SEA</span>
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">
            แวะมาทานที่ร้าน หรือสั่งผ่านระบบแชทบอท Red ได้ตลอดเวลาทำการ
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Info Cards Column */}
          <div className="lg:col-span-5 space-y-3">
            {/* Store Details Card */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs sm:text-sm text-[#1B1B3A]">ที่ตั้งร้าน</h4>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    {RESTAURANT_INFO.address}
                  </p>
                  <span className="inline-block mt-1 text-[10px] font-semibold text-red-600 bg-red-50 px-2 py-0.2 rounded">
                    มีที่จอดรถสะดวกสบาย 🚗
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-slate-100">
                <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs sm:text-sm text-[#1B1B3A]">เวลาเปิด-ปิดร้าน</h4>
                  <p className="text-xs text-slate-800 font-semibold mt-0.5">
                    {RESTAURANT_INFO.openingHours}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.2">
                    วันเปิด: {RESTAURANT_INFO.openingDays}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-slate-100">
                <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs sm:text-sm text-[#1B1B3A]">โทรสั่งอาหาร / สอบถาม</h4>
                  <p className="text-sm font-extrabold text-red-600 mt-0.5">
                    {RESTAURANT_INFO.telDisplay}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.2">
                    (เบอร์จำลองโครงงาน: {RESTAURANT_INFO.phone})
                  </p>
                </div>
              </div>
            </div>

            {/* Chatbot CTA Banner */}
            <div className="bg-[#1B1B3A] text-white p-4 sm:p-5 rounded-xl shadow-xs border border-slate-800 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-xs sm:text-sm text-white">ต้องการสั่งอาหารทันที?</h4>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  ใช้แชทบอท Red รับออเดอร์ในไม่กี่คลิก
                </p>
              </div>
              <button
                onClick={onOpenChat}
                className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg shadow-xs transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>เปิดแชท</span>
              </button>
            </div>
          </div>

          {/* Map Simulation & Inquiry Form Column */}
          <div className="lg:col-span-7 space-y-3">
            {/* Map Simulation Card */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden p-3.5">
              <div className="flex items-center justify-between pb-2 px-1">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-600"></span>
                  <span className="font-bold text-xs text-slate-800">แผนที่จำลองตำแหน่งร้าน (จ.ตรัง)</span>
                </div>
                <span className="text-[10px] text-slate-500">อ.เมือง จ.ตรัง</span>
              </div>

              {/* Styled Mock Map Container */}
              <div className="relative w-full h-40 sm:h-44 bg-slate-200 rounded-lg overflow-hidden border border-slate-300 flex items-center justify-center group">
                <div
                  className="absolute inset-0 bg-cover bg-center filter saturate-75 opacity-90 group-hover:scale-105 transition-transform duration-500"
                  style={{
                    backgroundImage: `url('https://images.unsplash.com/photo-1524661135-423995f22d0b?w=800&auto=format&fit=crop&q=80')`,
                  }}
                ></div>
                <div className="absolute inset-0 bg-slate-900/30"></div>

                {/* Map Marker */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="px-3 py-1 bg-red-600 text-white font-black text-xs rounded-lg shadow-md border border-white flex items-center gap-1">
                    <span>🦐 RED SEA ทะเลถัง</span>
                  </div>
                  <div className="w-2.5 h-2.5 bg-red-600 rotate-45 -mt-1 border-r border-b border-white"></div>
                </div>
              </div>
            </div>

            {/* Quick Contact Form */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <h4 className="font-bold text-xs sm:text-sm text-[#1B1B3A] mb-2.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-red-600" />
                <span>ส่งข้อความถึงร้าน / สำรองโต๊ะล่วงหน้า</span>
              </h4>

              {isSubmitted ? (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    ส่งข้อความเรียบร้อยแล้ว! ร้าน Red Sea จะติดต่อกลับโดยเร็วที่สุดครับ
                  </span>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                        ชื่อ-นามสกุล *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="คุณลูกค้า"
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-red-500 bg-slate-50"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                        เบอร์โทรติดต่อ *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="08X-XXX-XXXX"
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-red-500 bg-slate-50"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                      ข้อความ / รายละเอียดการจอง
                    </label>
                    <textarea
                      rows={2}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="เช่น จองโต๊ะ 6 ท่าน เวลา 18:00 น."
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-red-500 bg-slate-50"
                    ></textarea>
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#1B1B3A] hover:bg-slate-900 text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3 h-3" />
                    <span>ส่งข้อความ</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
