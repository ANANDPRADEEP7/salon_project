import { ArrowUpRight, Award } from 'lucide-react';
import { useRef } from 'react';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { InstagramIcon, LinkedInIcon, XIcon } from '../common/SocialIcons';

export default function TeamSection({ barbers = [], loading, onBookBarber }) {
  const sectionRef = useRef(null);
  useScrollReveal(sectionRef, '.team-reveal', !loading && barbers.length > 0);

  return (
    <section
      id="team"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[#7E1025]/10 bg-[#FAF7F8] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="team-reveal text-center">
          <p className="text-xs font-bold uppercase tracking-[0.34em] text-[#7E1025]">
            Master Artisans
          </p>
          <h2 className="mt-3 font-display text-3xl font-black uppercase tracking-tight text-[#1A1013] sm:text-5xl">
            MEET THE <span className="text-gold-gradient">BARBER TEAM</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#5B4B50] sm:text-base">
            Select your preferred master barber when booking. Each chair is dedicated to bespoke precision and unhurried artistry.
          </p>
        </div>

        {loading ? (
          <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-[430px] animate-pulse rounded-3xl bg-white" />
            ))}
          </div>
        ) : (
          <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {barbers.map((barber) => (
              <article
                key={barber.id}
                className="team-reveal group flex flex-col overflow-hidden rounded-3xl border border-[#7E1025]/15 bg-white shadow-[0_14px_38px_-22px_rgba(126,16,37,0.18)] transition-all duration-500 hover:-translate-y-1.5 hover:border-[#7E1025]/45 hover:shadow-[0_24px_60px_-20px_rgba(126,16,37,0.28)]"
              >
                <div className="relative h-72 overflow-hidden bg-[#F5EFF1] sm:h-80">
                  <img
                    src={barber.avatar_url}
                    alt={barber.name}
                    loading="lazy"
                    className="h-full w-full object-cover object-top luxury-photo-grade group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#24060D]/80 via-transparent to-transparent" />

                  <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#7E1025] shadow-sm backdrop-blur-md">
                    <Award className="h-3 w-3" />
                    {barber.experience_years} Yrs Exp
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-xl font-bold uppercase tracking-wide text-[#1A1013]">
                    {barber.name}
                  </h3>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#7E1025]">
                    {barber.specialization}
                  </p>
                  <p className="mt-3 flex-1 text-xs leading-relaxed text-[#5B4B50]">{barber.bio}</p>

                  <div className="mt-5 flex items-center justify-between border-t border-[#7E1025]/10 pt-4">
                    <div className="flex items-center gap-2">
                      {barber.instagram_url && (
                        <a
                          href={barber.instagram_url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${barber.name} Instagram`}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#7E1025]/20 text-[#5B4B50] transition-colors hover:border-[#7E1025] hover:bg-[#7E1025] hover:text-white"
                        >
                          <InstagramIcon className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {barber.twitter_url && (
                        <a
                          href={barber.twitter_url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${barber.name} X`}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#7E1025]/20 text-[#5B4B50] transition-colors hover:border-[#7E1025] hover:bg-[#7E1025] hover:text-white"
                        >
                          <XIcon className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {barber.linkedin_url && (
                        <a
                          href={barber.linkedin_url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${barber.name} LinkedIn`}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#7E1025]/20 text-[#5B4B50] transition-colors hover:border-[#7E1025] hover:bg-[#7E1025] hover:text-white"
                        >
                          <LinkedInIcon className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onBookBarber(barber.id)}
                      className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.16em] text-[#7E1025] transition-colors hover:text-[#5C0A1A]"
                    >
                      Book
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
