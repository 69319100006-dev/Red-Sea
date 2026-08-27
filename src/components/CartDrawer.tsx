import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Utensils, Flame, CheckCircle } from 'lucide-react';
import { CartItem, Order } from '../types';
import { RESTAURANT_INFO } from '../data/restaurantData';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (cartItemId: string, newQty: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
  onCheckoutSuccess: (order: Order) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckoutSuccess,
}) => {
  if (!isOpen) return null;

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [diningType, setDiningType] = useState<'dine-in' | 'takeaway' | 'delivery'>('dine-in');
  const [tableNumber, setTableNumber] = useState('05');
  const [address, setAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
  const discount = 0;
  const total = subtotal - discount;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setIsSubmitting(true);

    setTimeout(() => {
      const orderNumber = `RS-${new Date().getFullYear()}${(new Date().getMonth() + 1).toString().padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
      const deliveryFee = diningType === 'delivery' ? 30 : 0;
      const total = subtotal - discount + deliveryFee;
      const newOrder: Order = {
        orderId: `ord-${Date.now()}`,
        orderNumber,
        items: [...items],
        subtotal,
        deliveryFee,
        discount,
        total,
        customerName: customerName.trim() || 'คุณลูกค้า Red Sea',
        phone: phone.trim() || '08X-XXX-XXXX',
        diningType,
        tableNumber: diningType === 'dine-in' ? tableNumber : undefined,
        address: diningType === 'delivery' ? address : undefined,
        status: 'preparing',
        createdAt: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
      };

      onCheckoutSuccess(newOrder);
      onClearCart();
      setIsSubmitting(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end">
      <div
        id="cart-drawer-panel"
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300"
      >
        {/* Header */}
        <div className="p-3.5 sm:p-4 bg-[#1B1B3A] text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-red-600 text-white">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base">ตะกร้าอาหารของคุณ</h3>
              <p className="text-[11px] text-slate-300">{items.length} รายการในถัง</p>
            </div>
          </div>
          <button
            id="btn-close-cart"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Close Cart"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cart Item List */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-3 custom-scrollbar bg-[#FDFBF7]">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
              <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-2xl mb-2">
                🛒
              </div>
              <p className="font-bold text-slate-700 text-sm">ยังไม่มีสินค้าในตะกร้า</p>
              <p className="text-xs text-slate-500 mt-0.5 max-w-xs">
                เลือกสั่งเซ็ตทะเลถังสุดคุ้ม หรือให้แชทบอท Red ช่วยแนะนำเมนูได้ทันที
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {items.map((item) => (
                <div
                  key={item.cartItemId}
                  className="p-3 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-col gap-1.5"
                >
                  <div className="flex gap-2.5">
                    <img
                      src={item.menuItem.image}
                      alt={item.menuItem.name}
                      className="w-14 h-14 rounded-lg object-cover shrink-0 border border-slate-100"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <h4 className="font-bold text-xs sm:text-sm text-red-600 truncate">
                          {item.menuItem.name}
                        </h4>
                        <button
                          onClick={() => onRemoveItem(item.cartItemId)}
                          className="text-slate-400 hover:text-red-600 p-0.5 transition-colors cursor-pointer"
                          title="ลบรายการ"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Customization Badges */}
                      <div className="flex flex-wrap gap-1 mt-0.5">
                        {item.sauce && (
                          <span className="text-[10px] font-semibold bg-red-50 text-red-700 px-1.5 py-0.2 rounded border border-red-100">
                            {item.sauce.name}
                          </span>
                        )}
                        {item.spiceLevel && (
                          <span className="text-[10px] font-semibold bg-amber-50 text-amber-800 px-1.5 py-0.2 rounded flex items-center gap-0.5 border border-amber-100">
                            <Flame className="w-2.5 h-2.5 text-red-600" />
                            {item.spiceLevel.name}
                          </span>
                        )}
                        {item.excludedIngredients && item.excludedIngredients.length > 0 && (
                          <span className="text-[10px] font-bold bg-rose-100 text-rose-800 px-1.5 py-0.2 rounded border border-rose-200 flex items-center gap-0.5">
                            🚫 ไม่ใส่: {item.excludedIngredients.join(', ')}
                          </span>
                        )}
                      </div>

                      {/* Side dishes list */}
                      {item.sideDishes && item.sideDishes.length > 0 && (
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          + {item.sideDishes.map((s) => `${s.side.name} (x${s.quantity})`).join(', ')}
                        </div>
                      )}

                      {/* Note */}
                      {item.note && (
                        <div className="text-[10px] text-slate-500 italic mt-0.5">
                          "{item.note}"
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Price & Quantity Controls */}
                  <div className="flex items-center justify-between pt-1.5 border-t border-slate-100 mt-0.5">
                    <div className="text-xs font-bold text-slate-900">
                      {item.totalPrice.toLocaleString()}.-
                    </div>
                    <div className="flex items-center gap-1.5 bg-slate-50 rounded-lg border border-slate-200 p-0.5">
                      <button
                        onClick={() => onUpdateQuantity(item.cartItemId, item.quantity - 1)}
                        className="p-1 rounded hover:bg-slate-200 text-slate-600 cursor-pointer"
                        title="ลดจำนวน"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-bold px-1 min-w-[16px] text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => onUpdateQuantity(item.cartItemId, item.quantity + 1)}
                        className="p-1 rounded hover:bg-slate-200 text-slate-600 cursor-pointer"
                        title="เพิ่มจำนวน"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quick Checkout Form (only if items exist) */}
          {items.length > 0 && (
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2.5 mt-3 text-xs">
              <div className="font-bold text-[#1B1B3A] text-xs flex items-center gap-1.5">
                <Utensils className="w-3.5 h-3.5 text-red-600" />
                <span>ข้อมูลการสั่งซื้อ (สำหรับทดสอบโครงงาน)</span>
              </div>

              {/* Dining Type */}
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => setDiningType('dine-in')}
                  className={`py-1 px-1.5 rounded text-center text-xs font-bold border transition-colors cursor-pointer ${
                    diningType === 'dine-in'
                      ? 'bg-[#1B1B3A] text-white border-[#1B1B3A]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  ทานที่ร้าน
                </button>
                <button
                  type="button"
                  onClick={() => setDiningType('takeaway')}
                  className={`py-1 px-1.5 rounded text-center text-xs font-bold border transition-colors cursor-pointer ${
                    diningType === 'takeaway'
                      ? 'bg-[#1B1B3A] text-white border-[#1B1B3A]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  รับกลับบ้าน
                </button>
                <button
                  type="button"
                  onClick={() => setDiningType('delivery')}
                  className={`py-1 px-1.5 rounded text-center text-xs font-bold border transition-colors cursor-pointer ${
                    diningType === 'delivery'
                      ? 'bg-[#1B1B3A] text-white border-[#1B1B3A]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  เดลิเวอรี
                </button>
              </div>

              {diningType === 'dine-in' && (
                <div>
                  <label className="text-[10px] font-semibold text-slate-600 block mb-0.5">หมายเลขโต๊ะ</label>
                  <input
                    type="text"
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    placeholder="เช่น โต๊ะ 05"
                    className="w-full px-2.5 py-1 bg-slate-50 rounded border border-slate-200 focus:ring-1 focus:ring-red-500 text-xs"
                  />
                </div>
              )}

              {diningType === 'delivery' && (
                <div>
                  <label className="text-[10px] font-semibold text-slate-600 block mb-0.5">ที่อยู่จัดส่ง</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="ที่อยู่จัดส่งในตัวเมืองตรัง"
                    className="w-full px-2.5 py-1 bg-slate-50 rounded border border-slate-200 focus:ring-1 focus:ring-red-500 text-xs"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-semibold text-slate-600 block mb-0.5">ชื่อผู้สั่ง</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="ชื่อของคุณ"
                    className="w-full px-2.5 py-1 bg-slate-50 rounded border border-slate-200 focus:ring-1 focus:ring-red-500 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-600 block mb-0.5">เบอร์ติดต่อ</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="08X-XXX-XXXX"
                    className="w-full px-2.5 py-1 bg-slate-50 rounded border border-slate-200 focus:ring-1 focus:ring-red-500 text-xs"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Summary & Checkout */}
        <div className="p-3.5 bg-white border-t border-slate-200 space-y-2.5">
          <div className="space-y-1 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>ราคารวมสินค้า:</span>
              <span className="font-semibold text-slate-900">{subtotal.toLocaleString()} บาท</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-slate-900 pt-1 border-t border-slate-100">
              <span>ยอดสุทธิ:</span>
              <span className="text-red-600 text-base">{total.toLocaleString()}.-</span>
            </div>
          </div>

          <button
            id="btn-confirm-checkout"
            type="button"
            onClick={handleCheckout}
            disabled={items.length === 0 || isSubmitting}
            className="w-full py-2.5 px-4 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm shadow-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-1.5">
                <span className="animate-spin">⏳</span> กำลังบันทึกออเดอร์...
              </span>
            ) : (
              <>
                <span>ยืนยันการสั่งซื้อ • {total.toLocaleString()} บาท</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
