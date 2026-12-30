import { BUSINESS_PROFILE } from '../data/businessData';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/[0.08] bg-[#0A0B0D] py-10">
      <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-8">
        <div>
          <a
            href="#top"
            className="font-display text-base font-semibold tracking-[-0.02em] text-[#F4F1EC] hover:text-[#DFBE89] transition-colors"
          >
            {BUSINESS_PROFILE.name}
          </a>
          <p className="mt-1 text-xs text-[#9E9A92]">
            {BUSINESS_PROFILE.category} · {BUSINESS_PROFILE.location} · {BUSINESS_PROFILE.landmark}
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-6 text-xs text-[#9E9A92]" aria-label="Footer navigation">
          <a href="#services" className="hover:text-[#F4F1EC] transition-colors">
            Services
          </a>
          <a href="#reviews" className="hover:text-[#F4F1EC] transition-colors">
            Reviews
          </a>
          <a href="#contact" className="hover:text-[#F4F1EC] transition-colors">
            Consultation
          </a>
          <span className="text-[#6B6760]">© {year}</span>
        </nav>
      </div>
    </footer>
  );
}
