import React from 'react';
import { ArrowRight, Check, Sparkles, Tag } from 'lucide-react';
import { PromoCode } from '../types';
import { formatINR } from '../data/menuData';

interface DealsViewProps {
  promoCodes: PromoCode[];
  appliedPromoCode: string | null;
  onApplyPromo: (code: string) => void;
  onGoToMenu: () => void;
}

export const DealsView: React.FC<DealsViewProps> = ({
  promoCodes,
  appliedPromoCode,
  onApplyPromo,
  onGoToMenu,
}) => {
  const activePromos = promoCodes.filter((p) => p.active !== false);

  return (
    <div className="px-4 md:px-6 pt-4 pb-28 md:pb-12 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#bb0027] dark:text-[#ff6b81]">
            Member &amp; App Exclusives
          </span>
          <h1 className="text-2xl font-extrabold text-[#141b2b] dark:text-[#F8FAFC] mt-0.5">
            Hot Deals &amp; Offers
          </h1>
        </div>
        <button
          type="button"
          onClick={onGoToMenu}
          className="text-xs font-bold text-[#004b6e] dark:text-[#8cceff] hover:underline flex items-center gap-1"
        >
          <span>Browse Menu</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {activePromos.map((promo, index) => {
          const isApplied = appliedPromoCode === promo.code;
          const accentGradient =
            index === 0
              ? 'from-[#006c47] to-[#004b35]'
              : index === 1
                ? 'from-[#006491] to-[#004b6e]'
                : 'from-[#bb0027] to-[#92001d]';

          return (
            <article
              key={promo.code}
              className="bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#2A3347] rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div className={`bg-gradient-to-r ${accentGradient} p-4 text-white`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider opacity-90 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    {promo.badge}
                  </span>
                  <span className="text-xs font-mono font-bold bg-black/25 px-2.5 py-1 rounded-md tracking-wider">
                    {promo.code}
                  </span>
                </div>
                <h2 className="text-lg font-extrabold mt-2">{promo.title}</h2>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-sm text-[#40484e] dark:text-[#94A3B8] leading-relaxed">
                    {promo.description}
                  </p>
                  <p className="text-xs text-[#70787f] dark:text-[#64748B] font-medium tabular-nums">
                    Min. order {formatINR(promo.minOrder)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onApplyPromo(promo.code)}
                  className={`w-full min-h-[44px] rounded-full font-bold text-sm flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                    isApplied
                      ? 'bg-[#8df7c1]/40 dark:bg-emerald-950/70 text-[#005235] dark:text-emerald-300 border border-[#006c47]/30 dark:border-emerald-500/40'
                      : 'bg-[#006491] hover:bg-[#004b6e] dark:bg-[#0078AE] dark:hover:bg-[#8cceff] dark:hover:text-[#001e2f] text-white'
                  }`}
                >
                  {isApplied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Applied to Cart</span>
                    </>
                  ) : (
                    <>
                      <Tag className="w-4 h-4" />
                      <span>Apply {promo.code}</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
