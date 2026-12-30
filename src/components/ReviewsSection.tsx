import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Image as ImageIcon, Star, X } from 'lucide-react';
import { BUSINESS_PROFILE, GOOGLE_REVIEWS, type ReviewItem } from '../data/businessData';

type ReviewFilter = 'all' | '5' | '4' | 'reply';

function StarRow({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const cls = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${cls} ${
            n <= rating
              ? 'fill-[#C9A46E] text-[#C9A46E]'
              : 'fill-white/10 text-white/15'
          }`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export function ReviewsSection() {
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [activeScreenshot, setActiveScreenshot] = useState<{
    title: string;
    subtitle: string;
    src: string;
  } | null>(null);
  const [carouselIndex, setCarouselIndex] = useState(0);

  const filteredReviews = GOOGLE_REVIEWS.filter((review) => {
    if (filter === '5') return review.rating === 5;
    if (filter === '4') return review.rating === 4;
    if (filter === 'reply') return Boolean(review.ownerReply);
    return true;
  });

  useEffect(() => {
    setCarouselIndex(0);
  }, [filter]);

  useEffect(() => {
    if (!activeScreenshot) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveScreenshot(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeScreenshot]);

  const featuredReview: ReviewItem | undefined =
    filteredReviews[carouselIndex] ?? filteredReviews[0];

  const handlePrev = () => {
    setCarouselIndex((prev) => (prev - 1 + filteredReviews.length) % filteredReviews.length);
  };

  const handleNext = () => {
    setCarouselIndex((prev) => (prev + 1) % filteredReviews.length);
  };

  const filterTabs: { id: ReviewFilter; label: string }[] = [
    { id: 'all', label: `All (${GOOGLE_REVIEWS.length})` },
    { id: '5', label: '5 Stars (3)' },
    { id: '4', label: '4 Stars (1)' },
    { id: 'reply', label: 'Owner Reply (2)' },
  ];

  return (
    <section
      id="reviews"
      className="relative border-t border-white/[0.07] bg-[#0D0E11] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Header & Verified Google Rating Summary */}
        <div className="flex flex-col justify-between gap-8 border-b border-white/[0.08] pb-10 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.04em] text-[#C9A46E]">
              Client Reviews
            </p>
            <h2
              className="mt-3 font-display font-semibold tracking-[-0.025em] text-[#F4F1EC] leading-[1.12]"
              style={{
                fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)',
                textWrap: 'balance',
              }}
            >
              Verified homeowner feedback from Google
            </h2>
            <p className="mt-3 text-sm leading-[1.65] text-[#9E9A92]">
              Showing the 4 attached Google review screenshots verbatim out of{' '}
              {BUSINESS_PROFILE.reviewCount} total reviews on the business profile.
            </p>
          </div>

          {/* Unboxed rating aggregate */}
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-5xl font-semibold tracking-[-0.03em] text-[#F4F1EC] tabular-nums">
                {BUSINESS_PROFILE.rating.toFixed(1)}
              </span>
              <div>
                <StarRow rating={4} size="md" />
                <p className="mt-1 text-xs text-[#9E9A92]">
                  {BUSINESS_PROFILE.reviewCount} Google reviews
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                setActiveScreenshot({
                  title: BUSINESS_PROFILE.name,
                  subtitle: `${BUSINESS_PROFILE.rating.toFixed(1)} ★ · ${BUSINESS_PROFILE.reviewCount} Google reviews · ${BUSINESS_PROFILE.location}`,
                  src: BUSINESS_PROFILE.profileScreenshot,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-sm border border-white/[0.12] bg-[#14161A] px-3.5 py-2 text-xs font-medium text-[#F4F1EC] transition-colors hover:border-[#C9A46E]/50 hover:text-[#DFBE89] whitespace-nowrap shrink-0"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#C9A46E]" aria-hidden="true" />
              <span>View Google Profile</span>
            </button>
          </div>
        </div>

        {/* Interactive filter controls & carousel navigation */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter client reviews"
            className="inline-flex flex-wrap items-center gap-1 rounded-sm border border-white/[0.08] bg-[#121316] p-1"
          >
            {filterTabs.map((tab) => {
              const isActive = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-sm px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-[#C9A46E] text-[#0A0B0D]'
                      : 'text-[#9E9A92] hover:text-[#F4F1EC]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {filteredReviews.length > 1 && (
            <div className="flex items-center gap-2">
              <span className="mr-1 font-mono text-xs tabular-nums text-[#9E9A92]">
                {carouselIndex + 1} / {filteredReviews.length}
              </span>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous review"
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-white/[0.1] bg-[#121316] text-[#F4F1EC] transition-colors hover:border-[#C9A46E]/50 hover:text-[#DFBE89]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next review"
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-white/[0.1] bg-[#121316] text-[#F4F1EC] transition-colors hover:border-[#C9A46E]/50 hover:text-[#DFBE89]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Highlighted Active Review Spotlight */}
        {featuredReview && (
          <div className="mt-6 rounded-sm border border-white/[0.1] bg-[#14161A] p-6 sm:p-9">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
              <div className="max-w-3xl flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white shrink-0"
                    style={{ backgroundColor: featuredReview.avatarColor }}
                    aria-hidden="true"
                  >
                    {featuredReview.initial}
                  </div>
                  <div>
                    <p className="font-display text-base font-semibold text-[#F4F1EC]">
                      {featuredReview.author}
                    </p>
                    <p className="text-xs text-[#9E9A92]">
                      {featuredReview.reviewerMeta} · {featuredReview.dateLabel}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-3">
                  <StarRow rating={featuredReview.rating} size="md" />
                  <span className="font-mono text-xs tabular-nums text-[#C9A46E]">
                    {featuredReview.rating}.0 / 5
                  </span>
                  {featuredReview.highlights && (
                    <>
                      <span aria-hidden="true" className="text-white/20">
                        ·
                      </span>
                      <span className="text-xs text-[#9E9A92]">{featuredReview.highlights}</span>
                    </>
                  )}
                </div>

                {featuredReview.text ? (
                  <blockquote className="mt-5 text-lg leading-[1.68] text-[#F4F1EC] sm:text-xl">
                    “{featuredReview.text}”
                  </blockquote>
                ) : (
                  <p className="mt-5 text-base italic text-[#9E9A92]">
                    5-star rating submitted on Google without written commentary.
                  </p>
                )}

                {featuredReview.ownerReply && (
                  <div className="mt-6 border-t border-white/[0.08] pt-4 text-sm">
                    <p className="text-xs text-[#9E9A92]">
                      <span className="font-medium text-[#C9A46E]">
                        {featuredReview.ownerReply.author}
                      </span>{' '}
                      · {featuredReview.ownerReply.dateLabel}
                    </p>
                    <p className="mt-1 text-[#D6D2CA]">“{featuredReview.ownerReply.text}”</p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  setActiveScreenshot({
                    title: `${featuredReview.author} — Google Review`,
                    subtitle: `${featuredReview.rating} ★ · ${featuredReview.dateLabel}`,
                    src: featuredReview.screenshotPath,
                  })
                }
                className="inline-flex items-center justify-center gap-2 rounded-sm border border-white/[0.12] bg-[#1A1D22] px-4 py-2.5 text-xs font-medium text-[#F4F1EC] transition-colors hover:border-[#C9A46E]/55 hover:text-[#DFBE89] whitespace-nowrap shrink-0 self-start"
              >
                <ImageIcon className="h-3.5 w-3.5 text-[#C9A46E]" aria-hidden="true" />
                <span>View Screenshot</span>
              </button>
            </div>
          </div>
        )}

        {/* Complete Compact Grid of Filtered Reviews */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {filteredReviews.map((review, idx) => {
            const selected = idx === carouselIndex;
            return (
              <button
                key={review.id}
                type="button"
                onClick={() => setCarouselIndex(idx)}
                className={`flex h-full flex-col justify-between rounded-sm border p-5 text-left transition-colors ${
                  selected
                    ? 'border-[#C9A46E]/60 bg-[#171A20]'
                    : 'border-white/[0.08] bg-[#121316] hover:border-white/20'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <StarRow rating={review.rating} />
                    <span className="text-[11px] text-[#9E9A92] whitespace-nowrap">
                      {review.dateLabel.replace('Edited ', '')}
                    </span>
                  </div>
                  <p className="mt-3 line-clamp-3 text-sm leading-[1.6] text-[#D6D2CA]">
                    {review.text ?? '5-star Google rating.'}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#F4F1EC]">
                      {review.author}
                    </p>
                    <p className="truncate text-[11px] text-[#9E9A92]">{review.reviewerMeta}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Original Google Screenshot Lightbox Modal */}
      {activeScreenshot && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeScreenshot.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 sm:p-6"
          onClick={() => setActiveScreenshot(null)}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-sm border border-white/15 bg-[#121316]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-4">
              <div>
                <h3 className="font-display text-base font-semibold text-[#F4F1EC]">
                  {activeScreenshot.title}
                </h3>
                <p className="text-xs text-[#9E9A92]">{activeScreenshot.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveScreenshot(null)}
                aria-label="Close screenshot preview"
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-white/10 text-[#F4F1EC] hover:border-[#C9A46E]/50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="bg-[#0A0B0D] p-4 sm:p-6 flex items-center justify-center">
              <img
                src={activeScreenshot.src}
                alt={activeScreenshot.title}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] w-auto rounded-sm border border-white/10 object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
