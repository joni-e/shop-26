import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import {
  ShieldAlert,
  Sparkles,
  Layers,
  X,
  Check,
  RotateCcw,
  Scale,
  AlertTriangle,
  BellRing,
  Info,
} from 'lucide-react';
import { DEFAULT_SAFETY_THRESHOLDS, formatWeight } from '../utils/storage';

export const SafetyThresholdModal: React.FC = () => {
  const {
    isSafetyThresholdModalOpen,
    closeSafetyThresholdModal,
    safetyThresholds,
    setSafetyThresholds,
    currentDaySummary,
    language,
  } = useShop();

  const [localInput, setLocalInput] = useState<string>(
    safetyThresholds.local_chicken.toString()
  );
  const [whiteInput, setWhiteInput] = useState<string>(
    safetyThresholds.white_chicken.toString()
  );

  // Sync state whenever modal opens or thresholds change
  useEffect(() => {
    if (isSafetyThresholdModalOpen) {
      setLocalInput(safetyThresholds.local_chicken.toString());
      setWhiteInput(safetyThresholds.white_chicken.toString());
    }
  }, [isSafetyThresholdModalOpen, safetyThresholds]);

  if (!isSafetyThresholdModalOpen) return null;

  const currentLocalKg = currentDaySummary.stocks.local_chicken?.currentStockKg ?? 0;
  const currentWhiteKg = currentDaySummary.stocks.white_chicken?.currentStockKg ?? 0;

  const parsedLocal = parseFloat(localInput) || 0;
  const parsedWhite = parseFloat(whiteInput) || 0;

  const isLocalLowPreview = currentLocalKg <= parsedLocal;
  const isWhiteLowPreview = currentWhiteKg <= parsedWhite;

  const handleStep = (
    field: 'local' | 'white',
    delta: number
  ) => {
    if (field === 'local') {
      const current = parseFloat(localInput) || 0;
      const next = Math.max(0.5, Math.round((current + delta) * 10) / 10);
      setLocalInput(next.toString());
    } else {
      const current = parseFloat(whiteInput) || 0;
      const next = Math.max(0.5, Math.round((current + delta) * 10) / 10);
      setWhiteInput(next.toString());
    }
  };

  const handleResetDefaults = () => {
    setLocalInput(DEFAULT_SAFETY_THRESHOLDS.local_chicken.toString());
    setWhiteInput(DEFAULT_SAFETY_THRESHOLDS.white_chicken.toString());
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const localVal = Math.max(0.5, parseFloat(localInput) || DEFAULT_SAFETY_THRESHOLDS.local_chicken);
    const whiteVal = Math.max(0.5, parseFloat(whiteInput) || DEFAULT_SAFETY_THRESHOLDS.white_chicken);

    setSafetyThresholds({
      local_chicken: localVal,
      white_chicken: whiteVal,
    });
    closeSafetyThresholdModal();
  };

  return (
    <div
      id="safety-threshold-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        id="safety-threshold-modal-container"
        className="relative w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-gradient-to-r from-amber-500/10 via-rose-500/10 to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <BellRing className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <span>{language === 'bn' ? 'মজুত নিরাপত্তা সীমা (Safety Stock)' : 'Safety Stock Thresholds'}</span>
              </h3>
              <p className="text-xs text-slate-400">
                {language === 'bn'
                  ? 'স্টক এই সীমার নিচে নামলে স্বয়ংক্রিয় নোটিফিকেশন দেবে'
                  : 'Automated notification triggers when inventory falls below threshold'}
              </p>
            </div>
          </div>
          <button
            id="close-safety-modal-btn"
            onClick={closeSafetyThresholdModal}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-5 space-y-5">
          {/* Info Banner */}
          <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300">
            <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p>
              {language === 'bn'
                ? 'দোকানের মুরগির অবশিষ্ট ওজন এই কনফিগার করা ন্যূনতম সীমার নিচে পৌঁছালে ড্যাশবোর্ডে লাল/হলুদ সতর্কবার্তা ও চালান তোলার লিংক দেখা যাবে।'
                : 'When remaining stock drops below your configured thresholds, the dashboard highlights live shortage alerts with quick restock triggers.'}
            </p>
          </div>

          {/* 1. Local Chicken Threshold */}
          <div className="p-4 rounded-2xl bg-slate-950/90 border border-emerald-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">
                    {language === 'bn' ? 'লোকাল মুরগি (Local Chicken)' : 'Local Chicken'}
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    {language === 'bn' ? 'বর্তমান অবশিষ্ট:' : 'Current Stock:'}{' '}
                    <strong className={isLocalLowPreview ? 'text-rose-400' : 'text-emerald-400'}>
                      {formatWeight(currentLocalKg)}
                    </strong>
                  </span>
                </div>
              </div>

              {isLocalLowPreview ? (
                <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  <AlertTriangle className="w-3 h-3" />
                  {language === 'bn' ? 'সীমার নিচে' : 'Below Safety Min'}
                </span>
              ) : (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                  {language === 'bn' ? 'পর্যাপ্ত' : 'Adequate'}
                </span>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                {language === 'bn' ? 'ন্যূনতম সতর্কতা থ্রেশহোল্ড (কেজি):' : 'Minimum Safety Threshold (KG):'}
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    id="local-chicken-threshold-input"
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="500"
                    value={localInput}
                    onChange={(e) => setLocalInput(e.target.value)}
                    className="w-full pl-3 pr-10 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-bold text-base focus:border-emerald-400 focus:outline-none"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-semibold">
                    KG
                  </span>
                </div>

                {/* Quick Step Buttons */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleStep('local', -5)}
                    className="px-2 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                    title="-5 kg"
                  >
                    -5
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep('local', -1)}
                    className="px-2 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                    title="-1 kg"
                  >
                    -1
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep('local', +1)}
                    className="px-2 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                    title="+1 kg"
                  >
                    +1
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep('local', +5)}
                    className="px-2 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                    title="+5 kg"
                  >
                    +5
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 2. White Chicken Threshold */}
          <div className="p-4 rounded-2xl bg-slate-950/90 border border-blue-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">
                    {language === 'bn' ? 'সাদা মুরগি - ব্রয়লার (White Chicken)' : 'White Chicken (Broiler)'}
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    {language === 'bn' ? 'বর্তমান অবশিষ্ট:' : 'Current Stock:'}{' '}
                    <strong className={isWhiteLowPreview ? 'text-rose-400' : 'text-blue-400'}>
                      {formatWeight(currentWhiteKg)}
                    </strong>
                  </span>
                </div>
              </div>

              {isWhiteLowPreview ? (
                <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  <AlertTriangle className="w-3 h-3" />
                  {language === 'bn' ? 'সীমার নিচে' : 'Below Safety Min'}
                </span>
              ) : (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20">
                  {language === 'bn' ? 'পর্যাপ্ত' : 'Adequate'}
                </span>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                {language === 'bn' ? 'ন্যূনতম সতর্কতা থ্রেশহোল্ড (কেজি):' : 'Minimum Safety Threshold (KG):'}
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    id="white-chicken-threshold-input"
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="1000"
                    value={whiteInput}
                    onChange={(e) => setWhiteInput(e.target.value)}
                    className="w-full pl-3 pr-10 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-bold text-base focus:border-blue-400 focus:outline-none"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-semibold">
                    KG
                  </span>
                </div>

                {/* Quick Step Buttons */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleStep('white', -5)}
                    className="px-2 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                    title="-5 kg"
                  >
                    -5
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep('white', -1)}
                    className="px-2 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                    title="-1 kg"
                  >
                    -1
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep('white', +1)}
                    className="px-2 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                    title="+1 kg"
                  >
                    +1
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep('white', +5)}
                    className="px-2 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                    title="+5 kg"
                  >
                    +5
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-xs font-medium transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'ডিফল্ট মান (১০ ও ২৫ কেজি)' : 'Reset Defaults'}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={closeSafetyThresholdModal}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-all"
              >
                {language === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                id="save-safety-thresholds-btn"
                type="submit"
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-amber-950/40 transition-transform active:scale-95 cursor-pointer"
              >
                <Check className="w-4 h-4 text-slate-950 stroke-[2.5]" />
                <span>{language === 'bn' ? 'সংরক্ষণ করুন' : 'Save Thresholds'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
