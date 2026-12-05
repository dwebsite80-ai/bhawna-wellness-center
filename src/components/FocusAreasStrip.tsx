import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Activity,
  Dumbbell,
  Droplets,
  Leaf,
  Shield,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useWellness } from '../context/WellnessContext';

const FOCUS_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'weight-management': Activity,
  'body-building': Dumbbell,
  immunity: Shield,
  digestion: Leaf,
  'skin-hair': Sparkles,
  energy: Zap,
};

export function FocusAreasStrip() {
  const { t, lang } = useWellness();

  return (
    <section className="py-14 bg-white border-b border-[#103D32]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-sm font-ui font-medium text-[#008C76] mb-1">
              {lang === 'hi' ? 'संपूर्ण कल्याण के 6 स्तंभ' : 'Six Pillars Displayed at Our Center'}
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#103D32]">
              {t.sections.focusHeading}
            </h2>
          </div>
          <p className="text-sm text-[#52665D] max-w-md">{t.sections.focusSub}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          {t.focusAreas.map((area, idx) => {
            const Icon = FOCUS_ICONS[area.key] || Droplets;
            return (
              <motion.div
                key={area.key}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
                className="group p-5 rounded-2xl bg-[#F0F8F3]/65 hover:bg-[#103D32] border border-[#103D32]/10 transition-colors duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-white text-[#008C76] group-hover:bg-[#65B946] group-hover:text-[#103D32] flex items-center justify-center mb-4 transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-base text-[#103D32] group-hover:text-white mb-1.5 transition-colors">
                    {area.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#52665D] group-hover:text-white/80 transition-colors">
                    {area.desc}
                  </p>
                </div>
                <Link
                  to="/programs"
                  className="mt-4 inline-block text-xs font-ui font-semibold text-[#075B60] group-hover:text-[#B4DB65] transition-colors"
                >
                  {t.actions.learnMore} →
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
