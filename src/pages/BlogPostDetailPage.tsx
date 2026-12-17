import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Share2 } from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import { SeoHead } from '../components/SeoHead';
import { PageHeaderBanner } from '../components/PageHeaderBanner';
import { SafeImage } from '../components/SafeImage';

export function BlogPostDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { lang, t, siteData } = useWellness();
  const { blogPosts } = siteData;

  const post = blogPosts.find((b) => b.slug === slug);

  if (!post) {
    return (
      <>
        <SeoHead noindex />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-display font-bold text-3xl text-[#103D32]">
            {lang === 'hi' ? 'लेख उपलब्ध नहीं है' : 'Article Not Found'}
          </h1>
          <Link to="/blog" className="inline-block px-5 py-3 rounded-xl bg-[#008C76] text-white text-sm">
            {t.nav.blog}
          </Link>
        </div>
      </>
    );
  }

  const title = lang === 'hi' ? post.titleHi : post.titleEn;
  const paragraphs = lang === 'hi' ? post.contentHi : post.contentEn;
  const related = blogPosts.filter((b) => b.id !== post.id).slice(0, 2);

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
      }
    } catch {
      // ignore cancelled share
    }
  };

  return (
    <>
      <SeoHead />
      <PageHeaderBanner
        title={title}
        subtitle={`${post.category} · ${post.publishedAt} · ${post.readMinutes} min read`}
        breadcrumbLabel={title}
        parentBreadcrumb={{ label: t.nav.blog, to: '/blog' }}
      />

      <article className="py-14 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="rounded-3xl overflow-hidden border border-[#103D32]/10 aspect-[4/3]">
            <SafeImage
              src={post.coverImage}
              alt={
                lang === 'hi'
                  ? `${title} – भावना वेलनेस ब्लॉग सहरसा`
                  : `${title} – Bhawna Wellness Blog Saharsa`
              }
              objectPosition="center top"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex items-center justify-between border-b border-[#103D32]/10 pb-4">
            <span className="text-sm font-ui text-[#52665D]">
              Bhawna Wellness Center · Saharsa
            </span>
            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex items-center gap-1.5 text-sm font-ui font-medium text-[#075B60] hover:text-[#008C76] cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>{lang === 'hi' ? 'साझा करें' : 'Share Article'}</span>
            </button>
          </div>

          <div className="space-y-5 text-base sm:text-lg leading-relaxed text-[#172B25]">
            {paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          {related.length > 0 && (
            <div className="pt-10 border-t border-[#103D32]/10 space-y-4">
              <h2 className="font-display font-bold text-xl text-[#103D32]">
                {lang === 'hi' ? 'संबंधित लेख' : 'Related Wellness Articles'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {related.map((r) => (
                  <Link
                    key={r.id}
                    to={`/blog/${r.slug}`}
                    className="p-4 rounded-2xl bg-[#F9FCFA] border border-[#103D32]/10 hover:border-[#008C76]/40 transition-colors"
                  >
                    <p className="text-xs text-[#075B60] mb-1">{r.category}</p>
                    <p className="font-display font-bold text-base text-[#103D32]">
                      {lang === 'hi' ? r.titleHi : r.titleEn}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>
    </>
  );
}
