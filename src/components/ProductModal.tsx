import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import { Package, X, CheckCircle2, AlertCircle, DollarSign, Tag, Palette } from 'lucide-react';

export const ProductModal: React.FC = () => {
  const {
    isProductModalOpen,
    productToEdit,
    closeProductModal,
    saveProductConfig,
    language,
  } = useShop();

  const [nameBn, setNameBn] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [category, setCategory] = useState<'poultry' | 'meat' | 'feed' | 'other'>('poultry');
  const [costPricePerKg, setCostPricePerKg] = useState('150');
  const [sellingPricePerKg, setSellingPricePerKg] = useState('200');
  const [color, setColor] = useState('blue');
  const [errorMessage, setErrorMessage] = useState('');

  const colorOptions = [
    { label: 'Blue', value: 'blue', bg: 'bg-blue-500' },
    { label: 'Emerald', value: 'emerald', bg: 'bg-emerald-500' },
    { label: 'Amber', value: 'amber', bg: 'bg-amber-500' },
    { label: 'Rose', value: 'rose', bg: 'bg-rose-500' },
    { label: 'Purple', value: 'purple', bg: 'bg-purple-500' },
    { label: 'Cyan', value: 'cyan', bg: 'bg-cyan-500' },
  ];

  useEffect(() => {
    if (isProductModalOpen) {
      if (productToEdit) {
        setNameBn(productToEdit.nameBn || '');
        setNameEn(productToEdit.nameEn || '');
        setCategory(productToEdit.category || 'poultry');
        setCostPricePerKg((productToEdit.defaultCostPricePerKg || 150).toString());
        setSellingPricePerKg((productToEdit.defaultSellingPricePerKg || 200).toString());
        setColor(productToEdit.color || 'blue');
      } else {
        setNameBn('');
        setNameEn('');
        setCategory('poultry');
        setCostPricePerKg('150');
        setSellingPricePerKg('200');
        setColor('emerald');
      }
      setErrorMessage('');
    }
  }, [isProductModalOpen, productToEdit]);

  if (!isProductModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameBn.trim() || !nameEn.trim()) {
      setErrorMessage(language === 'bn' ? 'অনুগ্রহ করে বাংলা ও ইংরেজি নাম উভয়ই লিখুন।' : 'Please enter Bengali & English product names.');
      return;
    }

    const costNum = parseFloat(costPricePerKg) || 0;
    const sellNum = parseFloat(sellingPricePerKg) || 0;

    saveProductConfig({
      id: productToEdit?.id,
      nameBn: nameBn.trim(),
      nameEn: nameEn.trim(),
      category,
      unit: 'kg',
      defaultCostPricePerKg: costNum,
      defaultSellingPricePerKg: sellNum,
      color,
      isActive: true,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-md rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {productToEdit
                  ? (language === 'bn' ? 'পণ্যের তথ্য ও রেট সম্পাদনা' : 'Edit Product')
                  : (language === 'bn' ? 'নতুন পণ্য / আইটেম যোগ করুন' : 'Add New Product Item')}
              </h3>
              <p className="text-[11px] text-slate-400">
                {language === 'bn' ? 'সুপার অ্যাডমিন অনুমতিতে নতুন মুরগি বা মাংস আইটেম সংরক্ষণ' : 'Manage shop items, buying rate & selling rate'}
              </p>
            </div>
          </div>
          <button onClick={closeProductModal} className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                {language === 'bn' ? 'পণ্যের নাম (বাংলা):' : 'Name (Bangla):'} <span className="text-blue-400">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="যেমন: সোনালী মুরগি"
                value={nameBn}
                onChange={(e) => {
                  setNameBn(e.target.value);
                  setErrorMessage('');
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:border-blue-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                {language === 'bn' ? 'পণ্যের নাম (English):' : 'Name (English):'} <span className="text-blue-400">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Sonali Chicken"
                value={nameEn}
                onChange={(e) => {
                  setNameEn(e.target.value);
                  setErrorMessage('');
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:border-blue-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center gap-1">
                <Tag className="w-3 h-3 text-slate-400" />
                <span>{language === 'bn' ? 'ক্যাটাগরি:' : 'Category:'}</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:border-blue-400 focus:outline-none"
              >
                <option value="poultry">পোল্ট্রি / মুরগি (Poultry)</option>
                <option value="meat">মাংস / অন্যান্য (Meat)</option>
                <option value="feed">ফিড / খাদ্য (Feed)</option>
                <option value="other">অন্যান্য (Other)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center gap-1">
                <Palette className="w-3 h-3 text-slate-400" />
                <span>{language === 'bn' ? 'থিম কালার:' : 'Color Theme:'}</span>
              </label>
              <div className="flex items-center gap-1.5 pt-1">
                {colorOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setColor(opt.value)}
                    className={`w-6 h-6 rounded-full ${opt.bg} transition-all ${
                      color === opt.value ? 'ring-2 ring-white scale-110' : 'opacity-60 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center gap-1">
                <DollarSign className="w-3 h-3 text-emerald-400" />
                <span>{language === 'bn' ? 'ডিফল্ট ক্রয় দর (৳/KG):' : 'Default Cost Rate:'}</span>
              </label>
              <input
                type="number"
                value={costPricePerKg}
                onChange={(e) => setCostPricePerKg(e.target.value)}
                placeholder="150"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-sm focus:border-blue-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center gap-1">
                <DollarSign className="w-3 h-3 text-blue-400" />
                <span>{language === 'bn' ? 'ডিফল্ট বিক্রয় দর (৳/KG):' : 'Default Selling Rate:'}</span>
              </label>
              <input
                type="number"
                value={sellingPricePerKg}
                onChange={(e) => setSellingPricePerKg(e.target.value)}
                placeholder="200"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-sm focus:border-blue-400 focus:outline-none"
              />
            </div>
          </div>

          {errorMessage && (
            <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Buttons */}
          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={closeProductModal}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
            >
              {language === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="flex-[2] py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-blue-950/50 cursor-pointer transition-all active:scale-[0.98]"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{language === 'bn' ? 'পণ্য সংরক্ষণ করুন' : 'Save Product'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
