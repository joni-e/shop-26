import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import { Building2, X, CheckCircle2, AlertCircle, Phone, MapPin, DollarSign } from 'lucide-react';

export const SupplierModal: React.FC = () => {
  const {
    isSupplierModalOpen,
    supplierToEdit,
    closeSupplierModal,
    saveSupplierProfile,
    language,
  } = useShop();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [farmName, setFarmName] = useState('');
  const [address, setAddress] = useState('');
  const [currentDue, setCurrentDue] = useState('0');
  const [currentAdvance, setCurrentAdvance] = useState('0');
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isSupplierModalOpen) {
      if (supplierToEdit) {
        setName(supplierToEdit.name || '');
        setPhone(supplierToEdit.phone || '');
        setFarmName(supplierToEdit.farmName || '');
        setAddress(supplierToEdit.address || '');
        setCurrentDue((supplierToEdit.currentDueToSupplier || 0).toString());
        setCurrentAdvance((supplierToEdit.currentAdvanceBalance || 0).toString());
        setNotes(supplierToEdit.notes || '');
      } else {
        setName('');
        setPhone('');
        setFarmName('');
        setAddress('');
        setCurrentDue('0');
        setCurrentAdvance('0');
        setNotes('');
      }
      setErrorMessage('');
    }
  }, [isSupplierModalOpen, supplierToEdit]);

  if (!isSupplierModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMessage(language === 'bn' ? 'অনুগ্রহ করে সাপ্লায়ারের নাম লিখুন।' : 'Please enter supplier name.');
      return;
    }

    saveSupplierProfile({
      id: supplierToEdit?.id,
      name: name.trim(),
      phone: phone.trim() || undefined,
      farmName: farmName.trim() || undefined,
      address: address.trim() || undefined,
      currentDueToSupplier: parseFloat(currentDue) || 0,
      currentAdvanceBalance: parseFloat(currentAdvance) || 0,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-md rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {supplierToEdit
                  ? (language === 'bn' ? 'সাপ্লায়ার তথ্য সম্পাদনা' : 'Edit Supplier')
                  : (language === 'bn' ? 'নতুন সাপ্লায়ার যোগ করুন' : 'Add New Supplier')}
              </h3>
              <p className="text-[11px] text-slate-400">
                {language === 'bn' ? 'মুরগির ফার্ম বা পাইকারি মহাজন তথ্য ও প্রারম্ভিক হিসাব' : 'Manage vendor details & starting due balance'}
              </p>
            </div>
          </div>
          <button onClick={closeSupplierModal} className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {language === 'bn' ? 'সাপ্লায়ার / মহাজনের নাম:' : 'Supplier Name:'} <span className="text-amber-400">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="যেমন: হাজী মঈনুল ইসলাম"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setErrorMessage('');
              }}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                {language === 'bn' ? 'ফার্ম / প্রতিষ্ঠানের নাম:' : 'Farm / Business:'}
              </label>
              <input
                type="text"
                placeholder="যেমন: মায়ের দোয়া পোল্ট্রি"
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center gap-1">
                <Phone className="w-3 h-3 text-slate-400" />
                <span>{language === 'bn' ? 'মোবাইল নম্বর:' : 'Phone Number:'}</span>
              </label>
              <input
                type="text"
                placeholder="017XXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-slate-400" />
                <span>{language === 'bn' ? 'ঠিকানা / এলাকা:' : 'Address / Area:'}</span>
              </label>
              <input
                type="text"
                placeholder="কালিগঞ্জ, গাজীপুর"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center gap-1">
                <DollarSign className="w-3 h-3 text-rose-400" />
                <span>{language === 'bn' ? 'প্রারম্ভিক বকেয়া (৳):' : 'Opening Due (৳):'}</span>
              </label>
              <input
                type="number"
                placeholder="0"
                value={currentDue}
                onChange={(e) => setCurrentDue(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-sm focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center gap-1">
                <DollarSign className="w-3 h-3 text-emerald-400" />
                <span>{language === 'bn' ? 'অগ্রিম টাকা জমা (৳):' : 'Advance Balance (৳):'}</span>
              </label>
              <input
                type="number"
                placeholder="0"
                value={currentAdvance}
                onChange={(e) => setCurrentAdvance(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-emerald-300 font-mono text-sm focus:border-emerald-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                {language === 'bn' ? 'নোট / বিবরণ:' : 'Notes / Remarks:'}
              </label>
              <input
                type="text"
                placeholder="সাপ্তাহিক পেমেন্ট শুক্রবার"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:border-amber-400 focus:outline-none"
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
              onClick={closeSupplierModal}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
            >
              {language === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="flex-[2] py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-amber-950/50 cursor-pointer transition-all active:scale-[0.98]"
            >
              <CheckCircle2 className="w-4 h-4 text-slate-950" />
              <span>{language === 'bn' ? 'সাপ্লায়ার সংরক্ষণ করুন' : 'Save Supplier'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
