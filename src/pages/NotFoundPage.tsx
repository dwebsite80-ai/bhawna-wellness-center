import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, Home } from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import { SeoHead } from '../components/SeoHead';

export function NotFoundPage() {
  const { lang } = useWellness();

  return (
    <>
      <SeoHead noindex />
      <section className="py-20 lg:py-28 bg-gradient-to-b from-[#F0F8F3] to-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <p className="font-ui font-bold text-sm tracking-widest uppercase text-[#008C76]">
            404 · {lang === 'hi' ? 'पृष्ठ उपलब्ध नहीं है' : 'Page Not Found'}
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-[#103D32] tracking-tight">
            {lang === 'hi'
              ? 'यह पृष्ठ उपलब्ध नहीं है'
              : 'We could not find that page'}
          </h1>
          <p className="text-base sm:text-lg text-[#52665D] max-w-xl mx-auto leading-relaxed">
            {lang === 'hi'
              ? 'आप जिस लिंक की तलाश कर रहे हैं वह बदल गया हो सकता है। आप मुख्य पृष्ठ पर लौट सकते हैं या सहरसा में हमारी सेवाओं और परामर्श की जानकारी देख सकते हैं।'
              : 'The page link may have moved or is unavailable. Return to the home page or explore our wellness services and consultation booking in Saharsa.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#008C76] hover:bg-[#075B60] text-white btn-type text-sm transition-colors shadow-sm"
            >
              <Home className="w-4 h-4" />
              <span>{lang === 'hi' ? 'मुख्य पृष्ठ पर जाएं' : 'Back to Home'}</span>
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-[#103D32]/20 bg-white hover:bg-[#F0F8F3] text-[#103D32] btn-type text-sm transition-colors"
            >
              <span>{lang === 'hi' ? 'वेलनेस सेवाएं देखें' : 'Explore Services'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/book"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-[#103D32]/20 bg-white hover:bg-[#F0F8F3] text-[#075B60] btn-type text-sm transition-colors"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>{lang === 'hi' ? 'परामर्श बुक करें' : 'Book Consultation'}</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
