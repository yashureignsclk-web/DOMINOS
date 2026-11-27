import React, { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import { formatINR } from '../data/menuData';

interface OnlinePaymentModalProps {
  isOpen: boolean;
  orderId: string;
  amount: number;
  customerName: string;
  customerEmail: string;
  onClose: () => void;
  onSuccess: (result: {
    paymentMethod: string;
    paymentRef: string;
    channelDetail: string;
  }) => void;
}

type OnlineTab = 'upi' | 'card' | 'netbanking';

const UPI_APPS = [
  { id: 'GPay', label: 'Google Pay', handle: 'okicici' },
  { id: 'PhonePe', label: 'PhonePe', handle: 'ybl' },
  { id: 'Paytm', label: 'Paytm UPI', handle: 'paytm' },
  { id: 'BHIM', label: 'BHIM UPI', handle: 'upi' },
] as const;

const BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
  'Kotak Mahindra Bank',
] as const;

export const OnlinePaymentModal: React.FC<OnlinePaymentModalProps> = ({
  isOpen,
  orderId,
  amount,
  customerName,
  customerEmail,
  onClose,
  onSuccess,
}) => {
  const [tab, setTab] = useState<OnlineTab>('upi');
  const [selectedUpiApp, setSelectedUpiApp] = useState<string>('GPay');
  const [upiId, setUpiId] = useState('aarav.sharma@okicici');
  const [cardNumber, setCardNumber] = useState('4532 8910 2234 4821');
  const [cardExpiry, setCardExpiry] = useState('09/29');
  const [cardCvv, setCardCvv] = useState('418');
  const [cardHolder, setCardHolder] = useState(customerName || 'Aarav Sharma');
  const [selectedBank, setSelectedBank] = useState<string>('HDFC Bank');
  const [errorMsg, setErrorMsg] = useState('');
  const [processing, setProcessing] = useState(false);
  const [completedRef, setCompletedRef] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg('');
      setProcessing(false);
      setCompletedRef(null);
      setCardHolder(customerName || 'Aarav Sharma');
    }
  }, [isOpen, customerName, orderId]);

  if (!isOpen) return null;

  const formatCardInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiryInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    return digits;
  };

  const handlePayNow = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    let paymentMethod = 'UPI / Instant Pay';
    let channelDetail = '';

    if (tab === 'upi') {
      const cleanUpi = upiId.trim();
      if (!/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(cleanUpi)) {
        setErrorMsg('Enter a valid UPI ID (e.g. aarav@okicici).');
        return;
      }
      paymentMethod = `UPI (${selectedUpiApp})`;
      channelDetail = cleanUpi;
    } else if (tab === 'card') {
      const digits = cardNumber.replace(/\s+/g, '');
      if (digits.length < 12) {
        setErrorMsg('Enter a valid 16-digit debit or credit card number.');
        return;
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry.trim())) {
        setErrorMsg('Enter a valid expiry in MM/YY format.');
        return;
      }
      if (cardCvv.trim().length < 3) {
        setErrorMsg('Enter a valid 3 or 4 digit CVV.');
        return;
      }
      if (!cardHolder.trim()) {
        setErrorMsg('Enter the cardholder name.');
        return;
      }
      const last4 = digits.slice(-4);
      paymentMethod = `Card ••${last4}`;
      channelDetail = `${cardHolder.trim()} · Card ending ${last4}`;
    } else {
      paymentMethod = `${selectedBank} NetBanking`;
      channelDetail = `${selectedBank} Instant Retail Banking`;
    }

    setProcessing(true);
    setTimeout(() => {
      const txnRef = `TXN-${Math.floor(100000 + Math.random() * 899999)}-INR`;
      setProcessing(false);
      setCompletedRef(txnRef);
      onSuccess({
        paymentMethod,
        paymentRef: txnRef,
        channelDetail,
      });
    }, 850);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 dark:bg-[#060911]/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => !processing && onClose()}
    >
      <div
        className="w-full sm:max-w-md bg-white dark:bg-[#171B26] border-t sm:border border-black/10 dark:border-[#313540] rounded-t-3xl sm:rounded-2xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#006c47] dark:text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Post-Order Online Payment</span>
            </div>
            <h3 className="text-lg font-extrabold text-[#141b2b] dark:text-[#F8FAFC]">
              Pay for Order #{orderId}
            </h3>
            <p className="text-xs text-[#40484e] dark:text-[#94A3B8]">
              Order confirmed with kitchen · Complete payment securely in INR
            </p>
          </div>
          {!processing && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close online payment"
              className="w-9 h-9 rounded-full bg-[#f1f3ff] dark:bg-[#262a35] flex items-center justify-center text-[#141b2b] dark:text-[#dfe2f1] shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Amount Summary Banner */}
        <div className="p-3.5 rounded-xl bg-[#e1e8fd]/70 dark:bg-[#0B0F19] border border-black/5 dark:border-[#2A3347] flex items-center justify-between mb-4">
          <div>
            <span className="text-[11px] font-semibold text-[#40484e] dark:text-[#94A3B8] block">
              Payable Amount (Incl. GST)
            </span>
            <span className="text-xs text-[#004b6e] dark:text-[#8cceff] font-medium">
              Receipt to {customerEmail || 'your account'}
            </span>
          </div>
          <span className="text-2xl font-extrabold text-[#006491] dark:text-[#8cceff] tabular-nums">
            {formatINR(amount)}
          </span>
        </div>

        {completedRef ? (
          <div className="py-5 text-center space-y-3">
            <div className="w-16 h-16 rounded-full mx-auto bg-[#8df7c1]/40 dark:bg-emerald-950 border border-transparent dark:border-emerald-500/40 flex items-center justify-center text-[#005135] dark:text-emerald-400">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h4 className="text-lg font-extrabold text-[#141b2b] dark:text-white">
              Online Payment Successful!
            </h4>
            <p className="text-xs text-[#40484e] dark:text-[#94A3B8]">
              {formatINR(amount)} paid for Order #{orderId}. Your Payment Feed has been updated.
            </p>
            <div className="p-3 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-black/5 dark:border-[#2A3347] text-xs flex justify-between">
              <span className="text-[#40484e] dark:text-[#94A3B8]">Transaction Ref</span>
              <span className="font-bold text-[#006c47] dark:text-emerald-400 tabular-nums">
                {completedRef}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[46px] py-2.5 rounded-full bg-[#006c47] hover:bg-[#005135] dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-sm font-extrabold"
            >
              Done &amp; View Order Feeds
            </button>
          </div>
        ) : (
          <form onSubmit={handlePayNow} className="space-y-4">
            {/* Payment Channel Tabs */}
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-black/5 dark:border-[#2A3347]">
              {(
                [
                  { id: 'upi', label: 'UPI', icon: Wallet },
                  { id: 'card', label: 'Card', icon: CreditCard },
                  { id: 'netbanking', label: 'NetBanking', icon: Building2 },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={processing}
                    onClick={() => {
                      setTab(item.id);
                      setErrorMsg('');
                    }}
                    className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                      active
                        ? 'bg-white dark:bg-[#1E293B] text-[#004b6e] dark:text-[#8cceff] shadow-xs'
                        : 'text-[#40484e] dark:text-[#94A3B8]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {tab === 'upi' && (
              <div className="space-y-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#40484e] dark:text-[#94A3B8] block mb-1.5">
                    Select UPI App
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {UPI_APPS.map((app) => {
                      const active = selectedUpiApp === app.id;
                      return (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => {
                            setSelectedUpiApp(app.id);
                            const prefix = upiId.split('@')[0] || 'aarav.sharma';
                            setUpiId(`${prefix}@${app.handle}`);
                          }}
                          className={`p-2.5 rounded-xl border text-left flex items-center gap-2 text-xs font-bold transition-colors ${
                            active
                              ? 'bg-[#e1e8fd] dark:bg-[#1E293B] border-[#006491] dark:border-[#8cceff] text-[#004b6e] dark:text-[#8cceff]'
                              : 'bg-[#f1f3ff] dark:bg-[#0B0F19] border-transparent dark:border-[#2A3347] text-[#141b2b] dark:text-[#F8FAFC]'
                          }`}
                        >
                          <Smartphone className="w-4 h-4 shrink-0" />
                          <span>{app.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#40484e] dark:text-[#94A3B8] block mb-1">
                    UPI ID / VPA
                  </label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@okicici"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-black/5 dark:border-[#2A3347] text-sm font-medium text-[#141b2b] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#006491]"
                  />
                </div>
              </div>
            )}

            {tab === 'card' && (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-[#40484e] dark:text-[#94A3B8] block mb-1">
                    Card Number (Visa / RuPay / Mastercard)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
                    placeholder="4532 8910 2234 4821"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-black/5 dark:border-[#2A3347] text-sm font-medium tabular-nums text-[#141b2b] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#006491]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-xs font-semibold text-[#40484e] dark:text-[#94A3B8] block mb-1">
                      Expiry (MM/YY)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))}
                      placeholder="09/29"
                      className="w-full px-3 py-2.5 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-black/5 dark:border-[#2A3347] text-sm font-medium tabular-nums text-[#141b2b] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#006491]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#40484e] dark:text-[#94A3B8] block mb-1">
                      CVV
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="•••"
                      className="w-full px-3 py-2.5 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-black/5 dark:border-[#2A3347] text-sm font-medium tabular-nums text-[#141b2b] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#006491]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#40484e] dark:text-[#94A3B8] block mb-1">
                    Name on Card
                  </label>
                  <input
                    type="text"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    placeholder="Cardholder Name"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-black/5 dark:border-[#2A3347] text-sm font-medium text-[#141b2b] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#006491]"
                  />
                </div>
              </div>
            )}

            {tab === 'netbanking' && (
              <div className="space-y-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#40484e] dark:text-[#94A3B8] block">
                  Choose Your Bank
                </label>
                <div className="space-y-1.5">
                  {BANKS.map((bank) => {
                    const active = selectedBank === bank;
                    return (
                      <button
                        key={bank}
                        type="button"
                        onClick={() => setSelectedBank(bank)}
                        className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between text-xs font-bold transition-colors ${
                          active
                            ? 'bg-[#e1e8fd] dark:bg-[#1E293B] border-[#006491] dark:border-[#8cceff] text-[#004b6e] dark:text-[#8cceff]'
                            : 'bg-[#f1f3ff] dark:bg-[#0B0F19] border-transparent dark:border-[#2A3347] text-[#141b2b] dark:text-[#F8FAFC]'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <Building2 className="w-4 h-4" />
                          <span>{bank}</span>
                        </span>
                        {active && <span className="text-[10px]">Selected</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {errorMsg && (
              <p className="text-xs font-semibold text-[#bb0027] dark:text-[#ff6b81]">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={processing}
              className="w-full min-h-[48px] py-3 px-4 rounded-full bg-[#006c47] hover:bg-[#005135] disabled:opacity-70 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-sm font-extrabold flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <Lock className="w-4 h-4" />
              <span>
                {processing
                  ? 'Verifying Online Payment...'
                  : `Pay ${formatINR(amount)} Securely`}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
