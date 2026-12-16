import { ArrowUpRight, Globe, Mail, MapPin, Phone } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BRAND } from '../../config/brand';
import BrandCrest from '../common/BrandCrest';
import { InstagramIcon, XIcon } from '../common/SocialIcons';

const CURRENT_YEAR = new Date().getFullYear();

const FALLBACK_INSTAGRAM_PHOTOS = [
  { id: 'ig-1', image_url: '/images/gallery/maraas-1.jpg', title: 'Royal Wedding Couple' },
  { id: 'ig-2', image_url: '/images/gallery/maraas-2.png', title: 'Grooming & Makeup Artistry' },
  { id: 'ig-3', image_url: '/images/gallery/maraas-3.png', title: 'Groom by MARAAS' },
  { id: 'ig-4', image_url: '/images/gallery/maraas-4.png', title: 'Signature Hair Finishing' },
  { id: 'ig-5', image_url: '/images/gallery/maraas-5.png', title: 'Ivory Sherwani Groom Look' },
  { id: 'ig-6', image_url: '/images/gallery/maraas-6.png', title: 'Classic Tuxedo Reception Look' },
];

export default function Footer({ services = [], gallery = [] }) {
  const navigate = useNavigate();
  const igPhotos = (gallery.length > 0 ? gallery : FALLBACK_INSTAGRAM_PHOTOS).slice(0, 6);

  const goTo = (id, path) => {
    if (path) navigate(path);
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  return (
    <footer className="overflow-hidden border-t border-[#7E1025]/15 bg-[#FAF7F8] text-[#1A1013]">
      {/* On Instagram Showcase Strip */}
      <div className="border-b border-[#7E1025]/10 bg-white pt-12 pb-1">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4 pb-6 sm:px-6 lg:px-8">
          <div>
            <p className="font-serif-accent text-sm italic text-[#7E1025]">On Instagram</p>
            <a
              href={BRAND.socials.instagram}
              target="_blank"
              rel="noreferrer"
              className="mt-0.5 inline-block font-display text-xl font-bold tracking-tight text-[#1A1013] transition-colors hover:text-[#7E1025] sm:text-2xl"
            >
              @maraas.salon.guruvayur
            </a>
          </div>
          <a
            href={BRAND.socials.instagram}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-[#7E1025]/25 bg-[#FAF7F8] px-5 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#7E1025] transition-all hover:border-[#7E1025] hover:bg-[#7E1025] hover:text-white"
          >
            <InstagramIcon className="h-3.5 w-3.5" />
            Follow us
          </a>
        </div>

        <div className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-6">
          {igPhotos.map((item, idx) => {
            const targetUrl =
              idx === 0
                ? BRAND.socials.instagram
                : idx === 1
                  ? BRAND.socials.groomInstagram
                  : idx % 2 === 1
                    ? BRAND.socials.groomInstagram
                    : BRAND.socials.instagram;
            return (
              <a
                key={item.id}
                href={targetUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`View ${item.title || 'MARAAS Men Salon'} on Instagram`}
                className="group relative aspect-square overflow-hidden bg-[#F5EFF1]"
              >
                <img
                  src={item.image_url}
                  alt={item.title || 'MARAAS Men Salon Instagram'}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-[#7E1025]/45 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#7E1025] shadow-md">
                    <InstagramIcon className="h-4 w-4" />
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3.5">
              <BrandCrest className="h-11 w-14 shrink-0" />
              <div>
                <span className="block font-display text-lg font-extrabold tracking-[0.28em] text-[#1A1013]">
                  {BRAND.name}
                </span>
                <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#5B4B50]">
                  <span className="inline-block h-[1.5px] w-3 bg-[#7E1025]" />
                  {BRAND.subName}
                  <span className="inline-block h-[1.5px] w-3 bg-[#7E1025]" />
                </span>
                <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.24em] text-[#7E1025]">
                  {BRAND.tagline}
                </span>
              </div>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#5B4B50]">
              Where bespoke tailoring meets modern men&apos;s grooming. Reserve your chair for precision hair, skin rituals, and editorial makeup styling.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href={BRAND.socials.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#7E1025]/20 bg-white text-[#7E1025] transition-colors hover:border-[#7E1025] hover:bg-[#7E1025] hover:text-white"
              >
                <InstagramIcon className="h-4 w-4" />
              </a>
              <a
                href={BRAND.socials.twitter}
                target="_blank"
                rel="noreferrer"
                aria-label="X / Twitter"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#7E1025]/20 bg-white text-[#7E1025] transition-colors hover:border-[#7E1025] hover:bg-[#7E1025] hover:text-white"
              >
                <XIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div className="sm:col-span-4 lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-[0.24em] text-[#7E1025]">
              Navigation
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#5B4B50]">
              {[
                ['Home', 'hero', '/'],
                ['Services', 'services', '/services'],
                ['The Craft', 'craft', '/craft'],
                ['Gallery', 'gallery', '/gallery'],
                ['About', 'about', '/about'],
                ['Contact', 'contact', '/contact'],
              ].map(([label, id, path]) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => goTo(id, path)}
                    className="transition-colors hover:text-[#7E1025]"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="sm:col-span-4 lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.24em] text-[#7E1025]">
              Signature Services
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#5B4B50]">
              {(services.length > 0
                ? services.slice(0, 6)
                : [
                    { id: 1, name: 'Hair Cutting' },
                    { id: 2, name: 'Beard Cutting' },
                    { id: 3, name: 'Customized Hair Cutting' },
                    { id: 4, name: 'Gold Facial' },
                    { id: 5, name: 'Hydra Facial' },
                    { id: 6, name: 'Wedding Package' },
                  ]
              ).map((svc) => (
                <li key={svc.id}>
                  <button
                    type="button"
                    onClick={() => goTo('services', '/services')}
                    className="transition-colors hover:text-[#7E1025]"
                  >
                    {svc.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & CTA */}
          <div className="sm:col-span-4 lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.24em] text-[#7E1025]">
              Salon Concierge
            </h3>
            <ul className="mt-5 space-y-3.5 text-sm text-[#5B4B50]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7E1025]" />
                <a
                  href={BRAND.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#7E1025]"
                >
                  {BRAND.address}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#7E1025]" />
                <span>{BRAND.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#7E1025]" />
                <span>{BRAND.email}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Globe className="h-4 w-4 shrink-0 text-[#7E1025]" />
                <a
                  href={BRAND.websiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#7E1025]"
                >
                  maraasmen.com
                </a>
              </li>
            </ul>

            <button
              type="button"
              onClick={() => goTo('booking', '/booking')}
              className="btn-gold mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em]"
            >
              Book Appointment
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#7E1025]/15 pt-8 text-xs text-[#7A686E] sm:flex-row">
          <p>
            &copy; {CURRENT_YEAR} {BRAND.name} {BRAND.subName}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <button type="button" onClick={() => goTo('contact', '/contact')} className="hover:text-[#7E1025]">
              Privacy Policy
            </button>
            <button type="button" onClick={() => goTo('booking', '/booking')} className="hover:text-[#7E1025]">
              Booking Terms
            </button>
            <Link to="/admin" className="font-semibold text-[#7E1025] hover:text-[#5C0A1A]">
              Staff Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
