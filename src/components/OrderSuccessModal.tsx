import React from 'react';
import { CheckCircle, Printer, X, ShoppingBag, Clock, Sparkles, MapPin, Phone } from 'lucide-react';
import { Order } from '../types';
import { RESTAURANT_INFO } from '../data/restaurantData';

interface OrderSuccessModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
}

export const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({
  order,
  isOpen,
  onClose,
}) => {
  if (!isOpen || !order) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        id="order-success-modal"
        className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Success Header */}
        <div className="bg-[#1B1B3A] text-white p-5 text-center relative border-b border-slate-800">
          <button
            onClick={onClose}
            className="absolute top-3.5 right-3.5 p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center text-white mx-auto shadow-md mb-2">
            <CheckCircle className="w-6 h-6" />
          </div>
          <h3 className="text-base sm:text-lg font-bold">รับออเดอร์เรียบร้อยแล้ว! 🎉</h3>
          <p className="text-xs text-slate-300 mt-0.5">
            ร้าน Red Sea ได้รับรายการอาหารของคุณแล้ว กำลังเตรียมปรุงสดๆ
          </p>
        </div>

        {/* Receipt Content */}
        <div className="p-4 space-y-3 text-xs text-slate-700 max-h-[60vh] overflow-y-auto custom-scrollbar bg-[#FDFBF7]">
          {/* Order ID & Time Badge */}
          <div className="flex justify-between items-center bg-white p-2.5 rounded-lg border border-slate-200">
            <div>
              <span className="text-[10px] text-slate-500 font-bold block">รหัสคำสั่งซื้อ (Order No.)</span>
              <span className="font-extrabold text-xs sm:text-sm text-[#1B1B3A]">{order.orderNumber}</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-500 font-bold block">เวลาที่สั่ง</span>
              <span className="font-semibold text-slate-800">{order.createdAt} น.</span>
            </div>
          </div>

          {/* Dining / Customer Info */}
          <div className="space-y-1 bg-white p-2.5 rounded-lg border border-slate-200 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600">ผู้สั่งอาหาร:</span>
              <span className="font-bold text-slate-900">{order.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">เบอร์โทรศัพท์:</span>
              <span className="font-semibold text-slate-800">{order.phone}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">ประเภทการสั่ง:</span>
              <span className="font-bold text-red-600">
                {order.diningType === 'dine-in' && `ทานที่ร้าน (โต๊ะ ${order.tableNumber || '-'})`}
                {order.diningType === 'takeaway' && 'รับกลับบ้าน'}
                {order.diningType === 'delivery' && `จัดส่ง (${order.address || 'ในตัวเมืองตรัง'})`}
              </span>
            </div>
          </div>

          {/* Items Breakdown */}
          <div className="space-y-1.5 bg-white p-2.5 rounded-lg border border-slate-200">
            <div className="font-bold text-slate-900 border-b border-slate-100 pb-1 text-xs">รายการอาหาร:</div>
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between items-start py-1 border-b border-slate-100 last:border-0">
                <div className="space-y-0.5">
                  <div className="font-bold text-slate-900 text-xs">
                    {item.menuItem.name} <span className="text-red-600">x{item.quantity}</span>
                  </div>
                  {item.sauce && (
                    <div className="text-[10px] text-slate-500">
                      • ซอส: {item.sauce.name} ({item.spiceLevel?.name})
                    </div>
                  )}
                  {item.excludedIngredients && item.excludedIngredients.length > 0 && (
                    <div className="text-[10px] text-rose-700 font-semibold">
                      • 🚫 ไม่ใส่ (แพ้อาหาร): {item.excludedIngredients.join(', ')}
                    </div>
                  )}
                  {item.sideDishes && item.sideDishes.length > 0 && (
                    <div className="text-[10px] text-slate-500">
                      • เครื่องเคียง: {item.sideDishes.map((s) => `${s.side.name} x${s.quantity}`).join(', ')}
                    </div>
                  )}
                  {item.note && (
                    <div className="text-[10px] text-amber-700 italic">
                      • หมายเหตุ: {item.note}
                    </div>
                  )}
                </div>
                <div className="font-bold text-slate-900">{item.totalPrice.toLocaleString()} ฿</div>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="pt-1.5 space-y-1 border-t border-slate-200">
            <div className="flex justify-between text-xs text-slate-600">
              <span>ยอดรวมทั้งหมด:</span>
              <span className="font-semibold">{order.subtotal.toLocaleString()} ฿</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-red-600 pt-1 border-t border-dashed border-slate-300">
              <span>ยอดชำระสุทธิ:</span>
              <span>{order.total.toLocaleString()} บาท</span>
            </div>
          </div>

          {/* Order confirmation hint */}
          <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-[10px] text-emerald-900 text-center font-medium">
            ✅ ร้านอาหารได้รับคำสั่งซื้อแล้ว และกำลังเตรียมความอร่อยส่งตรงถึงคุณ
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-3.5 bg-white border-t border-slate-200 flex gap-2">
          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>พิมพ์ใบเสร็จ</span>
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs text-center cursor-pointer"
          >
            เสร็จสิ้น (ปิดหน้าต่าง)
          </button>
        </div>
      </div>
    </div>
  );
};
