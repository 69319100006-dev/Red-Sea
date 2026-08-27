import React from 'react';
import { Flame, Sparkles, ShoppingBag, Check, Gift, Users } from 'lucide-react';
import { PROMOTIONS, ALL_MENU_ITEMS, SAUCE_OPTIONS, SPICE_LEVELS } from '../data/restaurantData';
import { MenuItem, CartItem } from '../types';

interface PromotionsSectionProps {
  onSelectItem: (item: MenuItem) => void;
  onAddToCartDirect: (item: CartItem) => void;
  onOpenBooking: () => void;
}

export const PromotionsSection: React.FC<PromotionsSectionProps> = ({
  onSelectItem,
  onAddToCartDirect,
  onOpenBooking,
}) => {
  const handleOrderPromo = (promoId: string) => {
    if (promoId === 'promo-red-sea-set') {
      const seafoodMix = ALL_MENU_ITEMS.find((i) => i.id === 'seafood-mix') || ALL_MENU_ITEMS[1];
      const frenchFries = ALL_MENU_ITEMS.find((i) => i.id === 'snack-french-fries');
      const water = ALL_MENU_ITEMS.find((i) => i.id === 'water-pure');

      const promoCartItem: CartItem = {
        cartItemId: `promo-${Date.now()}`,
        menuItem: {
          ...seafoodMix,
          name: '🔥 RED SEA SET (เซ็ตสุดคุ้ม)',
          price: 349,
          description: 'Seafood Mix + เฟรนช์ฟรายส์ + น้ำเปล่า',
        },
        quantity: 1,
        sauce: SAUCE_OPTIONS[0],
        spiceLevel: SPICE_LEVELS[2],
        sideDishes: frenchFries ? [{ side: { ...frenchFries, image: frenchFries.image }, quantity: 1 }] : [],
        note: 'โปรโมชั่น RED SEA SET รวมน้ำเปล่า 1 ขวด',
        totalPrice: 349,
      };
      onAddToCartDirect(promoCartItem);
    } else {
      const redSeaSpecial = ALL_MENU_ITEMS.find((i) => i.id === 'red-sea-special') || ALL_MENU_ITEMS[3];
      const cheeseBalls = ALL_MENU_ITEMS.find((i) => i.id === 'snack-cheese-balls');

      const promoCartItem: CartItem = {
        cartItemId: `promo-family-${Date.now()}`,
        menuItem: {
          ...redSeaSpecial,
          name: '👨‍👩‍👧‍👦 FAMILY SET (สำหรับ 3-4 คน)',
          price: 499,
          description: 'Seafood Mix ถังใหญ่ + ชีสบอล + ชามะนาว 2 แก้ว',
        },
        quantity: 1,
        sauce: SAUCE_OPTIONS[0],
        spiceLevel: SPICE_LEVELS[2],
        sideDishes: cheeseBalls ? [{ side: { ...cheeseBalls, image: cheeseBalls.image }, quantity: 1 }] : [],
        note: 'โปรโมชั่น FAMILY SET รวมเครื่องดื่ม 2 แก้ว',
        totalPrice: 499,
      };
      onAddToCartDirect(promoCartItem);
    }
  };

  return (
    <section id="promotions" className="py-12 bg-white border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Title */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-bold uppercase tracking-wider mb-2">
            <Gift className="w-3.5 h-3.5" />
            <span>SPECIAL OFFERS & PROMOTIONS</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#1B1B3A]">
            โปรโมชั่นพิเศษ <span className="text-red-600">RED SEA</span>
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">
            เซ็ตสุดคุ้มจัดเต็มความสด อิ่มครบทั้งทะเลถัง ของกินเล่น และเครื่องดื่มในราคาประหยัดกว่า
          </p>
        </div>

        {/* Promo Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PROMOTIONS.map((promo) => (
            <div
              key={promo.id}
              id={promo.id}
              className="bg-[#FDFBF7] rounded-2xl border-2 border-red-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative group"
            >
              {/* Top Tag Badge */}
              <div className="absolute top-3 right-3 z-10 bg-red-600 text-white font-extrabold text-xs px-3 py-1 rounded-full shadow-sm flex items-center gap-1">
                <Flame className="w-3.5 h-3.5" />
                <span>ประหยัด {promo.saveAmount}.-</span>
              </div>

              <div>
                {/* Photo banner */}
                <div className="h-48 sm:h-56 relative overflow-hidden bg-slate-900">
                  <img
                    src={promo.image}
                    alt={promo.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-95"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <span className="text-xs text-amber-300 font-bold tracking-wider">{promo.tag}</span>
                    <h3 className="text-xl sm:text-2xl font-black text-white">{promo.title}</h3>
                    <p className="text-xs text-slate-200">{promo.subtitle}</p>
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 sm:p-5 space-y-3">
                  <p className="text-xs sm:text-sm text-slate-700 font-medium">
                    {promo.description}
                  </p>

                  <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      สิ่งที่ได้รับในเซ็ต:
                    </span>
                    <ul className="space-y-1 text-xs text-slate-700">
                      {promo.itemsIncluded.map((item, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="p-4 sm:p-5 bg-white border-t border-slate-200 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400 line-through">
                    ปกติ {promo.originalPrice} บาท
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black text-red-600">{promo.promoPrice}.-</span>
                    <span className="text-xs text-slate-500 font-semibold">/ เซ็ต</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    id={`btn-order-promo-${promo.id}`}
                    onClick={() => handleOrderPromo(promo.id)}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-xs flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>สั่งชุดนี้</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
