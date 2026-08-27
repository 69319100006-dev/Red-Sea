import React, { useState } from 'react';
import { Calendar, Clock, Users, Phone, User, CheckCircle2, FileText, Sparkles, MessageSquare } from 'lucide-react';
import { TableBooking } from '../types';
import { RESTAURANT_INFO } from '../data/restaurantData';

interface TableBookingSectionProps {
  onOpenChatWithQuery: (query: string) => void;
}

export const TableBookingSection: React.FC<TableBookingSectionProps> = ({ onOpenChatWithQuery }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    date: new Date().toISOString().split('T')[0],
    time: '18:00',
    guests: '3–4 คน',
    notes: '',
  });

  const [confirmedBooking, setConfirmedBooking] = useState<TableBooking | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const guestOptions = [
    '1–2 คน',
    '3–4 คน',
    '5–6 คน',
    '7–10 คน',
    'มากกว่า 10 คน',
  ];

  const timeSlots = [
    '11:30', '12:00', '12:30', '13:00', '14:00',
    '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) {
      alert('กรุณากรอกชื่อและเบอร์โทรศัพท์สำหรับติดต่อกลับครับ');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const booking: TableBooking = {
        bookingId: `BK-${Math.floor(100000 + Math.random() * 900000)}`,
        name: formData.name,
        phone: formData.phone,
        date: formData.date,
        time: formData.time,
        guests: formData.guests,
        notes: formData.notes,
        createdAt: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
      };
      setConfirmedBooking(booking);
      setIsSubmitting(false);
    }, 600);
  };

  const handleReset = () => {
    setConfirmedBooking(null);
    setFormData({
      name: '',
      phone: '',
      date: new Date().toISOString().split('T')[0],
      time: '18:00',
      guests: '3–4 คน',
      notes: '',
    });
  };

  return (
    <section id="booking" className="py-12 bg-[#FDFBF7] border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-bold uppercase tracking-wider mb-2">
            <Calendar className="w-3.5 h-3.5" />
            <span>TABLE RESERVATION</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#1B1B3A]">
            จองโต๊ะล่วงหน้า <span className="text-red-600">RED SEA</span>
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">
            สำรองที่นั่งล่วงหน้าเพื่อความสะดวกรวดเร็ว ไม่ต้องรอคิว พร้อมจัดเตรียมอาหารทะเลสดใหม่ต้อนรับคุณ
          </p>
        </div>

        {/* Content Box */}
        <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {confirmedBooking ? (
            /* Booking Success State */
            <div id="booking-success-view" className="p-6 sm:p-8 text-center space-y-4">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-3xl">
                🎉
              </div>
              <div>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  รหัสการจอง: {confirmedBooking.bookingId}
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-[#1B1B3A] mt-2">
                  จองโต๊ะเรียบร้อยแล้ว 🎉
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm mt-1">
                  ขอบคุณที่เลือกใช้บริการร้าน <span className="font-bold text-red-600">Red Sea</span> ทางร้านได้รับข้อมูลและเตรียมโต๊ะไว้สำหรับคุณแล้วครับ
                </p>
              </div>

              {/* Summary Card */}
              <div className="bg-[#FDFBF7] p-4 rounded-xl border border-slate-200 max-w-md mx-auto text-left space-y-2 text-xs">
                <div className="font-bold text-[#1B1B3A] text-sm border-b border-slate-200 pb-1.5 flex items-center justify-between">
                  <span>รายละเอียดการสำรองโต๊ะ</span>
                  <span className="text-red-600 font-semibold">{confirmedBooking.guests}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-slate-700">
                  <div>
                    <span className="text-slate-400 block text-[10px]">ชื่อผู้จอง</span>
                    <span className="font-semibold">{confirmedBooking.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">เบอร์ติดต่อ</span>
                    <span className="font-semibold">{confirmedBooking.phone}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">วันที่</span>
                    <span className="font-semibold">{confirmedBooking.date}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">เวลา</span>
                    <span className="font-semibold">{confirmedBooking.time} น.</span>
                  </div>
                </div>
                {confirmedBooking.notes && (
                  <div className="pt-1.5 border-t border-slate-200">
                    <span className="text-slate-400 block text-[10px]">หมายเหตุ</span>
                    <span className="text-slate-600 italic">"{confirmedBooking.notes}"</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  onClick={handleReset}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
                >
                  จองโต๊ะใหม่อีกครั้ง
                </button>
                <button
                  onClick={() => onOpenChatWithQuery('สอบถามรายละเอียดการจองโต๊ะ')}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>คุยกับแชทบอท Red Sea</span>
                </button>
              </div>
            </div>
          ) : (
            /* Booking Form */
            <form onSubmit={handleSubmit} className="p-5 sm:p-7 space-y-4">
              <div className="bg-red-50 p-3 rounded-xl border border-red-100 flex items-center gap-2.5 text-xs text-red-800">
                <span className="text-lg">🦐</span>
                <div>
                  <span className="font-bold">ร้านเปิดทุกวัน {RESTAURANT_INFO.openingHours}</span>
                  <p className="text-[11px] text-red-700">สามารถจองโต๊ะล่วงหน้าได้ หรือใช้ Chatbot ด้านล่างเพื่อจองโต๊ะผ่านการสนทนาได้เช่นกันครับ</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Name */}
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-red-600" />
                    <span>ชื่อผู้จอง <span className="text-red-500">*</span></span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="เช่น คุณสมชาย ใจดี"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-red-500 bg-white"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-red-600" />
                    <span>เบอร์โทรศัพท์ <span className="text-red-500">*</span></span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="08X-XXX-XXXX"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-red-500 bg-white"
                  />
                </div>

                {/* Date */}
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-red-600" />
                    <span>วันที่ต้องการจอง</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-red-500 bg-white"
                  />
                </div>

                {/* Time */}
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-red-600" />
                    <span>เวลาที่ต้องการ</span>
                  </label>
                  <select
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-red-500 bg-white"
                  >
                    {timeSlots.map((t) => (
                      <option key={t} value={t}>{t} น.</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Number of Guests */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-red-600" />
                  <span>จำนวนผู้รับประทาน</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {guestOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setFormData({ ...formData, guests: opt })}
                      className={`py-2 px-2 rounded-lg text-xs font-bold text-center border transition-all cursor-pointer ${
                        formData.guests === opt
                          ? 'bg-red-600 text-white border-red-600 shadow-xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-slate-500" />
                  <span>หมายเหตุเพิ่มเติม (ถ้ามี)</span>
                </label>
                <input
                  type="text"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="เช่น ขอโต๊ะริมหน้าต่าง, มีเด็กเล็กต้องการเก้าอี้เด็ก"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-red-500 bg-white"
                />
              </div>

              {/* Submit button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-xl shadow-md transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>กำลังบันทึกข้อมูลการจอง...</span>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>ยืนยันการจองโต๊ะ</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
