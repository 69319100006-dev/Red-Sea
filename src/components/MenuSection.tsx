import React, { useState } from 'react';
import { ShoppingBag, Flame, Sparkles, Search, Check, Plus, Tag, Utensils } from 'lucide-react';
import { MenuItem, MenuCategoryType, CartItem } from '../types';
import { ALL_MENU_ITEMS, MENU_CATEGORIES, SAUCE_OPTIONS, SPICE_LEVELS, SIDE_DISHES } from '../data/restaurantData';

interface MenuSectionProps {
  onSelectItem: (item: MenuItem) => void;
  onAddToCartDirect: (item: CartItem) => void;
  onOpenChatWithQuery: (query: string) => void;
}

export const MenuSection: React.FC<MenuSectionProps> = ({
  onSelectItem,
  onAddToCartDirect,
  onOpenChatWithQuery,
}) => {
  const [activeCategory, setActiveCategory] = useState<MenuCategoryType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPreviewSauce, setSelectedPreviewSauce] = useState('original');
  const [selectedPreviewSpice, setSelectedPreviewSpice] = useState('medium');

  // Filter items
  const filteredItems = ALL_MENU_ITEMS.filter((item) => {
    const matchesCategory =
      activeCategory === 'all'
        ? true
        : activeCategory === 'recommended'
        ? item.popular
        : item.category === activeCategory;

    const matchesSearch =
      searchQuery.trim() === '' ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const handleQuickAdd = (item: MenuItem) => {
    if (item.category === 'bucket' || item.category === 'meatballs') {
      // Open customization modal
      onSelectItem(item);
    } else {
      // Direct add to cart
      const cartItem: CartItem = {
        cartItemId: `quick-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        menuItem: item,
        quantity: 1,
        totalPrice: item.price,
      };
      onAddToCartDirect(cartItem);
    }
  };

  return (
    <section id="menu" className="py-12 bg-[#FDFBF7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-bold uppercase tracking-wider mb-2">
            <Flame className="w-3.5 h-3.5" />
            <span>OUR DELICIOUS MENU</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#1B1B3A]">
            เมนูอาหาร <span className="text-red-600">RED SEA</span>
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">
            คัดสรรซีฟู้ดสดใหม่จากทะเล ปรุงสดใหม่ทุกจาน พร้อมซอสสูตรพิเศษและเครื่องเคียงหลากหลาย
          </p>

          {/* Search bar */}
          <div className="relative max-w-md mx-auto mt-4">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              id="menu-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาเมนู เช่น กุ้งเผา, ทะเลถัง, ชีสบอล, ชาเย็น..."
              className="w-full pl-10 pr-4 py-2 bg-white text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500 shadow-2xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* 8 Categories Navigation Pills */}
        <div className="flex items-center justify-start sm:justify-center gap-1.5 overflow-x-auto pb-2 mb-6 custom-scrollbar">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-[#1B1B3A] text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            🍽️ ทั้งหมด ({ALL_MENU_ITEMS.length})
          </button>
          {MENU_CATEGORIES.map((cat) => {
            const count =
              cat.id === 'recommended'
                ? ALL_MENU_ITEMS.filter((i) => i.popular).length
                : ALL_MENU_ITEMS.filter((i) => i.category === cat.id).length;
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                id={`cat-btn-${cat.id}`}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1 ${
                  isSelected
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
                <span className={`text-[10px] px-1 rounded-full ${isSelected ? 'bg-white/20' : 'bg-slate-100 text-slate-500'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Menu Cards Grid */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-6">
            <div className="text-3xl mb-2">🔍</div>
            <p className="font-bold text-slate-700 text-sm">ไม่พบเมนูที่ค้นหา</p>
            <p className="text-xs text-slate-500 mt-1">ลองเปลี่ยนคำค้นหา หรือเลือกหมวดหมู่อื่นดูนะครับ</p>
            <button
              onClick={() => {
                setActiveCategory('all');
                setSearchQuery('');
              }}
              className="mt-3 px-3 py-1 bg-red-600 text-white rounded-lg text-xs font-semibold"
            >
              ดูเมนูทั้งหมด
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                id={`menu-card-${item.id}`}
                className="bg-white rounded-2xl border border-slate-200 shadow-2xs hover:shadow-md hover:border-red-300 transition-all flex flex-col justify-between overflow-hidden group"
              >
                {/* Photo & Tag Header */}
                <div>
                  <div className="h-44 relative overflow-hidden bg-slate-100">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    {item.popular && (
                      <div className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                        <Sparkles className="w-2.5 h-2.5" />
                        <span>ยอดนิยม</span>
                      </div>
                    )}
                    {item.isBucket && (
                      <div className="absolute top-2 right-2 bg-[#1B1B3A]/90 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-xs">
                        🦐 ทะเลถัง
                      </div>
                    )}
                  </div>

                  {/* Body Content */}
                  <div className="p-3.5 space-y-1.5">
                    <div className="flex items-start justify-between gap-1">
                      <div>
                        <h3 className="font-bold text-sm sm:text-base text-slate-900 group-hover:text-red-600 transition-colors">
                          {item.name}
                        </h3>
                        <p className="text-[11px] text-slate-400">{item.nameEn}</p>
                      </div>
                      {item.serving && (
                        <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded shrink-0">
                          {item.serving}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>

                    {item.ingredients && item.ingredients.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {item.ingredients.slice(0, 3).map((ing, idx) => (
                          <span key={idx} className="text-[10px] bg-red-50 text-red-700 px-1.5 py-0.2 rounded border border-red-100">
                            • {ing}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Action */}
                <div className="p-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-baseline gap-0.5">
                    <span className="text-lg font-black text-[#1B1B3A]">{item.price}</span>
                    <span className="text-xs text-slate-500 font-medium">บาท</span>
                  </div>

                  <button
                    id={`btn-add-item-${item.id}`}
                    onClick={() => handleQuickAdd(item)}
                    className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-2xs flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
                  >
                    <ShoppingBag className="w-3 h-3" />
                    <span>{item.isBucket ? 'เลือกซอส & สั่ง' : 'เพิ่มลงตะกร้า'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Sauces & Spice Selection Guide Box */}
        <div id="sauces-section" className="mt-12 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <span className="text-xs font-bold text-red-600 uppercase tracking-wider">🌶️ ซอสสูตรเด็ด & ระดับความเผ็ด</span>
              <h3 className="text-lg sm:text-xl font-black text-[#1B1B3A]">
                เลือกซอส 4 สไตล์ และความเผ็ดได้ตามใจ
              </h3>
            </div>
            <button
              onClick={() => onOpenChatWithQuery('แนะนำซอสและระดับความเผ็ด')}
              className="px-3.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span>💬 ให้แชทบอทช่วยเลือกซอส</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-4">
            {SAUCE_OPTIONS.map((sauce) => (
              <div
                key={sauce.id}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-red-300 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-2xl">{sauce.icon}</span>
                    <div>
                      <h4 className="font-bold text-xs sm:text-sm text-slate-900">{sauce.name}</h4>
                      <span className="text-[10px] text-slate-500">{sauce.nameEn}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{sauce.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Spice level bar */}
          <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-700">ระดับความเผ็ด 4 ระดับ:</span>
            <div className="flex flex-wrap gap-2">
              {SPICE_LEVELS.map((spice) => (
                <span
                  key={spice.id}
                  className={`text-xs font-bold px-2.5 py-1 rounded-lg border flex items-center gap-1 ${spice.color}`}
                >
                  <span>{spice.name}</span>
                  {spice.level > 0 && <span>{'🔥'.repeat(spice.level)}</span>}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Side Dishes Bar */}
        <div className="mt-6 bg-[#1B1B3A] text-white rounded-2xl p-6 border border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-700">
            <div>
              <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">SIDE DISHES</span>
              <h3 className="text-base sm:text-lg font-bold text-white">เครื่องเคียงทานคู่ เพิ่มความอร่อย</h3>
            </div>
            <span className="text-xs text-slate-300">เลือกเพิ่มได้ในขั้นตอนสั่งทะเลถัง</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {SIDE_DISHES.map((side) => (
              <div
                key={side.id}
                className="bg-white/10 rounded-xl p-2.5 border border-white/10 text-center hover:bg-white/15 transition-all"
              >
                <img
                  src={side.image}
                  alt={side.name}
                  className="w-full h-20 rounded-lg object-cover mb-1.5"
                />
                <div className="font-bold text-xs text-white truncate">{side.name}</div>
                <div className="text-xs font-bold text-amber-300 mt-0.5">{side.price}.-</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
