import { useState } from 'react';
import { Menu, Star, X } from 'lucide-react';
import { BUSINESS_PROFILE } from '../data/businessData';

interface HeaderProps {
  onBookClick: () => void;
}

const NAV_LINKS = [
  { label: 'Services', href: '#services' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Contact', href: '#contact' },
];

export function Header({ onBookClick }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.08] bg-[#0A0B0D]/92">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        {/* Brand Zone */}
        <a
          href="#top"
          className="font-display text-[17px] font-semibold tracking-[-0.02em] text-[#F4F1EC] whitespace-nowrap shrink-0 transition-colors hover:text-[#DFBE89]"
        >
          {BUSINESS_PROFILE.name}
        </a>

        {/* Navigation Zone */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm text-[#9E9A92]"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#F4F1EC]"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#reviews"
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-[#F4F1EC] transition-colors hover:text-[#DFBE89]"
            title="Verified Google Business rating"
          >
            <Star className="h-3.5 w-3.5 fill-[#C9A46E] text-[#C9A46E]" aria-hidden="true" />
            <span className="font-mono text-xs tabular-nums">{BUSINESS_PROFILE.rating.toFixed(1)}</span>
            <span className="text-xs text-[#9E9A92]">({BUSINESS_PROFILE.reviewCount})</span>
          </a>
        </nav>

        {/* Primary Action Zone */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onBookClick}
            className="hidden sm:inline-flex items-center justify-center rounded-sm bg-[#C9A46E] px-4 py-2 text-xs font-semibold tracking-[0.01em] text-[#0A0B0D] whitespace-nowrap shrink-0 shadow-[0_0_24px_rgba(201,164,110,0.28)] transition-all duration-200 hover:bg-[#DFBE89] hover:shadow-[0_0_30px_rgba(201,164,110,0.42)] active:scale-[0.98]"
          >
            Book Free Consultation
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-white/10 text-[#F4F1EC] md:hidden"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-white/[0.08] bg-[#0F1114] px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-sm text-[#F4F1EC] border-b border-white/[0.06]"
              >
                {item.label}
              </a>
            ))}
            <div className="flex items-center gap-2 py-2 text-xs text-[#9E9A92]">
              <Star className="h-3.5 w-3.5 fill-[#C9A46E] text-[#C9A46E]" aria-hidden="true" />
              <span className="font-mono tabular-nums text-[#F4F1EC]">
                {BUSINESS_PROFILE.rating.toFixed(1)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{BUSINESS_PROFILE.reviewCount} Google reviews</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onBookClick();
              }}
              className="mt-1 w-full rounded-sm bg-[#C9A46E] px-4 py-3 text-sm font-semibold text-[#0A0B0D] transition-colors hover:bg-[#DFBE89]"
            >
              Book Free Consultation
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
