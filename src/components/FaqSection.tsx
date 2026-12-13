import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'Is my Free Fire account safe with UID-only top-up?',
    a: 'Yes. We only require your numeric Player UID (never your Facebook, Google, or VK password). Diamonds are credited directly via official UID recharge channels.',
  },
  {
    q: 'How do I find my 11 or 12-digit EasyPaisa / JazzCash TID?',
    a: 'After sending the PKR amount in EasyPaisa or JazzCash, check your confirmation SMS or app receipt. Copy the 11 or 12-digit Transaction ID (e.g. 38491029481) and paste it in Step 3.',
  },
  {
    q: 'How fast are diamonds delivered after clicking Buy Now?',
    a: 'Most EasyPaisa and JazzCash orders are verified and credited to your Free Fire UID within 30 seconds to 2 minutes. You can watch live status anytime in Track Order.',
  },
  {
    q: 'Do bonus diamonds and memberships count toward in-game top-up events?',
    a: 'Base diamonds count toward top-up events, while +10% bonus diamonds are added automatically as extra value on top of your base pack.',
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      aria-labelledby="faq-heading"
      className="max-w-7xl mx-auto px-3 sm:px-6 pb-8"
    >
      <div className="rounded-2xl bg-[#1E293B] border border-slate-800 p-5 sm:p-6">
        <div className="mb-4">
          <h2
            id="faq-heading"
            className="font-display text-lg sm:text-xl font-bold text-white"
          >
            How It Works & Common Questions
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Quick answers for Pakistani Free Fire players
          </p>
        </div>

        <div className="divide-y divide-slate-800 border-t border-slate-800">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className="py-1">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full min-h-[46px] py-2.5 flex items-center justify-between gap-4 text-left text-sm font-semibold text-white hover:text-orange-400 transition-colors cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-orange-400' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <p className="pb-3 text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
