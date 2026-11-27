import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Pizza,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { UserProfile } from '../types';
import { BRAND_ASSETS } from '../data/menuData';
import { ImageWithFallback } from './ImageWithFallback';

interface AuthProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onSignIn: (updatedUser: UserProfile) => void;
  onSignOut: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export const AuthProfileModal: React.FC<AuthProfileModalProps> = ({
  isOpen,
  onClose,
  user,
  onSignIn,
  onSignOut,
  isDark,
  onToggleTheme,
}) => {
  const [authMethod, setAuthMethod] = useState<'phone' | 'email'>('phone');
  const [phoneInput, setPhoneInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const formatPhone = (raw: string) => {
    let digits = raw.replace(/\D/g, '');
    if (digits.length > 10) digits = digits.slice(0, 10);
    if (digits.length > 5) {
      return `${digits.slice(0, 5)} ${digits.slice(5)}`;
    }
    return digits;
  };

  const handleRequestOtp = () => {
    setErrorMsg('');
    if (authMethod === 'phone') {
      const digits = phoneInput.replace(/\D/g, '');
      if (digits.length < 10) {
        setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
        return;
      }
      setSending(true);
      setTimeout(() => {
        setSending(false);
        setOtpStep(true);
      }, 650);
    } else {
      if (!emailInput.includes('@')) {
        setErrorMsg('Please enter a valid email address.');
        return;
      }
      onSignIn({
        ...user,
        signedIn: true,
        isGuest: false,
        name: emailInput.split('@')[0] || 'Pizza Lover',
        email: emailInput,
      });
      onClose();
    }
  };

  const handleVerifyOtp = () => {
    if (otpCode.trim().length < 4) {
      setErrorMsg('Enter the 6-digit verification code (e.g. 482910).');
      return;
    }
    onSignIn({
      ...user,
      signedIn: true,
      isGuest: false,
      phone: `+91 ${phoneInput}`,
    });
    setOtpStep(false);
    setOtpCode('');
    onClose();
  };

  const handleProviderSignIn = (providerName: string) => {
    onSignIn({
      ...user,
      signedIn: true,
      isGuest: false,
      name: providerName === 'Google' ? 'Aarav Sharma' : 'Aarav S.',
      email: 'aarav.sharma@example.in',
    });
    onClose();
  };

  const handleContinueAsGuest = () => {
    onSignIn({
      ...user,
      signedIn: false,
      isGuest: true,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-[#f9f9ff] dark:bg-[#0f131d] border-t sm:border border-black/10 dark:border-[#2A3347] rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="sticky top-0 z-10 bg-[#f9f9ff]/95 dark:bg-[#0f131d]/95 backdrop-blur-md px-4 h-14 flex items-center justify-between border-b border-black/5 dark:border-[#1E293B]">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-10 h-10 flex items-center justify-center rounded-full text-[#141b2b] dark:text-[#f8fafc] hover:bg-[#f1f3ff] dark:hover:bg-[#171B26]"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6">
              <ImageWithFallback
                src={isDark ? BRAND_ASSETS.logoDark : BRAND_ASSETS.logoLight}
                alt="Domino's"
                className="w-6 h-6 object-contain"
              />
            </div>
            <span className="font-bold text-base text-[#004b6e] dark:text-[#8cceff]">
              Domino&apos;s
            </span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg('Support is available 24/7 at 1-800-DOMINOS.')}
            className="text-xs font-semibold text-[#004b6e] dark:text-[#8cceff] px-2 py-1 rounded hover:underline"
          >
            Help
          </button>
        </div>

        <div className="px-4 py-5 flex flex-col gap-5">
          {user.signedIn ? (
            /* Signed-In Account Overview */
            <div className="flex flex-col gap-4">
              <div className="bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#2A3347] rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
                <div className="w-14 h-14 rounded-full overflow-hidden ring-2 ring-[#c9e6ff] dark:ring-[#8cceff]/40 shrink-0">
                  <ImageWithFallback
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-bold text-[#141b2b] dark:text-[#f8fafc] truncate">
                    {user.name}
                  </h2>
                  <p className="text-xs text-[#40484e] dark:text-[#94a3b8] truncate">
                    {user.phone} · {user.email}
                  </p>
                </div>
              </div>

              {/* Domino's Rewards Card */}
              <div className="bg-gradient-to-r from-[#f1f3ff] via-[#e9edff] to-[#e1e8fd] dark:from-[#171B26] dark:via-[#1E2433] dark:to-[#1E293B] border border-transparent dark:border-[#2A3347] p-4 rounded-xl flex items-center gap-3 shadow-sm">
                <div className="w-11 h-11 rounded-full bg-[#bb0027] dark:bg-[#E31837] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Pizza className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#bb0027] dark:text-[#ff6b81]">
                      Domino&apos;s Rewards
                    </span>
                    <span className="text-[11px] font-bold text-[#006c47] dark:text-emerald-400">
                      · {user.rewardsPoints} / 60 pts
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#141b2b] dark:text-[#f8fafc] mt-0.5">
                    20 pts away from a FREE Medium Pizza!
                  </p>
                  <div className="w-full h-2 bg-white/80 dark:bg-[#0B0F19] rounded-full mt-2 overflow-hidden">
                    <div
                      className="h-full bg-[#006c47] dark:bg-emerald-400 rounded-full"
                      style={{ width: `${Math.min(100, (user.rewardsPoints / 60) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Theme preference quick switch */}
              <div className="bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#2A3347] rounded-xl p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-[#141b2b] dark:text-[#f8fafc]">
                    Appearance
                  </p>
                  <p className="text-xs text-[#40484e] dark:text-[#94a3b8]">
                    Currently using {isDark ? 'Dark' : 'Light'} mode
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="px-3.5 py-2 rounded-full bg-[#e1e8fd] dark:bg-[#1E293B] text-[#004b6e] dark:text-[#8cceff] text-xs font-bold"
                >
                  Switch to {isDark ? 'Light' : 'Dark'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onSignOut();
                }}
                className="w-full min-h-[46px] rounded-full bg-[#ffdad6] dark:bg-[#3b1219] text-[#93000a] dark:text-[#ffb3b1] font-bold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            /* Login & Sign In View */
            <>
              <div className="flex flex-col items-center text-center gap-2">
                <div className="w-16 h-16 rounded-full bg-[#e9edff] dark:bg-[#171B26] border border-transparent dark:border-[#2A3347] flex items-center justify-center p-3 shadow-sm">
                  <ImageWithFallback
                    src={BRAND_ASSETS.logoDark}
                    alt="Domino's Pizza"
                    className="w-full h-full object-contain"
                  />
                </div>
                <h2 className="text-xl font-bold text-[#141b2b] dark:text-[#f8fafc] mt-1">
                  Craving Hot &amp; Fresh Pizza?
                </h2>
                <p className="text-xs text-[#40484e] dark:text-[#94a3b8] max-w-xs leading-relaxed">
                  Log in or sign up to earn Domino&apos;s Pizza Perks, track orders in real-time, and unlock member-only deals.
                </p>

                {/* Domino's Rewards Delight Card */}
                <div className="w-full mt-2 bg-gradient-to-r from-[#f1f3ff] via-[#e9edff] to-[#e1e8fd] dark:from-[#171B26] dark:via-[#1E2433] dark:to-[#1E293B] border border-transparent dark:border-[#2A3347] p-3 rounded-xl flex items-center gap-3 shadow-sm text-left">
                  <div className="w-10 h-10 rounded-full bg-[#bb0027] dark:bg-[#E31837] text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Pizza className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold uppercase text-[#bb0027] dark:text-[#ff6b81] tracking-wider">
                        Domino&apos;s Rewards
                      </span>
                      <span className="text-[11px] font-bold text-[#bb0027] dark:text-[#ff6b81]">
                        · New Perk
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#141b2b] dark:text-[#f8fafc] truncate">
                      Earn 10 pts per order
                    </p>
                    <p className="text-xs text-[#40484e] dark:text-[#94a3b8]">
                      Unlock a FREE Medium 2-Topping at 60 pts!
                    </p>
                  </div>
                  <Star className="w-5 h-5 text-[#004b6e] dark:text-[#8cceff] shrink-0" />
                </div>
              </div>

              {/* Primary Phone OTP / Email Card */}
              <div className="bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#2A3347] p-4 rounded-xl shadow-sm flex flex-col gap-3.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="auth-primary-input"
                    className="text-sm font-semibold text-[#141b2b] dark:text-[#f8fafc]"
                  >
                    {authMethod === 'phone' ? 'Mobile Phone Number' : 'Email Address'}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMethod(authMethod === 'phone' ? 'email' : 'phone');
                      setOtpStep(false);
                      setErrorMsg('');
                    }}
                    className="text-xs text-[#004b6e] dark:text-[#8cceff] flex items-center gap-1 font-semibold hover:underline"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>
                      {authMethod === 'phone' ? 'Use Email instead' : 'Use Phone instead'}
                    </span>
                  </button>
                </div>

                {authMethod === 'phone' ? (
                  <>
                    <div className="flex gap-2">
                      <div className="min-h-[48px] px-3 bg-[#e9edff] dark:bg-[#1E293B] rounded-lg flex items-center gap-1.5 text-[#141b2b] dark:text-[#f8fafc] text-sm font-semibold">
                        <span>IN</span>
                        <span>+91</span>
                        <ChevronDown className="w-4 h-4 text-[#40484e] dark:text-[#94a3b8]" />
                      </div>
                      <input
                        id="auth-primary-input"
                        type="tel"
                        maxLength={11}
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(formatPhone(e.target.value))}
                        placeholder="98765 43210"
                        className="flex-1 min-h-[48px] px-4 bg-[#f1f3ff] dark:bg-[#0B0F19] border border-transparent dark:border-[#2A3347] rounded-lg text-[#141b2b] dark:text-[#f8fafc] text-base font-bold placeholder:text-[#70787f]/60 focus:outline-none focus:ring-2 focus:ring-[#006491] tabular-nums"
                      />
                    </div>

                    {otpStep ? (
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between text-xs text-[#006c47] dark:text-emerald-400 font-semibold">
                          <span className="flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" />
                            Code sent to {phoneInput}
                          </span>
                          <button
                            type="button"
                            onClick={() => setOtpStep(false)}
                            className="underline text-[#004b6e] dark:text-[#8cceff]"
                          >
                            Edit
                          </button>
                        </div>
                        <input
                          type="text"
                          maxLength={6}
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                          placeholder="Enter 6-digit code (e.g. 482910)"
                          className="w-full min-h-[48px] px-4 bg-[#f1f3ff] dark:bg-[#0B0F19] border border-transparent dark:border-[#2A3347] rounded-lg text-[#141b2b] dark:text-[#f8fafc] text-base font-bold tracking-widest text-center focus:outline-none focus:ring-2 focus:ring-[#006c47] tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={handleVerifyOtp}
                          className="w-full min-h-[48px] py-3 px-6 bg-[#006491] dark:bg-[#0078ae] text-white rounded-full font-bold text-sm shadow-sm active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                        >
                          <span>Verify &amp; Sign In</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <p className="text-xs text-[#40484e] dark:text-[#94a3b8] flex items-center gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5 text-[#004b6e] dark:text-[#8cceff]" />
                          <span>We&apos;ll send a 6-digit one-time code via SMS.</span>
                        </p>
                        <button
                          type="button"
                          onClick={handleRequestOtp}
                          disabled={sending}
                          className="w-full min-h-[48px] py-3 px-6 bg-[#006c47] hover:bg-[#005135] dark:bg-[#10b981] dark:hover:bg-[#059669] text-white dark:text-slate-950 rounded-full font-bold text-sm shadow-sm active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                        >
                          {sending ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Sending Code...</span>
                            </>
                          ) : (
                            <>
                              <span>Send Verification Code</span>
                              <ArrowRight className="w-4 h-4" />
                            </>
                          )}
                        </button>
                      </>
                    )}
                  </>
                ) : (
                  <div className="space-y-2.5">
                    <input
                      id="auth-primary-input"
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full min-h-[48px] px-4 bg-[#f1f3ff] dark:bg-[#0B0F19] border border-transparent dark:border-[#2A3347] rounded-lg text-[#141b2b] dark:text-[#f8fafc] text-sm font-semibold placeholder:text-[#70787f]/60 focus:outline-none focus:ring-2 focus:ring-[#006491]"
                    />
                    <input
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Password"
                      className="w-full min-h-[48px] px-4 bg-[#f1f3ff] dark:bg-[#0B0F19] border border-transparent dark:border-[#2A3347] rounded-lg text-[#141b2b] dark:text-[#f8fafc] text-sm font-semibold placeholder:text-[#70787f]/60 focus:outline-none focus:ring-2 focus:ring-[#006491]"
                    />
                    <button
                      type="button"
                      onClick={handleRequestOtp}
                      className="w-full min-h-[48px] py-3 px-6 bg-[#006c47] hover:bg-[#005135] dark:bg-[#10b981] dark:hover:bg-[#059669] text-white dark:text-slate-950 rounded-full font-bold text-sm shadow-sm active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                    >
                      <Lock className="w-4 h-4" />
                      <span>Sign In with Email</span>
                    </button>
                  </div>
                )}

                {errorMsg && (
                  <p className="text-xs font-semibold text-[#bb0027] dark:text-[#ffb3b1]">
                    {errorMsg}
                  </p>
                )}
              </div>

              {/* Divider */}
              <div className="relative flex items-center justify-center">
                <div className="w-full h-px bg-[#dce2f7] dark:bg-[#2A3347]" />
                <span className="absolute bg-[#f9f9ff] dark:bg-[#0f131d] px-3 text-[11px] font-bold uppercase tracking-wider text-[#70787f] dark:text-[#94a3b8]">
                  or continue with
                </span>
              </div>

              {/* Social Sign-In Buttons */}
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => handleProviderSignIn('Google')}
                  className="w-full min-h-[46px] px-4 bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#2A3347] rounded-full text-[#141b2b] dark:text-[#f8fafc] font-semibold text-sm shadow-sm hover:bg-[#f1f3ff] dark:hover:bg-[#1E2433] transition-colors flex items-center justify-center gap-2.5"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.03h3.88c2.27-2.09 3.66-5.17 3.66-9.12z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.03c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.13C3.26 21.36 7.33 24 12 24z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.28 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.58H1.26C.46 8.18 0 9.99 0 12s.46 3.82 1.26 5.42l4.02-3.13z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.26 6.58l4.02 3.13c.95-2.83 3.6-4.96 6.72-4.96z"
                      fill="#EA4335"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleProviderSignIn('Apple')}
                  className="w-full min-h-[46px] px-4 bg-[#293040] dark:bg-[#f8fafc] rounded-full text-[#edf0ff] dark:text-[#0f131d] font-semibold text-sm shadow-sm hover:opacity-95 transition-opacity flex items-center justify-center gap-2.5"
                >
                  <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 170 170">
                    <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.74 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.05-7.65-7.85-11.89-14.4-6.3-9.84-11.13-20.73-14.49-32.68-3.36-11.95-5.04-23.47-5.04-34.56 0-14.34 3.58-26.4 10.74-36.19 7.16-9.78 16.27-14.79 27.33-15.02 4.48 0 9.61 1.25 15.39 3.75 5.79 2.49 9.5 3.79 11.14 3.79 1.42 0 5.38-1.37 11.89-4.11 6.5-2.73 12.29-3.92 17.37-3.57 13.04.64 23.36 5.43 30.96 14.37-11.39 6.9-16.96 16.48-16.7 28.74.25 9.78 4.07 17.84 11.47 24.18 7.4 6.34 16.12 10.02 26.16 11.04-2.22 6.74-4.89 13.56-8.01 20.46zM119.22 33.37c-.12 3.69-1.25 7.42-3.4 11.19-2.15 3.77-5.04 6.97-8.68 9.59-3.23 2.37-6.85 4.03-10.87 4.98-.38-3.44.57-7.23 2.85-11.37 2.27-4.14 5.25-7.46 8.93-9.97 3.68-2.52 7.4-4.01 11.17-4.42z" />
                  </svg>
                  <span>Continue with Apple</span>
                </button>
              </div>

              {/* Guest Checkout Card */}
              <div className="bg-[#f1f3ff] dark:bg-[#171B26] border border-transparent dark:border-[#2A3347] rounded-xl p-4 flex flex-col gap-1.5 text-center">
                <span className="text-sm font-bold text-[#141b2b] dark:text-[#f8fafc]">
                  In a rush?
                </span>
                <p className="text-xs text-[#40484e] dark:text-[#94a3b8]">
                  You can track your pizza live with Domino&apos;s Tracker without creating an account.
                </p>
                <button
                  type="button"
                  onClick={handleContinueAsGuest}
                  className="mt-1 min-h-[42px] py-2 px-5 rounded-full bg-[#e9edff] dark:bg-[#1E293B] text-[#004b6e] dark:text-[#8cceff] hover:bg-[#e1e8fd] dark:hover:bg-[#334155] font-semibold text-xs transition-colors self-center"
                >
                  Continue as Guest
                </button>
              </div>

              {/* Security & Help */}
              <div className="flex flex-col items-center gap-2 text-center pb-2">
                <div className="flex items-center gap-1.5 text-[#005135] dark:text-emerald-400 text-xs font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>100% Secure &amp; Encrypted Checkout</span>
                </div>
                <button
                  type="button"
                  onClick={() => setErrorMsg('Need help? Call 1-800-DOMINOS or tap Help above.')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#004b6e] dark:text-[#8cceff] hover:underline"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Need help signing in?</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
