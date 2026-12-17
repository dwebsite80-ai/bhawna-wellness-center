import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import { buildServiceEnquiryUrl } from '../utils/whatsapp';
import { trackAnalyticsEvent } from '../utils/analytics';
import { SafeImage } from './SafeImage';
import { WhatsAppIcon } from './WhatsAppIcon';

export function ProgramsSection() {
  const { lang, t, siteData } = useWellness();
  const { programs, settings } = siteData;
  const [selectedId, setSelectedId] = useState<string>(programs[0]?.id || '');

  const activeProgram = programs.find((p) => p.id === selectedId) || programs[0];

  useEffect(() => {
    if (!activeProgram) return;
    trackAnalyticsEvent(
      'program_viewed',
      {
        program_id: activeProgram.id,
        program_name: activeProgram.titleEn,
        language: lang,
      },
      { dedupeKey: `program_viewed:${activeProgram.id}` },
    );
  }, [activeProgram?.id, activeProgram?.titleEn, lang]);

  if (!activeProgram) return null;

  return (
    <section className="py-16 lg:py-20 bg-[#F0F8F3]/70 border-b border-[#103D32]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-8">
          <p className="text-sm font-ui font-medium text-[#008C76] mb-1.5">
            {lang === 'hi' ? 'लक्ष्य आधारित मार्गदर्शन' : 'Goal-Oriented Guidance'}
          </p>
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#103D32] tracking-tight mb-3">
            {t.sections.programsHeading}
          </h2>
          <p className="text-sm sm:text-base text-[#52665D]">{t.sections.programsSub}</p>
        </div>

        {/* Interactive Program Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {programs.map((prog) => {
            const isSelected = prog.id === activeProgram.id;
            return (
              <button
                key={prog.id}
                type="button"
                onClick={() => setSelectedId(prog.id)}
                className={`px-4 py-2.5 rounded-xl font-ui text-sm font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#103D32] text-white shadow-sm'
                    : 'bg-white text-[#172B25] border border-[#103D32]/15 hover:bg-white/80'
                }`}
              >
                {lang === 'hi' ? prog.titleHi : prog.titleEn}
              </button>
            );
          })}
        </div>

        {/* Active Program Spotlight */}
        <div className="bg-white rounded-3xl border border-[#103D32]/10 overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 bg-[#103D32] relative min-h-[280px]">
            <SafeImage
              src={activeProgram.image}
              alt={lang === 'hi' ? activeProgram.titleHi : activeProgram.titleEn}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div>
                <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#103D32] mb-2">
                  {lang === 'hi' ? activeProgram.titleHi : activeProgram.titleEn}
                </h3>
                <p className="text-base text-[#52665D] leading-relaxed">
                  {lang === 'hi' ? activeProgram.overviewHi : activeProgram.overviewEn}
                </p>
              </div>

              {(activeProgram.durationLabel || activeProgram.priceLabel) && (
                <div className="flex flex-wrap gap-4 text-sm font-ui text-[#075B60]">
                  {activeProgram.durationLabel && <span>{activeProgram.durationLabel}</span>}
                  {activeProgram.priceLabel && (
                    <span className="font-semibold">{activeProgram.priceLabel}</span>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                <div>
                  <h4 className="font-display font-bold text-sm text-[#103D32] mb-2.5">
                    {lang === 'hi' ? 'प्रमुख उद्देश्य' : 'General Objectives'}
                  </h4>
                  <ul className="space-y-2">
                    {(lang === 'hi'
                      ? activeProgram.objectivesHi
                      : activeProgram.objectivesEn
                    ).map((obj) => (
                      <li key={obj} className="flex items-start gap-2 text-sm text-[#52665D]">
                        <CheckCircle2 className="w-4 h-4 text-[#65B946] shrink-0 mt-0.5" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-display font-bold text-sm text-[#103D32] mb-2.5">
                    {lang === 'hi' ? 'परामर्श प्रक्रिया' : 'Consultation Process'}
                  </h4>
                  <ol className="space-y-2">
                    {(lang === 'hi'
                      ? activeProgram.processHi
                      : activeProgram.processEn
                    ).map((step, i) => (
                      <li key={step} className="flex items-start gap-2.5 text-sm text-[#52665D]">
                        <span className="font-ui font-bold text-[#008C76] tabular-nums">
                          0{i + 1}.
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <p className="text-xs text-[#52665D] pt-2 border-t border-[#103D32]/10">
                <strong className="text-[#172B25]">
                  {lang === 'hi' ? 'उपयुक्त: ' : 'Suitable for: '}
                </strong>
                {lang === 'hi' ? activeProgram.audienceHi : activeProgram.audienceEn}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/book?service=${encodeURIComponent(activeProgram.titleEn)}`}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#008C76] hover:bg-[#075B60] text-white btn-type text-sm transition-colors"
              >
                <span>{t.actions.bookNow}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={buildServiceEnquiryUrl(activeProgram.titleEn, settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackAnalyticsEvent('whatsapp_click', {
                    location: 'programs_section',
                    program_id: activeProgram.id,
                  })
                }
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#103D32]/20 hover:bg-[#F0F8F3] text-[#103D32] btn-type text-sm transition-colors"
              >
                <WhatsAppIcon colored className="w-4 h-4" />
                <span>{t.actions.enquireWhatsApp}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
