import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import { SafeImage } from './SafeImage';

interface BlogSectionProps {
  showFilters?: boolean;
}

export function BlogSection({ showFilters = false }: BlogSectionProps) {
  const { lang, t, siteData } = useWellness();
  const { blogPosts } = siteData;

  const [category, setCategory] = useState<string>('All');
  const [search, setSearch] = useState<string>('');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(blogPosts.map((b) => b.category)))],
    [blogPosts],
  );

  const filtered = useMemo(() => {
    return blogPosts.filter((post) => {
      const catOk = category === 'All' || post.category === category;
      const q = search.trim().toLowerCase();
      const qOk =
        !q ||
        post.titleEn.toLowerCase().includes(q) ||
        post.titleHi.toLowerCase().includes(q) ||
        post.excerptEn.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [blogPosts, category, search]);

  if (blogPosts.length === 0) return null;

  return (
    <section className="py-16 lg:py-20 bg-white border-b border-[#103D32]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <p className="text-sm font-ui font-medium text-[#008C76] mb-1.5">
              {lang === 'hi' ? 'वेलनेस ज्ञान' : 'Wellness Blog'}
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#103D32] tracking-tight">
              {t.sections.blogHeading}
            </h2>
          </div>
          {!showFilters && (
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-ui font-semibold text-[#075B60] hover:text-[#008C76]"
            >
              <span>{t.actions.viewAll}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        {showFilters && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-ui font-medium cursor-pointer ${
                    category === cat
                      ? 'bg-[#103D32] text-white'
                      : 'bg-[#F0F8F3] text-[#172B25] hover:bg-[#65B946]/20'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#52665D] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={lang === 'hi' ? 'लेख खोजें...' : 'Search articles...'}
                className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#103D32]/15 text-sm focus:outline-2 focus:outline-[#008C76]"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filtered.map((post) => (
            <article
              key={post.id}
              className="rounded-2xl border border-[#103D32]/10 bg-[#F9FCFA] overflow-hidden flex flex-col hover:shadow-md transition-shadow"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#F0F8F3]">
                <SafeImage
                  src={post.coverImage}
                  alt={lang === 'hi' ? post.titleHi : post.titleEn}
                  objectPosition="center top"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#52665D] mb-2">
                    <span className="text-[#075B60] font-medium">{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.publishedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.readMinutes} min read</span>
                  </div>
                  <h3 className="font-display font-bold text-lg text-[#103D32] mb-2 leading-snug">
                    {lang === 'hi' ? post.titleHi : post.titleEn}
                  </h3>
                  <p className="text-sm text-[#52665D] leading-relaxed">
                    {lang === 'hi' ? post.excerptHi : post.excerptEn}
                  </p>
                </div>

                <Link
                  to={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-ui font-semibold text-[#075B60] hover:text-[#008C76]"
                >
                  <span>{t.actions.learnMore}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
