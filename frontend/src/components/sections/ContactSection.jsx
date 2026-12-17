import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useRef } from 'react';
import { BRAND } from '../../config/brand';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { InstagramIcon, XIcon } from '../common/SocialIcons';

export default function ContactSection() {
  const sectionRef = useRef(null);

  useScrollReveal(sectionRef, '.contact-reveal');

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[#7E1025]/10 bg-white py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="contact-reveal text-center">
          <p className="text-xs font-bold uppercase tracking-[0.34em] text-[#7E1025]">
            Visit The Lounge
          </p>
          <h2 className="font-heading mt-3 text-3xl font-bold uppercase tracking-[-0.01em] text-[#1A1013] sm:text-5xl">
            CONTACT &amp; <span className="text-gold-gradient">LOCATION</span>
          </h2>
        </div>

        <div className="mt-14 grid items-stretch gap-8 lg:grid-cols-12">
          {/* Left Column: Salon Info */}
          <div className="contact-reveal min-w-0 lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-3xl border border-[#7E1025]/15 bg-[#FAF7F8] p-7">
              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#7E1025]/25 bg-[#7E1025]/10 text-[#7E1025]">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7E1025]">
                      Address
                    </p>
                    <p className="mt-1 text-sm text-[#1A1013]">{BRAND.address}</p>
                    <a
                      href={BRAND.mapUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#7E1025] underline decoration-[#7E1025]/40 underline-offset-4 hover:text-[#5C0A1A]"
                    >
                      Open in Google Maps
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#7E1025]/25 bg-[#7E1025]/10 text-[#7E1025]">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7E1025]">
                      Concierge Phone
                    </p>
                    <p className="mt-1 text-sm text-[#1A1013]">{BRAND.phone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#7E1025]/25 bg-[#7E1025]/10 text-[#7E1025]">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7E1025]">
                      Email
                    </p>
                    <p className="mt-1 text-sm text-[#1A1013]">{BRAND.email}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#7E1025]/25 bg-[#7E1025]/10 text-[#7E1025]">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div className="w-full">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7E1025]">
                      Business Hours
                    </p>
                    <div className="mt-2 space-y-1.5 text-xs sm:text-sm">
                      {BRAND.hours.map((row) => (
                        <div key={row.day} className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-[#5B4B50]">
                          <span>{row.day}</span>
                          <span className="font-semibold text-[#1A1013]">{row.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#7E1025]/15 pt-5">
                <a
                  href={BRAND.socials.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#7E1025]/20 bg-white px-4 py-2 text-xs font-medium text-[#1A1013] transition-colors hover:border-[#7E1025] hover:bg-[#7E1025] hover:text-white"
                >
                  <InstagramIcon className="h-3.5 w-3.5" />
                  Instagram
                </a>
                <a
                  href={BRAND.socials.twitter}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#7E1025]/20 bg-white px-4 py-2 text-xs font-medium text-[#1A1013] transition-colors hover:border-[#7E1025] hover:bg-[#7E1025] hover:text-white"
                >
                  <XIcon className="h-3.5 w-3.5" />
                  X / Twitter
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Large Clickable Google Map */}
          <div className="contact-reveal min-w-0 lg:col-span-7">
            <a
              href={BRAND.mapUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${BRAND.name} location in Google Maps`}
              className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#7E1025]/20 bg-[#FAF7F8] shadow-[0_20px_50px_-24px_rgba(126,16,37,0.16)] transition-colors hover:border-[#7E1025]/60"
            >
              <div className="relative flex-1 min-h-[300px] sm:min-h-[380px]">
                <iframe
                  title={`${BRAND.name} Map Location`}
                  src={BRAND.mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="pointer-events-none h-full min-h-[300px] w-full border-0 opacity-95 transition-opacity group-hover:opacity-100 sm:min-h-[380px]"
                />
              </div>
              <div className="flex items-center justify-center gap-2 border-t border-[#7E1025]/15 bg-[#7E1025] px-4 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-white transition-colors group-hover:bg-[#5C0A1A]">
                <MapPin className="h-4 w-4" />
                Get Directions on Google Maps
              </div>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
