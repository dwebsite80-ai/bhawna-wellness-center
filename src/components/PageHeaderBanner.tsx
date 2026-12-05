import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useWellness } from '../context/WellnessContext';

interface PageHeaderBannerProps {
  title: string;
  subtitle?: string;
  breadcrumbLabel: string;
  parentBreadcrumb?: { label: string; to: string };
}

export function PageHeaderBanner({
  title,
  subtitle,
  breadcrumbLabel,
  parentBreadcrumb,
}: PageHeaderBannerProps) {
  const { t } = useWellness();

  return (
    <section className="bg-gradient-to-br from-[#F0F8F3] to-white border-b border-[#103D32]/10 py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-ui text-[#52665D]"
        >
          <Link to="/" className="hover:text-[#075B60] transition-colors">
            {t.nav.home}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          {parentBreadcrumb && (
            <>
              <Link to={parentBreadcrumb.to} className="hover:text-[#075B60] transition-colors">
                {parentBreadcrumb.label}
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
            </>
          )}
          <span className="text-[#103D32] font-medium">{breadcrumbLabel}</span>
        </nav>

        <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-[#103D32] tracking-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-base sm:text-lg text-[#52665D] max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
