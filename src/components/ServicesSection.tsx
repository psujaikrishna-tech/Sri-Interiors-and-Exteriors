import { SERVICES } from '../data/businessData';
import { TiltServiceCard } from './TiltServiceCard';

interface ServicesSectionProps {
  onSelectService: (serviceTitle: string) => void;
}

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  return (
    <section
      id="services"
      className="relative border-t border-white/[0.07] bg-[#0A0B0D] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.04em] text-[#C9A46E]">
              Core Capabilities
            </p>
            <h2
              className="mt-3 font-display font-semibold tracking-[-0.025em] text-[#F4F1EC] leading-[1.12]"
              style={{
                fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)',
                textWrap: 'balance',
              }}
            >
              Practical craftsmanship across interiors and exteriors
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-[1.65] text-[#9E9A92]">
            Every service listed reflects real scope delivered for homeowners in Chennai—from
            modular kitchens and wardrobes to PVC and uPVC installations.
          </p>
        </div>

        {/* Asymmetric 3-column architectural grid (first card spans 2 columns) */}
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {SERVICES.map((service) => (
            <TiltServiceCard
              key={service.id}
              service={service}
              onSelectService={onSelectService}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
