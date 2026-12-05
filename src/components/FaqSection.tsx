import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { useWellness } from '../context/WellnessContext';

export function FaqSection() {
  const { lang, t, siteData } = useWellness();
  const { faqs } = siteData;
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id || null);

  if (faqs.length === 0) return null;

  return (
    <section className="py-16 lg:py-20 bg-[#F9FCFA] border-b border-[#103D32]/10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-sm font-ui font-medium text-[#008C76] mb-1.5">
            {lang === 'hi' ? 'सामान्य प्रश्न (FAQ)' : 'Answers to Common Questions'}
          </p>
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#103D32] tracking-tight mb-2.5">
            {t.sections.faqHeading}
          </h2>
          <p className="text-sm sm:text-base text-[#52665D]">{t.sections.faqSub}</p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className="rounded-2xl bg-white border border-[#103D32]/10 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  aria-expanded={isOpen}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F0F8F3]/50 transition-colors cursor-pointer"
                >
                  <span className="font-display font-bold text-base sm:text-lg text-[#103D32]">
                    {lang === 'hi' ? faq.questionHi : faq.questionEn}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#008C76] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 pt-1 text-sm sm:text-base leading-relaxed text-[#52665D] border-t border-[#103D32]/5">
                        {lang === 'hi' ? faq.answerHi : faq.answerEn}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
