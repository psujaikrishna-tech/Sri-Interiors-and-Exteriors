import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Star,
} from 'lucide-react';
import { BUSINESS_PROFILE, SERVICES } from '../data/businessData';

interface ConsultationSectionProps {
  selectedProjectType: string;
}

const GOOGLE_PROFILE_LOOKUP_URL =
  "https://www.google.com/search?q=Sree+Interior+%26+Exterior's+Meridian+Hospital+Chennai+Tamil+Nadu";

export function ConsultationSection({ selectedProjectType }: ConsultationSectionProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [projectType, setProjectType] = useState(
    selectedProjectType || SERVICES[0].title,
  );
  const [notes, setNotes] = useState('');
  const [studioPhone, setStudioPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (selectedProjectType) {
      setProjectType(selectedProjectType);
    }
  }, [selectedProjectType]);

  const buildMessage = () => {
    const lines = [
      `Hello ${BUSINESS_PROFILE.name},`,
      `I would like to book a free consultation.`,
      ``,
      `Name: ${name.trim()}`,
      `Phone: ${phone.trim()}`,
      `Project Type: ${projectType}`,
    ];
    if (notes.trim()) {
      lines.push(`Details: ${notes.trim()}`);
    }
    lines.push(`Location: ${BUSINESS_PROFILE.location}`);
    return lines.join('\n');
  };

  const getWhatsAppUrl = (message: string) => {
    const digits = studioPhone.replace(/\D/g, '');
    const encoded = encodeURIComponent(message);
    return digits ? `https://wa.me/${digits}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    const cleanDigits = phone.replace(/\D/g, '');
    if (cleanDigits.length < 8) {
      setError('Please enter a valid contact phone number.');
      return;
    }

    const formatted = buildMessage();
    setSubmittedMessage(formatted);
    setCopied(false);
  };

  const isFormReady = name.trim().length >= 2 && phone.replace(/\D/g, '').length >= 8;
  const activeWhatsAppHref = getWhatsAppUrl(submittedMessage ?? buildMessage());

  const handleCopy = async () => {
    const text = submittedMessage ?? buildMessage();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const sanitizedStudioDigits = studioPhone.replace(/\D/g, '');

  return (
    <section
      id="contact"
      className="relative border-t border-white/[0.07] bg-[#0A0B0D] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Left Column: Verified Business Details & Direct Actions */}
          <div className="flex flex-col justify-between rounded-sm border border-white/[0.08] bg-[#121316] p-6 sm:p-9 lg:col-span-5">
            <div>
              <p className="text-xs font-medium tracking-[0.04em] text-[#C9A46E]">
                Consultation &amp; Location
              </p>
              <h2
                className="mt-3 font-display font-semibold tracking-[-0.025em] text-[#F4F1EC] leading-[1.12]"
                style={{
                  fontSize: 'clamp(1.75rem, 2.8vw, 2.35rem)',
                  textWrap: 'balance',
                }}
              >
                Start your project discussion
              </h2>
              <p className="mt-3 text-sm leading-[1.68] text-[#9E9A92]">
                Share your space requirements and preferred service below. Your inquiry is formatted
                instantly so you can message on WhatsApp or copy it in one click.
              </p>

              <div className="mt-8 space-y-5 border-t border-white/[0.08] pt-6">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 text-[#C9A46E] shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-medium text-[#F4F1EC]">
                      {BUSINESS_PROFILE.location}
                    </p>
                    <p className="mt-0.5 text-xs text-[#9E9A92]">
                      {BUSINESS_PROFILE.landmark} (per Google Maps pin)
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Star
                    className="mt-0.5 h-4 w-4 fill-[#C9A46E] text-[#C9A46E] shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-medium text-[#F4F1EC] tabular-nums">
                      {BUSINESS_PROFILE.rating.toFixed(1)} rating · {BUSINESS_PROFILE.reviewCount}{' '}
                      Google reviews
                    </p>
                    <p className="mt-0.5 text-xs text-[#9E9A92]">{BUSINESS_PROFILE.category}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 text-[#C9A46E] shrink-0" aria-hidden="true" />
                  <div className="w-full">
                    <p className="text-sm font-medium text-[#F4F1EC]">Direct phone line</p>
                    <p className="mt-0.5 text-xs leading-[1.55] text-[#9E9A92]">
                      The studio phone number was not visible in the attached Google profile
                      screenshot. Tap below to open the live Google listing and call directly.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-6 sm:grid-cols-2">
              {sanitizedStudioDigits.length >= 8 ? (
                <a
                  href={`tel:+${sanitizedStudioDigits}`}
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#1B1E24] px-4 py-3 text-xs font-semibold text-[#F4F1EC] border border-white/10 transition-colors hover:border-[#C9A46E]/55 hover:text-[#DFBE89]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#C9A46E]" aria-hidden="true" />
                  <span>Call Now</span>
                </a>
              ) : (
                <a
                  href={GOOGLE_PROFILE_LOOKUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#1B1E24] px-4 py-3 text-xs font-semibold text-[#F4F1EC] border border-white/10 transition-colors hover:border-[#C9A46E]/55 hover:text-[#DFBE89]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#C9A46E]" aria-hidden="true" />
                  <span>Call via Google</span>
                </a>
              )}

              <a
                href={BUSINESS_PROFILE.googleMapsSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-sm border border-white/[0.12] px-4 py-3 text-xs font-semibold text-[#F4F1EC] transition-colors hover:border-[#C9A46E]/55 hover:text-[#DFBE89]"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#C9A46E]" aria-hidden="true" />
                <span>Directions</span>
              </a>
            </div>
          </div>

          {/* Right Column: Interactive Consultation & WhatsApp Lead Form */}
          <div className="flex flex-col justify-between rounded-sm border border-white/[0.08] bg-[#14161A] p-6 sm:p-9 lg:col-span-7">
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="lead-name"
                    className="block text-xs font-medium text-[#D6D2CA] mb-2"
                  >
                    Full Name
                  </label>
                  <input
                    id="lead-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setError(null);
                    }}
                    placeholder="Enter your name"
                    className="w-full rounded-sm border border-white/[0.12] bg-[#0E1013] px-3.5 py-3 text-sm text-[#F4F1EC] placeholder:text-[#6B6760] transition-colors focus:border-[#C9A46E] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lead-phone"
                    className="block text-xs font-medium text-[#D6D2CA] mb-2"
                  >
                    Phone Number
                  </label>
                  <input
                    id="lead-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setError(null);
                    }}
                    placeholder="Your mobile number"
                    className="w-full rounded-sm border border-white/[0.12] bg-[#0E1013] px-3.5 py-3 text-sm text-[#F4F1EC] placeholder:text-[#6B6760] transition-colors focus:border-[#C9A46E] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="lead-project"
                    className="block text-xs font-medium text-[#D6D2CA] mb-2"
                  >
                    Project Type
                  </label>
                  <select
                    id="lead-project"
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value)}
                    className="w-full rounded-sm border border-white/[0.12] bg-[#0E1013] px-3.5 py-3 text-sm text-[#F4F1EC] transition-colors focus:border-[#C9A46E] focus:outline-none"
                  >
                    {SERVICES.map((service) => (
                      <option key={service.id} value={service.title}>
                        {service.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="studio-whatsapp"
                    className="block text-xs font-medium text-[#D6D2CA] mb-2"
                  >
                    Recipient WhatsApp (optional)
                  </label>
                  <input
                    id="studio-whatsapp"
                    type="tel"
                    value={studioPhone}
                    onChange={(e) => setStudioPhone(e.target.value)}
                    placeholder="Leave blank to pick contact in WhatsApp"
                    className="w-full rounded-sm border border-white/[0.12] bg-[#0E1013] px-3.5 py-3 text-sm text-[#F4F1EC] placeholder:text-[#6B6760] transition-colors focus:border-[#C9A46E] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="lead-notes"
                  className="block text-xs font-medium text-[#D6D2CA] mb-2"
                >
                  Requirements &amp; Budget Notes (optional)
                </label>
                <textarea
                  id="lead-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share room type, approximate size, timeline, or finish preferences..."
                  className="w-full resize-none rounded-sm border border-white/[0.12] bg-[#0E1013] px-3.5 py-3 text-sm text-[#F4F1EC] placeholder:text-[#6B6760] transition-colors focus:border-[#C9A46E] focus:outline-none"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-amber-400">
                  {error}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-sm bg-[#C9A46E] px-6 py-3 text-sm font-semibold text-[#0A0B0D] transition-colors hover:bg-[#DFBE89] active:scale-[0.98]"
                >
                  Prepare Consultation Brief
                </button>

                {isFormReady ? (
                  <a
                    href={activeWhatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      if (!submittedMessage) setSubmittedMessage(buildMessage());
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-sm border border-white/[0.14] bg-[#1B1E24] px-5 py-3 text-sm font-medium text-[#F4F1EC] transition-colors hover:border-[#C9A46E]/55 hover:text-[#DFBE89]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#C9A46E]" aria-hidden="true" />
                    <span>Open WhatsApp</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setError('Please fill in your name and phone number first.')}
                    className="inline-flex items-center justify-center gap-2 rounded-sm border border-white/[0.14] bg-[#1B1E24] px-5 py-3 text-sm font-medium text-[#F4F1EC] transition-colors hover:border-[#C9A46E]/55 hover:text-[#DFBE89]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#C9A46E]" aria-hidden="true" />
                    <span>Open WhatsApp</span>
                  </button>
                )}
              </div>
            </form>

            {/* Confirmation & Formatted Brief Preview */}
            {submittedMessage && (
              <div className="mt-6 rounded-sm border border-[#C9A46E]/35 bg-[#0F1115] p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-semibold text-[#C9A46E]">
                    Consultation message ready
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 rounded-sm border border-white/[0.12] px-3 py-1.5 text-xs font-medium text-[#F4F1EC] transition-colors hover:border-[#C9A46E]/50"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[#C9A46E]" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    <a
                      href={getWhatsAppUrl(submittedMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-sm bg-[#C9A46E] px-3 py-1.5 text-xs font-semibold text-[#0A0B0D] transition-colors hover:bg-[#DFBE89]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Send on WhatsApp</span>
                    </a>
                  </div>
                </div>
                <pre className="mt-3 whitespace-pre-wrap font-mono text-xs leading-[1.6] text-[#D6D2CA]">
                  {submittedMessage}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
