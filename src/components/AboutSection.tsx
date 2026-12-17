import React from 'react';
import { Link } from 'react-router-dom';
import { Check, ArrowRight } from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import { UPLOADED_ASSETS } from '../data/seedContent';
import { SafeImage } from './SafeImage';

interface AboutSectionProps {
  compact?: boolean;
}

export function AboutSection({ compact = false }: AboutSectionProps) {
  const { lang, t, siteData } = useWellness();
  const { settings } = siteData;

  return (
    <section className="py-16 lg:py-22 bg-white border-b border-[#103D32]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-14">
        {/* Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="relative rounded-3xl overflow-hidden shadow-lg border border-[#103D32]/10 aspect-[4/3]">
              <SafeImage
                src={settings.aboutImage}
                alt={
                  lang === 'hi'
                    ? 'भावना वेलनेस सेंटर सहरसा में पोषण जागरूकता सत्र के दौरान मार्गदर्शन देते कोच'
                    : 'Wellness coach speaking during a nutrition awareness session at Bhawna Wellness Center Saharsa'
                }
                className="w-full h-full object-cover"
              />
            </div>

            {/* Layered authentic coach portraits */}
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl overflow-hidden border border-[#103D32]/10 bg-[#F0F8F3]">
                <div className="aspect-[4/3]">
                  <SafeImage
                    src={UPLOADED_ASSETS.femaleCoachPortrait}
                    alt={
                      lang === 'hi'
                        ? 'भावना वेलनेस सेंटर सहरसा की वरिष्ठ महिला वेलनेस कोच'
                        : 'Senior Female Wellness Coach at Bhawna Wellness Center Saharsa'
                    }
                    objectPosition="center top"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3.5 bg-white">
                  <p className="font-display font-bold text-sm text-[#103D32]">
                    {lang === 'hi' ? 'वरिष्ठ वेलनेस कोच' : 'Senior Wellness Coach'}
                  </p>
                  <p className="text-xs text-[#52665D]">
                    {lang === 'hi' ? 'व्यक्तिगत पोषण एवं परामर्श' : 'Personal Nutrition & Counseling'}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl overflow-hidden border border-[#103D32]/10 bg-[#F0F8F3]">
                <div className="aspect-[4/3]">
                  <SafeImage
                    src={UPLOADED_ASSETS.maleCoachPortrait}
                    alt={
                      lang === 'hi'
                        ? 'भावना वेलनेस सेंटर सहरसा के वेलनेस एवं फिटनेस कोच'
                        : 'Wellness & Fitness Coach at Bhawna Wellness Center Saharsa'
                    }
                    objectPosition="center top"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3.5 bg-white">
                  <p className="font-display font-bold text-sm text-[#103D32]">
                    {lang === 'hi' ? 'वेलनेस एवं फिटनेस कोच' : 'Wellness & Fitness Coach'}
                  </p>
                  <p className="text-xs text-[#52665D]">
                    {lang === 'hi' ? 'डाइट प्लान और वजन प्रबंधन' : 'Diet Planning & Weight Management'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-sm font-ui font-medium text-[#008C76] mb-1.5">
                {lang === 'hi' ? 'भावना वेलनेस सेंटर के बारे में' : 'About Bhawna Wellness Center'}
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#103D32] tracking-tight mb-4">
                {t.sections.aboutHeading}
              </h2>
              <p className="text-base leading-relaxed text-[#52665D]">
                {t.sections.aboutSub}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-5 rounded-2xl bg-[#F0F8F3] border border-[#103D32]/10">
                <h3 className="font-display font-bold text-base text-[#103D32] mb-1.5">
                  {lang === 'hi' ? 'हमारा मिशन' : 'Our Mission'}
                </h3>
                <p className="text-sm leading-relaxed text-[#52665D]">
                  {lang === 'hi'
                    ? 'सहरसा के हर परिवार को सरल, व्यावहारिक और सुरक्षित पोषण आदतों के माध्यम से स्वस्थ जीवनशैली अपनाने में सहयोग करना।'
                    : 'To guide families across Saharsa toward sustainable daily nutrition, hydration, and active living with personal coach attention.'}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-[#F0F8F3] border border-[#103D32]/10">
                <h3 className="font-display font-bold text-base text-[#103D32] mb-1.5">
                  {lang === 'hi' ? 'हमारा विज़न' : 'Our Vision'}
                </h3>
                <p className="text-sm leading-relaxed text-[#52665D]">
                  {lang === 'hi'
                    ? 'अच्छा पोषण जीवन बदल देता है — एक जागरूक, ऊर्जावान और खुशहाल स्थानीय वेलनेस समुदाय का निर्माण।'
                    : 'Good Nutrition Changes Lives — nurturing an informed, energetic, and supportive wellness community in Bihar.'}
                </p>
              </div>
            </div>

            {/* Why Choose Us from Center Poster */}
            <div className="space-y-3 pt-2">
              <h3 className="font-display font-bold text-lg text-[#103D32]">
                {lang === 'hi' ? 'क्यों चुनें हमें?' : 'Why Choose Bhawna Wellness Center?'}
              </h3>
              <ul className="space-y-2.5">
                {t.whyChooseUs.map((item) => (
                  <li key={item.title} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-[#65B946]/20 text-[#075B60] flex items-center justify-center mt-0.5 shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#172B25]">{item.title}</p>
                      <p className="text-xs text-[#52665D]">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {compact && (
              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#103D32] hover:bg-[#075B60] text-white btn-type text-sm transition-colors"
                >
                  <span>{t.actions.learnMore}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
