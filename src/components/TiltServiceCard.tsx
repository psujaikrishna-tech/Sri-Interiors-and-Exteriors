import { useRef, useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  ChefHat,
  Layers,
  PanelsTopLeft,
  Sparkles,
} from 'lucide-react';
import type { ServiceItem } from '../data/businessData';

interface TiltServiceCardProps {
  service: ServiceItem;
  onSelectService: (serviceTitle: string) => void;
}

const ICONS = {
  ChefHat,
  PanelsTopLeft,
  Layers,
  Sparkles,
  Building2,
};

export function TiltServiceCard({ service, onSelectService }: TiltServiceCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [transform, setTransform] = useState<string>('perspective(900px) rotateX(0deg) rotateY(0deg)');
  const [sheen, setSheen] = useState<{ x: number; y: number; visible: boolean }>({
    x: 50,
    y: 50,
    visible: false,
  });

  const Icon = ICONS[service.iconName];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 9;
    const rotateX = (0.5 - py) * 9;
    setTransform(
      `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(0)`,
    );
    setSheen({ x: px * 100, y: py * 100, visible: true });
  };

  const handlePointerLeave = () => {
    setTransform('perspective(900px) rotateX(0deg) rotateY(0deg)');
    setSheen((prev) => ({ ...prev, visible: false }));
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform,
        transition: sheen.visible
          ? 'transform 90ms cubic-bezier(0.16, 1, 0.3, 1)'
          : 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className={`tilt-card group relative flex flex-col justify-between overflow-hidden rounded-sm border border-white/[0.08] bg-[#121316] p-6 sm:p-8 hover:border-[#C9A46E]/45 ${
        service.featured ? 'md:col-span-2' : 'md:col-span-1'
      }`}
    >
      {/* Subtle cursor-following specular sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: sheen.visible ? 1 : 0,
          background: `radial-gradient(360px circle at ${sheen.x}% ${sheen.y}%, rgba(201,164,110,0.11), transparent 62%)`,
        }}
      />

      <div className="relative z-10">
        <div className="flex items-start justify-between gap-4">
          <span className="font-mono text-xs tabular-nums text-[#C9A46E]">
            {service.index}.
          </span>
          <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-white/[0.08] bg-[#17191D] text-[#C9A46E] transition-colors group-hover:border-[#C9A46E]/40">
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} aria-hidden="true" />
          </div>
        </div>

        <h3 className="mt-6 font-display text-xl font-semibold tracking-[-0.02em] text-[#F4F1EC] sm:text-2xl">
          {service.title}
        </h3>
        <p className="mt-1.5 text-sm font-medium text-[#C9A46E]/90">{service.subtitle}</p>
        <p className="mt-4 max-w-[60ch] text-[15px] leading-[1.65] text-[#9E9A92]">
          {service.description}
        </p>

        {/* Unboxed editorial scope list */}
        <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-2 border-t border-white/[0.07] pt-5 text-sm text-[#D6D2CA] sm:grid-cols-2">
          {service.scope.map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span className="h-px w-2.5 bg-[#C9A46E]/70 shrink-0" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Bottom finish palette & inquiry action */}
      <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-5">
        <div className="flex items-center gap-3" aria-label="Typical material finishes">
          <div className="flex items-center -space-x-1">
            {service.materialPalette.map((swatch) => (
              <span
                key={swatch.label}
                title={swatch.label}
                className="h-4 w-4 rounded-full border border-white/20"
                style={{ backgroundColor: swatch.hex }}
              />
            ))}
          </div>
          <span className="text-xs text-[#9E9A92]">
            {service.materialPalette.map((s) => s.label).join(' · ')}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectService(service.title)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#F4F1EC] transition-colors hover:text-[#DFBE89] whitespace-nowrap shrink-0"
        >
          <span>Inquire</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-[#C9A46E]" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
