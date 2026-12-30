import { useState } from 'react';
import { ArrowDownRight, MapPin, Star } from 'lucide-react';
import { BUSINESS_PROFILE } from '../data/businessData';
import { CameraPreset, HeroScene3D } from './HeroScene3D';

interface HeroSectionProps {
  onBookClick: () => void;
}

const PRESETS: { id: CameraPreset; label: string }[] = [
  { id: 'perspective', label: 'Perspective' },
  { id: 'elevation', label: 'Elevation' },
  { id: 'plan', label: 'Floorplan' },
];

export function HeroSection({ onBookClick }: HeroSectionProps) {
  const [preset, setPreset] = useState<CameraPreset>('perspective');

  return (
    <section
      id="top"
      className="relative min-h-[calc(100svh-61px)] w-full overflow-hidden bg-[#0A0B0D] flex flex-col justify-between"
    >
      {/* Interactive 3D Architectural Canvas */}
      <HeroScene3D preset={preset} />

      {/* Readability gradient scrim keeping the right-side 3D sculpture completely open */}
      <div
        className="pointer-events-none absolute inset-0 z-[1]"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(90deg, rgba(10,11,13,0.92) 0%, rgba(10,11,13,0.72) 42%, rgba(10,11,13,0.12) 74%, rgba(10,11,13,0.35) 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-32"
        aria-hidden="true"
        style={{
          background: 'linear-gradient(to top, #0A0B0D 0%, rgba(10,11,13,0) 100%)',
        }}
      />

      {/* Main Hero Foreground Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-1 flex-col justify-center px-5 pt-16 pb-20 sm:px-8 lg:py-24">
        <div className="max-w-xl">
          <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#9E9A92]">
            <span className="inline-flex items-center gap-1.5 text-[#F4F1EC]">
              <Star className="h-3.5 w-3.5 fill-[#C9A46E] text-[#C9A46E]" aria-hidden="true" />
              <span className="font-mono tabular-nums">{BUSINESS_PROFILE.rating.toFixed(1)}</span>
              <span className="text-[#9E9A92]">
                ({BUSINESS_PROFILE.reviewCount} Google reviews)
              </span>
            </span>
            <span aria-hidden="true" className="text-white/20">
              ·
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-[#C9A46E]" aria-hidden="true" />
              <span>{BUSINESS_PROFILE.location}</span>
            </span>
          </div>

          <h1
            className="font-display font-semibold tracking-[-0.03em] text-[#F4F1EC] leading-[1.06]"
            style={{
              fontSize: 'clamp(2.35rem, 4.6vw, 4rem)',
              textWrap: 'balance',
            }}
          >
            Interiors &amp; exteriors built to your budget and daily life.
          </h1>

          <p className="mt-5 max-w-[50ch] text-[15px] leading-[1.68] text-[#B8B4AC] sm:text-base">
            {BUSINESS_PROFILE.name} designs and executes modular kitchens, sliding wardrobes,
            PVC &amp; uPVC works, and complete residential finishes near Meridian Hospital in{' '}
            {BUSINESS_PROFILE.location}.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={onBookClick}
              className="inline-flex items-center justify-center rounded-sm bg-[#C9A46E] px-6 py-3 text-sm font-semibold text-[#0A0B0D] shadow-[0_0_28px_rgba(201,164,110,0.3)] transition-all duration-200 hover:bg-[#DFBE89] hover:shadow-[0_0_34px_rgba(201,164,110,0.45)] active:scale-[0.98] whitespace-nowrap"
            >
              Book Free Consultation
            </button>

            <a
              href="#services"
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#F4F1EC] transition-colors hover:text-[#DFBE89] whitespace-nowrap"
            >
              <span>Explore Services</span>
              <ArrowDownRight
                className="h-4 w-4 text-[#C9A46E] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Sleek Camera Preset Dock (Zero Center Occlusion) */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 pb-6 sm:px-8">
        <div
          role="tablist"
          aria-label="3D architectural view presets"
          className="inline-flex items-center gap-1 rounded-sm border border-white/[0.1] bg-[#121316]/90 p-1"
        >
          {PRESETS.map((item) => {
            const active = preset === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setPreset(item.id)}
                className={`rounded-sm px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  active
                    ? 'bg-[#C9A46E] text-[#0A0B0D]'
                    : 'text-[#9E9A92] hover:text-[#F4F1EC]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[#9E9A92]">
          Move cursor to inspect geometry · {BUSINESS_PROFILE.landmark}
        </p>
      </div>
    </section>
  );
}
