import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { THEMES } from '../utils/storage';
import { Palette, Check, Volume2, VolumeX, Globe, Sparkles, RefreshCw } from 'lucide-react';
import { AppTheme } from '../types';

export const ThemeSelector: React.FC = () => {
  const { theme, setTheme, soundEnabled, setSoundEnabled, language, setLanguage, resetAllDataToDefault } = useShop();
  const [isOpen, setIsOpen] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  return (
    <>
      <div className="relative">
        <button
          id="theme-selector-btn"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 text-slate-200 text-xs font-medium transition-all shadow-sm active:scale-95"
          title="Change Theme & Settings"
        >
          <Palette className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden sm:inline">Theme</span>
        </button>

        {isOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            <div
              id="theme-dropdown-menu"
              className="absolute right-0 mt-2 w-72 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 shadow-2xl p-4 z-50 animate-in fade-in zoom-in-95 duration-150"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span className="text-sm font-semibold text-white">Gradient Themes</span>
                </div>
                <span className="text-[11px] text-slate-400">Custom Styling</span>
              </div>

              <div className="grid grid-cols-2 gap-2 my-3">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    id={`theme-option-${t.id}`}
                    onClick={() => {
                      setTheme(t.id as AppTheme);
                    }}
                    className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all ${
                      theme === t.id
                        ? 'bg-slate-800 border-amber-400/80 text-white shadow-md'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-3.5 h-3.5 rounded-full shadow-inner ${
                          t.id === 'emerald'
                            ? 'bg-emerald-500'
                            : t.id === 'sunset'
                            ? 'bg-amber-500'
                            : t.id === 'royal'
                            ? 'bg-indigo-500'
                            : t.id === 'crimson'
                            ? 'bg-rose-500'
                            : t.id === 'ocean'
                            ? 'bg-cyan-500'
                            : 'bg-yellow-400'
                        }`}
                      />
                      <span className="text-xs font-medium truncate">{t.name}</span>
                    </div>
                    {theme === t.id && <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                  </button>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-800/80 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-blue-400" /> Language / ভাষা
                  </span>
                  <div className="flex rounded-lg overflow-hidden border border-slate-700 bg-slate-950">
                    <button
                      onClick={() => setLanguage('bn')}
                      className={`px-2.5 py-1 text-xs font-medium ${
                        language === 'bn' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      বাংলা
                    </button>
                    <button
                      onClick={() => setLanguage('en')}
                      className={`px-2.5 py-1 text-xs font-medium ${
                        language === 'en' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      EN
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span className="flex items-center gap-1.5">
                    {soundEnabled ? (
                      <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                    )}
                    Sound / সাউন্ড
                  </span>
                  <button
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium border ${
                      soundEnabled
                        ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    {soundEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => setShowResetConfirm(true)}
                    className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 rounded-lg transition-colors"
                  >
                    <RefreshCw className="w-3 h-3" /> Reset Demo Data
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 p-6 rounded-2xl max-w-sm w-full space-y-4 shadow-2xl text-center">
            <h3 className="text-base font-bold text-white">Reset Application Data?</h3>
            <p className="text-xs text-slate-300">
              This will reload fresh realistic sample records for Local Chicken, White Chicken, Restocks, and PhonePe deductions.
            </p>
            <div className="flex gap-3 justify-end pt-2">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-medium hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  resetAllDataToDefault();
                  setShowResetConfirm(false);
                  setIsOpen(false);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-lg"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
