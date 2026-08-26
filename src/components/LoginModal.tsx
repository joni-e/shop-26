import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  ShieldCheck,
  Lock,
  User,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles,
  Fingerprint,
  RotateCcw,
  Check,
  ChevronRight,
  Shield,
} from 'lucide-react';
import { sound } from '../utils/audio';
import { UserAccount } from '../types';

export const LoginModal: React.FC = () => {
  const { loginModalOpen, closeLoginModal, loginWithPasswordOrPin, currentUser, users } = useAuth();
  const [loginMode, setLoginMode] = useState<'pin' | 'password'>('pin');
  const [selectedUser, setSelectedUser] = useState<UserAccount | null>(null);
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [secret, setSecret] = useState('');
  const [pinDigits, setPinDigits] = useState<string[]>([]);
  const [showSecret, setShowSecret] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(true);

  // Prevent background and page right-side scrollbar while login modal is open
  useEffect(() => {
    if (loginModalOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [loginModalOpen]);

  // Set default selected user without any auto-filled PIN or password
  useEffect(() => {
    if (loginModalOpen && users.length > 0) {
      if (!selectedUser) {
        const defaultAdmin = users.find((u) => u.role === 'super_admin') || users[0];
        setSelectedUser(defaultAdmin);
        setUsernameOrEmail(defaultAdmin.username);
      }
      // Strictly clear any residual PIN or password
      setSecret('');
      setPinDigits([]);
      setErrorMessage(null);
      setSuccessMessage(null);
    }
  }, [loginModalOpen, users]);

  // Keyboard shortcut listener for numpad and digits
  useEffect(() => {
    if (!loginModalOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (loginMode === 'pin') {
        if (/^[0-9]$/.test(e.key)) {
          handlePinPress(e.key);
        } else if (e.key === 'Backspace') {
          handlePinBackspace();
        } else if (e.key === 'Escape' && currentUser) {
          closeLoginModal();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [loginModalOpen, loginMode, pinDigits, usernameOrEmail, currentUser]);

  if (!loginModalOpen) return null;

  const handlePinPress = (digit: string) => {
    sound.playClick();
    if (pinDigits.length >= 6) return;
    const newDigits = [...pinDigits, digit];
    setPinDigits(newDigits);
    setErrorMessage(null);

    // Auto trigger verification once 4 digits are manually pressed
    if (newDigits.length === 4) {
      const enteredPin = newDigits.join('');
      const targetIdentifier = selectedUser ? selectedUser.username : usernameOrEmail;
      setTimeout(() => {
        executeLogin(targetIdentifier, enteredPin);
      }, 150);
    }
  };

  const handlePinBackspace = () => {
    sound.playClick();
    setPinDigits((prev) => prev.slice(0, -1));
  };

  const handlePinClear = () => {
    sound.playClick();
    setPinDigits([]);
  };

  const executeLogin = (userIdentifier: string, authSecret: string) => {
    setErrorMessage(null);
    setSuccessMessage(null);

    const res = loginWithPasswordOrPin(userIdentifier, authSecret);
    if (res.success) {
      setSuccessMessage(res.message);
      setTimeout(() => {
        setSuccessMessage(null);
        setPinDigits([]);
        setSecret('');
      }, 900);
    } else {
      setErrorMessage(res.message);
      setPinDigits([]);
      setSecret('');
    }
  };

  const handleSubmitPassword = (e: React.FormEvent) => {
    e.preventDefault();
    const targetUser = usernameOrEmail.trim();
    if (!targetUser || !secret.trim()) {
      setErrorMessage('অনুগ্রহ করে ইউজারনেম এবং পাসওয়ার্ড লিখুন।');
      return;
    }
    executeLogin(targetUser, secret);
  };

  const handleSelectUser = (user: UserAccount) => {
    sound.playClick();
    setSelectedUser(user);
    setUsernameOrEmail(user.username);
    setSecret('');
    setPinDigits([]);
    setErrorMessage(null);
  };

  return (
    <div
      id="login-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-xl overflow-hidden select-none animate-in fade-in duration-200"
    >
      {/* Background ambient lighting orbs for modern glass depth */}
      <div className="absolute w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -top-20 -left-20" />
      <div className="absolute w-96 h-96 bg-orange-600/10 rounded-full blur-3xl pointer-events-none -bottom-20 -right-20" />

      {/* Main Login Card - Compact, strictly no vertical/horizontal scrollbar */}
      <div
        id="login-auth-modal"
        className="w-full max-w-[420px] rounded-3xl glass-panel overflow-hidden flex flex-col shadow-[0_20px_60px_-15px_rgba(0,0,0,0.85)] relative z-10 border border-white/15 max-h-[96vh]"
      >
        {/* Sleek Top Brand Header */}
        <div className="relative px-5 py-3.5 bg-gradient-to-r from-amber-500/20 via-orange-500/10 to-slate-900/50 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-slate-950 shadow-md shadow-amber-500/25 ring-1 ring-white/30 shrink-0">
              <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-white tracking-tight">
                  নিরাপদ লগইন হাব
                </h3>
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live Node
                </span>
              </div>
              <p className="text-[11px] text-amber-300 font-bold">
                SAHA CHICKEN SHOP 🐥 (সাহা চিকেন সপ 🐥)
              </p>
            </div>
          </div>

          {currentUser && (
            <button
              onClick={closeLoginModal}
              className="w-7 h-7 rounded-full bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer transition-colors border border-white/10"
              title="বন্ধ করুন"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* User Account Selection Grid */}
        <div className="px-4 py-3 bg-slate-950/40 border-b border-white/5 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
            <span className="flex items-center gap-1.5 text-amber-400">
              <Sparkles className="w-3 h-3" />
              অ্যাকাউন্ট নির্বাচন করুন
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              পিন বা পাসওয়ার্ড দিন
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {users.slice(0, 3).map((u) => {
              const isSelected = selectedUser?.id === u.id;
              const roleIcon = u.role === 'super_admin' ? '👑' : u.role === 'manager' ? '💼' : '🏪';
              const roleLabel = u.role === 'super_admin' ? 'Super Admin' : u.role === 'manager' ? 'Manager' : 'Cashier';

              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleSelectUser(u)}
                  className={`p-2 rounded-2xl border flex flex-col items-center justify-center text-center transition-all cursor-pointer relative overflow-hidden ${
                    isSelected
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-md shadow-amber-500/20 ring-1 ring-amber-400/50'
                      : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full bg-gradient-to-tr ${
                      u.avatarColor || 'from-amber-400 to-orange-500'
                    } text-slate-950 flex items-center justify-center mb-1 font-black text-[10px] shadow-sm`}
                  >
                    {roleIcon}
                  </div>
                  <span className="text-[11px] font-bold leading-tight text-white truncate max-w-full">
                    {u.name.split(' ')[0]}
                  </span>
                  <span className="text-[9px] text-amber-300/80 font-mono">
                    {roleLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mode Selector Tabs (PIN Pad vs Password) */}
        <div className="px-5 pt-3 pb-1 flex gap-2">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setLoginMode('pin');
              setErrorMessage(null);
            }}
            className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              loginMode === 'pin'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/30'
                : 'glass-btn text-slate-400 hover:text-white'
            }`}
          >
            <Fingerprint className="w-3.5 h-3.5" />
            <span>দ্রুত PIN কোড</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setLoginMode('password');
              setErrorMessage(null);
            }}
            className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              loginMode === 'password'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/30'
                : 'glass-btn text-slate-400 hover:text-white'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>পাসওয়ার্ড লগইন</span>
          </button>
        </div>

        {/* Form Body / Keypad */}
        <div className="p-5 pt-2 space-y-3">
          {errorMessage && (
            <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2 shadow-sm animate-in fade-in duration-150">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span className="font-semibold">{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2 shadow-sm animate-in fade-in duration-150">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span className="font-semibold">{successMessage}</span>
            </div>
          )}

          {loginMode === 'pin' ? (
            /* PIN KEYPAD MODE */
            <div className="space-y-2.5">
              <div className="text-center">
                <p className="text-[11px] text-slate-300 font-medium flex items-center justify-center gap-1">
                  <span className="text-amber-400 font-bold">{selectedUser?.name || 'অ্যাকাউন্ট'}</span>
                  <span>এর ৪-সংখ্যার PIN দিন:</span>
                </p>

                {/* Glowing PIN Dots Indicator */}
                <div className="flex items-center justify-center gap-3 my-2">
                  {[0, 1, 2, 3].map((index) => {
                    const isFilled = pinDigits.length > index;
                    return (
                      <div
                        key={index}
                        className={`w-3.5 h-3.5 rounded-full border transition-all duration-200 ${
                          isFilled
                            ? 'bg-amber-400 border-amber-300 scale-110 shadow-[0_0_12px_rgba(251,191,36,0.9)]'
                            : 'bg-white/10 border-white/20'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Glass Tactile Numpad */}
              <div className="grid grid-cols-3 gap-2 max-w-[260px] mx-auto">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    onClick={() => handlePinPress(digit)}
                    className="h-11 rounded-2xl glass-btn text-white text-lg font-black hover:bg-white/15 active:scale-95 transition-all flex items-center justify-center cursor-pointer border border-white/10 shadow-sm hover:border-amber-400/40"
                  >
                    {digit}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={handlePinClear}
                  className="h-11 rounded-2xl glass-btn text-slate-400 hover:text-white text-xs font-bold hover:bg-white/15 active:scale-95 transition-all flex items-center justify-center cursor-pointer border border-white/10"
                  title="সম্পূর্ণ মুছুন"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handlePinPress('0')}
                  className="h-11 rounded-2xl glass-btn text-white text-lg font-black hover:bg-white/15 active:scale-95 transition-all flex items-center justify-center cursor-pointer border border-white/10 shadow-sm hover:border-amber-400/40"
                >
                  0
                </button>

                <button
                  type="button"
                  onClick={handlePinBackspace}
                  className="h-11 rounded-2xl glass-btn text-rose-300 hover:text-rose-200 text-xs font-bold hover:bg-rose-500/20 active:scale-95 transition-all flex items-center justify-center cursor-pointer border border-white/10"
                  title="ব্যাকস্পেস"
                >
                  ⌫
                </button>
              </div>
            </div>
          ) : (
            /* PASSWORD / USERNAME FORM MODE */
            <form onSubmit={handleSubmitPassword} className="space-y-3" autoComplete="off">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1 flex items-center gap-1.5">
                  <User className="w-3 h-3 text-amber-400" />
                  <span>ইউজারনেম বা আইডি (Username)</span>
                </label>
                <input
                  id="login-username-input"
                  type="text"
                  value={usernameOrEmail}
                  onChange={(e) => setUsernameOrEmail(e.target.value)}
                  placeholder="e.g. jonisaha"
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  autoComplete="off"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1 flex items-center gap-1.5">
                  <KeyRound className="w-3 h-3 text-amber-400" />
                  <span>পাসওয়ার্ড (Password)</span>
                </label>
                <div className="relative">
                  <input
                    id="login-password-input"
                    type={showSecret ? 'text' : 'password'}
                    value={secret}
                    onChange={(e) => setSecret(e.target.value)}
                    placeholder="পাসওয়ার্ড লিখুন"
                    className="w-full px-3 py-2 pr-9 rounded-xl glass-input text-xs font-mono"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecret(!showSecret)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer p-1"
                  >
                    {showSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <button
                id="login-submit-btn"
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-xs shadow-md shadow-amber-500/25 transition-all active:scale-98 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>লগইন করুন (Access Dashboard)</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}

          {/* Session Footer */}
          <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-300">
            <label className="flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-3.5 h-3.5 rounded text-amber-500 focus:ring-amber-400 bg-slate-900 border-white/20 accent-amber-500 cursor-pointer"
              />
              <span className="text-slate-300">সেশন মনে রাখুন</span>
            </label>
            <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
              <Shield className="w-3 h-3" />
              Secure 256-bit
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};



