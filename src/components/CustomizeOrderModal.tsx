import React, { useState } from 'react';
import { X, Plus, Minus, Check, Flame, ShoppingBag, ShieldAlert } from 'lucide-react';
import { MenuItem, SauceOption, SpiceLevelOption, SideDish, CartItem } from '../types';
import {
  SAUCE_OPTIONS,
  SPICE_LEVELS,
  SIDE_DISHES,
  ALL_MENU_ITEMS,
  SEAFOOD_EXCLUSION_OPTIONS,
} from '../data/restaurantData';

interface CustomizeOrderModalProps {
  item: MenuItem | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (cartItem: CartItem) => void;
}

interface AddOnOptionItem {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
}

export const CustomizeOrderModal: React.FC<CustomizeOrderModalProps> = ({
  item,
  isOpen,
  onClose,
  onAddToCart,
}) => {
  if (!isOpen || !item) return null;

  const [quantity, setQuantity] = useState(1);
  const [selectedSauce, setSelectedSauce] = useState<SauceOption>(SAUCE_OPTIONS[0]);
  const [selectedSpice, setSelectedSpice] = useState<SpiceLevelOption>(SPICE_LEVELS[2]); // Default medium
  const [excludedIngredients, setExcludedIngredients] = useState<string[]>([]);
  const [selectedSides, setSelectedSides] = useState<{ [sideId: string]: number }>({});
  const [activeAddonCategory, setActiveAddonCategory] = useState<string>('sides');
  const [note, setNote] = useState('');

  // 1. Build comprehensive list of add-on categories from restaurant data
  const addonCategories: { id: string; name: string; icon: string; items: AddOnOptionItem[] }[] = [
    {
      id: 'sides',
      name: 'เครื่องเคียง',
      icon: '🌽',
      items: SIDE_DISHES.map((s) => ({
        id: s.id,
        name: s.name,
        price: s.price,
        description: s.description,
        image: s.image,
        category: 'sides',
      })),
    },
    {
      id: 'seafood',
      name: 'เมนูทะเล',
      icon: '🦐',
      items: ALL_MENU_ITEMS.filter((i) => i.category === 'seafood').map((s) => ({
        id: s.id,
        name: s.name,
        price: s.price,
        description: s.description,
        image: s.image,
        category: 'seafood',
      })),
    },
    {
      id: 'snacks',
      name: 'ของกินเล่น',
      icon: '🍟',
      items: ALL_MENU_ITEMS.filter((i) => i.category === 'snacks').map((s) => ({
        id: s.id,
        name: s.name,
        price: s.price,
        description: s.description,
        image: s.image,
        category: 'snacks',
      })),
    },
    {
      id: 'meatballs',
      name: 'ลูกชิ้น',
      icon: '🍡',
      items: ALL_MENU_ITEMS.filter((i) => i.category === 'meatballs').map((s) => ({
        id: s.id,
        name: s.name,
        price: s.price,
        description: s.description,
        image: s.image,
        category: 'meatballs',
      })),
    },
    {
      id: 'rice',
      name: 'ข้าว/จานเดียว',
      icon: '🍚',
      items: ALL_MENU_ITEMS.filter((i) => i.category === 'rice').map((s) => ({
        id: s.id,
        name: s.name,
        price: s.price,
        description: s.description,
        image: s.image,
        category: 'rice',
      })),
    },
    {
      id: 'drinks',
      name: 'เครื่องดื่ม',
      icon: '🥤',
      items: ALL_MENU_ITEMS.filter((i) => i.category === 'drinks').map((s) => ({
        id: s.id,
        name: s.name,
        price: s.price,
        description: s.description,
        image: s.image,
        category: 'drinks',
      })),
    },
    {
      id: 'water',
      name: 'น้ำดื่ม',
      icon: '💧',
      items: ALL_MENU_ITEMS.filter((i) => i.category === 'water').map((s) => ({
        id: s.id,
        name: s.name,
        price: s.price,
        description: s.description,
        image: s.image,
        category: 'water',
      })),
    },
  ];

  // Flatten all add-on items for fast lookup
  const allAddonItemsMap = new Map<string, AddOnOptionItem>();
  addonCategories.forEach((cat) => {
    cat.items.forEach((it) => allAddonItemsMap.set(it.id, it));
  });

  const toggleExcludedIngredient = (name: string) => {
    setExcludedIngredients((prev) =>
      prev.includes(name) ? prev.filter((i) => i !== name) : [...prev, name]
    );
  };

  // Calculate dynamic total
  const sidesTotal = Object.entries(selectedSides).reduce((acc: number, [sideId, count]) => {
    const sideItem = allAddonItemsMap.get(sideId);
    return acc + (sideItem ? sideItem.price * Number(count) : 0);
  }, 0);

  const unitTotal = item.price + sidesTotal;
  const grandTotal = unitTotal * quantity;

  const handleSideToggle = (sideId: string, delta: number) => {
    setSelectedSides((prev) => {
      const current = prev[sideId] || 0;
      const nextVal = Math.max(0, current + delta);
      if (nextVal === 0) {
        const copy = { ...prev };
        delete copy[sideId];
        return copy;
      }
      return { ...prev, [sideId]: nextVal };
    });
  };

  // Total count of selected add-on items
  const totalSelectedAddonCount: number = (Object.values(selectedSides) as number[]).reduce(
    (a: number, b: number) => a + b,
    0
  );

  const handleConfirm = () => {
    const formattedSides = Object.entries(selectedSides)
      .map(([sideId, count]) => {
        const sideItem = allAddonItemsMap.get(sideId);
        return sideItem
          ? {
              side: {
                id: sideItem.id,
                name: sideItem.name,
                price: sideItem.price,
                description: sideItem.description,
                image: sideItem.image,
              },
              quantity: count,
            }
          : null;
      })
      .filter((s): s is { side: SideDish; quantity: number } => s !== null);

    const newCartItem: CartItem = {
      cartItemId: `cart-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      menuItem: item,
      quantity,
      sauce: selectedSauce,
      spiceLevel: selectedSpice,
      excludedIngredients: excludedIngredients.length > 0 ? excludedIngredients : undefined,
      sideDishes: formattedSides,
      note: note.trim() || undefined,
      totalPrice: grandTotal,
    };

    onAddToCart(newCartItem);
    onClose();
  };

  const activeCategoryData =
    addonCategories.find((c) => c.id === activeAddonCategory) || addonCategories[0];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        id="customize-order-modal"
        className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="relative bg-[#1B1B3A] text-white p-4 border-b border-slate-800">
          <button
            id="close-customize-modal"
            onClick={onClose}
            className="absolute top-3.5 right-3.5 p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2.5 pr-10">
            <span className="text-xl">🦐</span>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white">{item.name}</h3>
              <p className="text-xs text-amber-300 font-medium">
                {item.serving} • {item.price} บาท
              </p>
            </div>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-4 overflow-y-auto space-y-4 flex-1 custom-scrollbar bg-[#FDFBF7]">
          {/* Menu Info Banner */}
          <div className="flex gap-3 p-2.5 bg-white rounded-xl border border-slate-200 items-center shadow-xs">
            <img
              src={item.image}
              alt={item.name}
              className="w-16 h-16 rounded-lg object-cover shrink-0 border border-slate-100"
            />
            <div className="text-xs text-slate-700 space-y-1">
              <p className="font-semibold text-slate-900">{item.description}</p>
              <div className="flex flex-wrap gap-1 text-[10px] text-red-700 font-medium">
                {item.ingredients?.map((ing, i) => (
                  <span key={i} className="bg-red-50 px-1.5 py-0.2 rounded border border-red-100">
                    • {ing}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Step 1: Select Sauce */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs sm:text-sm font-bold text-[#1B1B3A] flex items-center gap-1.5">
                <span className="w-4 h-4 rounded bg-red-600 text-white text-[10px] flex items-center justify-center font-bold">
                  1
                </span>
                <span>เลือกซอส (บังคับเลือก 1 ซอส)</span>
              </label>
              <span className="text-[10px] text-red-600 font-semibold bg-red-50 px-1.5 py-0.2 rounded border border-red-100">
                สูตรเด็ด
              </span>
            </div>
            <div className="space-y-1.5">
              {SAUCE_OPTIONS.map((sauce) => {
                const isSelected = selectedSauce.id === sauce.id;
                return (
                  <div
                    key={sauce.id}
                    id={`sauce-opt-${sauce.id}`}
                    onClick={() => setSelectedSauce(sauce)}
                    className={`p-2.5 rounded-lg border cursor-pointer transition-all flex items-start gap-2.5 ${
                      isSelected
                        ? 'border-red-600 bg-red-50/70 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded border mt-0.5 flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'border-red-600 bg-red-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs sm:text-sm text-slate-900">
                          {sauce.name}
                        </span>
                        <span className="text-xs">{sauce.icon}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.2">{sauce.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 2: Select Spice Level */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs sm:text-sm font-bold text-[#1B1B3A] flex items-center gap-1.5">
                <span className="w-4 h-4 rounded bg-red-600 text-white text-[10px] flex items-center justify-center font-bold">
                  2
                </span>
                <span>เลือกระดับความเผ็ด</span>
              </label>
              <span className="text-[10px] text-slate-500">เลือก 1 ระดับ</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {SPICE_LEVELS.map((spice) => {
                const isSelected = selectedSpice.id === spice.id;
                return (
                  <button
                    key={spice.id}
                    type="button"
                    id={`spice-opt-${spice.id}`}
                    onClick={() => setSelectedSpice(spice)}
                    className={`p-2 rounded-lg border text-center transition-all cursor-pointer ${
                      isSelected
                        ? 'border-red-600 bg-red-600 text-white shadow-xs'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <div className="font-bold text-xs flex items-center justify-center gap-1">
                      {spice.name}
                      {spice.level > 0 && (
                        <Flame
                          className={`w-3 h-3 ${
                            isSelected ? 'text-amber-300' : 'text-red-500'
                          }`}
                        />
                      )}
                    </div>
                    <div
                      className={`text-[9px] mt-0.2 ${
                        isSelected ? 'text-red-100' : 'text-slate-500'
                      }`}
                    >
                      {spice.description.slice(0, 14)}...
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Add-on Menu Items / เครื่องเคียง & หมวดหมู่อาหารต่างๆ (เลือกได้หลายหมวดหมู่) */}
          <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-2.5 shadow-2xs">
            <div className="flex items-center justify-between">
              <label className="text-xs sm:text-sm font-bold text-[#1B1B3A] flex items-center gap-1.5">
                <span className="w-4 h-4 rounded bg-[#1B1B3A] text-white text-[10px] flex items-center justify-center font-bold">
                  3
                </span>
                <span>สั่งเมนูเพิ่ม / ทานคู่ (เลือกได้หลายหมวดหมู่)</span>
              </label>
              {totalSelectedAddonCount > 0 ? (
                <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full border border-red-100">
                  เลือกแล้ว {totalSelectedAddonCount} รายการ (+{sidesTotal} ฿)
                </span>
              ) : (
                <span className="text-[10px] text-slate-500">เลือกหรือไม่ก็ได้</span>
              )}
            </div>

            {/* Category Filter Tabs */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 custom-scrollbar">
              {addonCategories.map((cat) => {
                const isCatActive = activeAddonCategory === cat.id;
                const catSelectedCount: number = cat.items.reduce(
                  (sum: number, it) => sum + (Number(selectedSides[it.id]) || 0),
                  0
                );
                return (
                  <button
                    key={cat.id}
                    type="button"
                    id={`addon-cat-btn-${cat.id}`}
                    onClick={() => setActiveAddonCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 transition-all flex items-center gap-1 cursor-pointer ${
                      isCatActive
                        ? 'bg-red-600 text-white shadow-2xs'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.name}</span>
                    {catSelectedCount > 0 && (
                      <span
                        className={`text-[9px] px-1 rounded-full font-bold ${
                          isCatActive ? 'bg-white text-red-600' : 'bg-red-600 text-white'
                        }`}
                      >
                        {catSelectedCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Items in Active Category */}
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
              {activeCategoryData.items.map((side) => {
                const count = selectedSides[side.id] || 0;
                return (
                  <div
                    key={side.id}
                    id={`addon-item-${side.id}`}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <img
                        src={side.image}
                        alt={side.name}
                        className="w-10 h-10 rounded-lg object-cover shrink-0 border border-slate-200"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-slate-900 truncate">
                          {side.name}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate max-w-[200px]">
                          {side.description}
                        </div>
                        <div className="text-[11px] text-red-600 font-bold">+{side.price} ฿</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {count > 0 ? (
                        <div className="flex items-center gap-1 bg-white rounded-lg border border-red-200 px-1 py-0.5 shadow-2xs">
                          <button
                            type="button"
                            onClick={() => handleSideToggle(side.id, -1)}
                            className="p-0.5 rounded hover:bg-slate-100 text-slate-700 cursor-pointer"
                            aria-label={`Decrease ${side.name}`}
                          >
                            <Minus className="w-3 h-3 text-red-600" />
                          </button>
                          <span className="font-bold text-xs px-1 min-w-[16px] text-center text-slate-900">
                            {count}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleSideToggle(side.id, 1)}
                            className="p-0.5 rounded hover:bg-slate-100 text-slate-700 cursor-pointer"
                            aria-label={`Increase ${side.name}`}
                          >
                            <Plus className="w-3 h-3 text-red-600" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSideToggle(side.id, 1)}
                          className="px-2.5 py-1 text-xs font-bold rounded-lg bg-white border border-slate-300 hover:border-red-500 hover:text-red-600 text-slate-700 transition-colors shadow-2xs cursor-pointer"
                        >
                          + เพิ่ม
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Currently Selected Extras Summary Chips */}
            {totalSelectedAddonCount > 0 && (
              <div className="pt-2 border-t border-slate-100">
                <div className="text-[11px] font-bold text-slate-700 mb-1 flex items-center justify-between">
                  <span>รายการที่สั่งเพิ่ม ({totalSelectedAddonCount} ชิ้น):</span>
                  <button
                    type="button"
                    onClick={() => setSelectedSides({})}
                    className="text-[10px] text-red-600 hover:underline cursor-pointer"
                  >
                    ล้างรายการเพิ่มทั้งหมด
                  </button>
                </div>
                <div className="flex flex-wrap gap-1">
                  {Object.entries(selectedSides).map(([sId, cnt]) => {
                    const itemData = allAddonItemsMap.get(sId);
                    if (!itemData) return null;
                    return (
                      <span
                        key={sId}
                        className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-50 border border-red-200 rounded-full text-[10px] text-red-800 font-medium"
                      >
                        <span>{itemData.name}</span>
                        <span className="font-bold text-red-600">x{cnt}</span>
                        <button
                          type="button"
                          onClick={() => handleSideToggle(sId, -cnt)}
                          className="hover:text-red-900 ml-0.5 cursor-pointer"
                        >
                          ✕
                        </button>
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Step 4: Allergens & Excluded Ingredients (หมวดไม่รับวัตถุดิบบางอย่าง / แพ้อาหาร - อยู่ด้านล่างสุด) */}
          <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200/90 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs sm:text-sm font-bold text-[#1B1B3A] flex items-center gap-1.5">
                <span className="w-4 h-4 rounded bg-amber-600 text-white text-[10px] flex items-center justify-center font-bold">
                  4
                </span>
                <span>ระบุวัตถุดิบที่ไม่รับ / แพ้อาหาร (เลือกได้หลายอย่าง)</span>
              </label>
              <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-300">
                🛡️ หมวดแพ้อาหาร
              </span>
            </div>
            <p className="text-[11px] text-amber-900 flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>กดเลือกวัตถุดิบที่ <b>ไม่ต้องการใส่</b> สำหรับท่านที่แพ้สัตว์ทะเลบางชนิด</span>
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 pt-1">
              {SEAFOOD_EXCLUSION_OPTIONS.map((ex) => {
                const isExcluded = excludedIngredients.includes(ex.name);
                return (
                  <button
                    key={ex.id}
                    type="button"
                    id={`excl-btn-${ex.id}`}
                    onClick={() => toggleExcludedIngredient(ex.name)}
                    className={`p-2 rounded-lg border text-left text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      isExcluded
                        ? 'bg-red-600 text-white border-red-700 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span className="text-sm">{ex.icon}</span>
                    <span className="truncate">{ex.name}</span>
                    {isExcluded && (
                      <span className="ml-auto text-[10px] bg-red-800/60 px-1 rounded">ไม่ใส่</span>
                    )}
                  </button>
                );
              })}
            </div>

            {excludedIngredients.length > 0 && (
              <div className="text-[11px] text-red-700 bg-white/90 p-2 rounded-lg border border-red-200 flex items-center justify-between">
                <span>
                  🚫 <b>รายการที่ไม่ใส่:</b> {excludedIngredients.join(', ')}
                </span>
                <button
                  type="button"
                  onClick={() => setExcludedIngredients([])}
                  className="text-[10px] text-slate-500 hover:text-red-600 underline cursor-pointer"
                >
                  ล้างตัวเลือก
                </button>
              </div>
            )}
          </div>

          {/* Note to Kitchen */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              หมายเหตุเพิ่มเติมถึงร้าน (ถ้ามี)
            </label>
            <input
              type="text"
              id="order-custom-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="เช่น ไม่ใส่พริกไทยดำ, ขอถุงมือเพิ่ม 2 คู่, มีเด็กเล็กทานด้วย"
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-red-500 bg-white"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-3.5 bg-white border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Quantity selector */}
          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-start">
            <span className="text-xs font-bold text-slate-600">จำนวน:</span>
            <div className="flex items-center gap-1.5 bg-slate-50 rounded-lg border border-slate-200 p-0.5">
              <button
                type="button"
                id="btn-qty-minus"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="p-1 rounded hover:bg-slate-200 text-slate-700 disabled:opacity-30 cursor-pointer"
                disabled={quantity <= 1}
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span
                id="custom-modal-qty"
                className="font-extrabold text-xs sm:text-sm px-1.5 min-w-[20px] text-center"
              >
                {quantity}
              </span>
              <button
                type="button"
                id="btn-qty-plus"
                onClick={() => setQuantity(quantity + 1)}
                className="p-1 rounded hover:bg-slate-200 text-slate-700 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Add to Cart Submit Button */}
          <button
            id="btn-add-to-cart-submit"
            type="button"
            onClick={handleConfirm}
            className="w-full sm:w-auto flex-1 max-w-xs px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>ใส่ตะกร้า • {grandTotal.toLocaleString()} บาท</span>
          </button>
        </div>
      </div>
    </div>
  );
};

