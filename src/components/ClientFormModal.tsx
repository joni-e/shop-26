import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import {
  X,
  User,
  Phone,
  MapPin,
  FileText,
  DollarSign,
  CheckCircle,
  AlertCircle,
  Users,
} from 'lucide-react';
import { ClientProfile } from '../types';

export const ClientFormModal: React.FC = () => {
  const { isClientModalOpen, closeClientModal, clientToEdit, saveClientProfile, language } = useShop();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [totalDue, setTotalDue] = useState('0');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isClientModalOpen) {
      if (clientToEdit) {
        setName(clientToEdit.name || '');
        setPhone(clientToEdit.phone || '');
        setAddress(clientToEdit.address || '');
        setNotes(clientToEdit.notes || '');
        setTotalDue(clientToEdit.totalDue ? String(clientToEdit.totalDue) : '0');
      } else {
        setName('');
        setPhone('');
        setAddress('');
        setNotes('');
        setTotalDue('0');
      }
      setErrorMsg('');
    }
  }, [isClientModalOpen, clientToEdit]);

  if (!isClientModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg(language === 'bn' ? 'গ্রাহকের নাম পূরণ করা আবশ্যক' : 'Client name is required');
      return;
    }

    saveClientProfile({
      id: clientToEdit ? clientToEdit.id : undefined,
      name: name.trim(),
      phone: phone.trim() || undefined,
      address: address.trim() || undefined,
      notes: notes.trim() || undefined,
      totalDue: parseFloat(totalDue) || 0,
      totalPurchases: clientToEdit ? clientToEdit.totalPurchases : 0,
    });

    closeClientModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        id="client-form-modal"
        className="w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                {clientToEdit
                  ? language === 'bn'
                    ? 'গ্রাহকের তথ্য পরিবর্তন'
                    : 'Edit Client Profile'
                  : language === 'bn'
                  ? 'নতুন গ্রাহক যুক্ত করুন'
                  : 'Add New Client'}
              </h2>
              <p className="text-xs text-slate-400">
                {language === 'bn' ? 'খাতা ও বাকি হিসাব সংরক্ষণের জন্য' : 'Maintain customer ledger & dues'}
              </p>
            </div>
          </div>
          <button
            id="close-client-modal-btn"
            onClick={closeClientModal}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-amber-400" />
              <span>{language === 'bn' ? 'গ্রাহক / দোকানের নাম:' : 'Client / Shop Name:'}</span>
              <span className="text-rose-400 font-bold">*</span>
            </label>
            <input
              id="client-name-input"
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setErrorMsg('');
              }}
              placeholder={language === 'bn' ? 'যেমন: রহিম ভাই / বিসমিল্লাহ হোটেল' : 'e.g. Rahim Brother'}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-amber-400 focus:outline-none"
              autoFocus
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              <span>{language === 'bn' ? 'মোবাইল নম্বর:' : 'Mobile Number:'}</span>
            </label>
            <input
              id="client-phone-input"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="যেমন: 017XXXXXXXX"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>{language === 'bn' ? 'ঠিকানা / দোকান অবস্থান:' : 'Address / Location:'}</span>
            </label>
            <input
              id="client-address-input"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={language === 'bn' ? 'যেমন: নিউ মার্কেট মোড়' : 'e.g. Main Market Road'}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5 text-rose-400" />
              <span>{language === 'bn' ? 'বর্তমান বকেয়া / প্রারম্ভিক বাকি (৳):' : 'Current / Initial Due (৳):'}</span>
            </label>
            <input
              id="client-due-input"
              type="number"
              min="0"
              step="any"
              value={totalDue}
              onChange={(e) => setTotalDue(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-sm font-bold text-rose-400 focus:border-rose-400 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>{language === 'bn' ? 'বিবরণ / নোট:' : 'Notes:'}</span>
            </label>
            <input
              id="client-notes-input"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={language === 'bn' ? 'যেমন: হোটেল কাস্টমার, প্রতি রবিবার বাকি শোধ করে' : 'Special notes'}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="pt-3">
            <button
              id="submit-client-btn"
              type="submit"
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-slate-950 font-extrabold text-sm shadow-lg shadow-amber-950/60 transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle className="w-4 h-4" />
              <span>{clientToEdit ? (language === 'bn' ? 'আপডেট করুন' : 'Update Client') : (language === 'bn' ? 'সংরক্ষণ করুন' : 'Save Client')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
