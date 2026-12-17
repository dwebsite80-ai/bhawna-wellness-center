import React from 'react';
import { useWellness } from '../context/WellnessContext';
import { UPLOADED_ASSETS } from '../data/seedContent';
import { SafeImage } from './SafeImage';

export function JourneyProcessSection() {
  const { lang, t } = useWellness();

  return (
    <section className="py-16 lg:py-20 bg-[#103D32] text-white border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-8">
            <div>
              <p className="text-sm font-ui font-medium text-[#B4DB65] mb-1.5">
                {lang === 'hi' ? 'सरल 4-चरणीय प्रक्रिया' : 'Step-by-Step Support'}
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight mb-3">
                {t.sections.journeyHeading}
              </h2>
              <p className="text-sm sm:text-base text-white/80 max-w-xl">
                {t.sections.journeySub}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {t.journeySteps.map((step) => (
                <div
                  key={step.step}
                  className="p-5 rounded-2xl bg-white/8 border border-white/15 space-y-2"
                >
                  <span className="font-ui font-bold text-sm text-[#B4DB65] tabular-nums">
                    {step.step}
                  </span>
                  <h3 className="font-display font-bold text-lg text-white">
                    {step.title}
                  </h3>
                  <p className="text-sm text-white/75 leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <div className="rounded-2xl overflow-hidden border border-white/15 aspect-[4/3]">
              <SafeImage
                src={UPLOADED_ASSETS.maleCoachWriting}
                alt={
                  lang === 'hi'
                    ? 'भावना वेलनेस सेंटर डेस्क पर व्यक्तिगत पोषण योजना तैयार करते कोच'
                    : 'Coach preparing a personalized nutrition plan at Bhawna Wellness Center desk'
                }
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-2xl overflow-hidden border border-white/15 aspect-[4/3]">
              <SafeImage
                src={UPLOADED_ASSETS.femaleCoachWriting}
                alt={
                  lang === 'hi'
                    ? 'भावना वेलनेस सेंटर में पोषण प्रगति की समीक्षा करती वरिष्ठ वेलनेस कोच'
                    : 'Senior wellness coach reviewing nutrition progress logs at Bhawna Wellness Center'
                }
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
