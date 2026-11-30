/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CalendarCheck,
  ChevronDown,
  Clock,
  Eye,
  Maximize2,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  ScanLine,
  X,
} from 'lucide-react';
import {
  CLINIC_INFO,
  DOCTORS,
  DoctorId,
  FAQ_ITEMS,
  FIRST_VISIT_STEPS,
  SERVICES,
} from './data/clinicData';
import {
  BENTO_GALLERY_PHOTOS,
  CLINIC_PHOTOS,
  ClinicPhotoAsset,
  DOCTOR_AVATARS,
} from './images';
import { AnimatedEyeSvg } from './components/AnimatedEyeSvg';
import { ClinicImage } from './components/ClinicImage';
import { BookingSection } from './components/BookingSection';
import { RevealSection } from './components/RevealSection';

export default function App() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [preselectedDoctorId, setPreselectedDoctorId] = useState<DoctorId | null>(null);
  const [bookingTriggerCount, setBookingTriggerCount] = useState(0);
  const [activeDoctorCardOverlay, setActiveDoctorCardOverlay] = useState<DoctorId | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_ITEMS[0].id);

  // Cataract Care row expansion state (tap or hover)
  const [cataractExpanded, setCataractExpanded] = useState(false);
  const [cataractHovered, setCataractHovered] = useState(false);

  // Full-screen photo lightbox preview state
  const [lightboxPhoto, setLightboxPhoto] = useState<ClinicPhotoAsset | null>(null);

  // Scroll-driven states for Vision Strip (blur-to-sharp) & Timeline draw
  const visionRef = useRef<HTMLDivElement | null>(null);
  const [visionSharp, setVisionSharp] = useState(false);

  const timelineRef = useRef<HTMLDivElement | null>(null);
  const [timelineProgress, setTimelineProgress] = useState(0);

  // Header frosted glass on scroll
  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close lightbox on Escape key
  useEffect(() => {
    if (!lightboxPhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxPhoto(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxPhoto]);

  // Vision strip IntersectionObserver (letters start blurred and sharpen as they scroll into view)
  useEffect(() => {
    const el = visionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisionSharp(true);
          }
        });
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Self-drawing vertical timeline line on scroll
  useEffect(() => {
    const handleTimelineScroll = () => {
      const el = timelineRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const start = windowHeight * 0.8;
      const end = windowHeight * 0.25;
      const raw = (start - rect.top) / (rect.height + (start - end) * 0.5);
      const clamped = Math.max(0.12, Math.min(1, raw));
      setTimelineProgress(clamped);
    };

    handleTimelineScroll();
    window.addEventListener('scroll', handleTimelineScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleTimelineScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBookWithDoctor = (doctorId: DoctorId) => {
    setPreselectedDoctorId(doctorId);
    setBookingTriggerCount((c) => c + 1);
    scrollToSection('book-appointment');
  };

  const heroWords = ['Sharper', 'vision', 'starts', 'here.'];

  const navItems = [
    { label: 'Services', id: 'services' },
    { label: 'First Visit', id: 'first-visit' },
    { label: 'Photos', id: 'photos' },
    { label: 'Doctors', id: 'doctors' },
    { label: 'FAQ', id: 'faq' },
    { label: 'Contact', id: 'contact' },
  ];

  const clinicWhatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `Hello ${CLINIC_INFO.fullName}, I would like to inquire about an eye consultation at Magadh Colony, Gaya.`
  )}`;

  const slitLampPhoto = CLINIC_PHOTOS['slit-lamp'];
  const eyeExamPhoto = CLINIC_PHOTOS['eye-exam'];
  const cataractPhoto = CLINIC_PHOTOS['cataract-eye'];

  const isCataractOpen = cataractExpanded || cataractHovered;

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-50 text-slate-900 pb-24 md:pb-0">
      {/* HEADER: Logo icon + name + "AND RETINA CENTRE · GAYA", Book Appointment button & hamburger on mobile; links on desktop */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-slate-950/85 backdrop-blur-md border-b border-white/10 shadow-lg shadow-slate-950/20 py-3'
            : 'bg-slate-950/40 backdrop-blur-xs border-b border-white/5 py-4'
        }`}
      >
        <div className="mx-auto max-w-6xl px-5 md:px-8 flex items-center justify-between gap-3 min-w-0">
          {/* Brand Logo + Short Name + Small Label under it */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 min-w-0 group"
          >
            <div className="h-9 w-9 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-300 shrink-0 group-hover:bg-sky-500/25 transition-colors">
              <Eye className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="block text-sm sm:text-base font-bold tracking-tight text-white truncate">
                {CLINIC_INFO.shortName}
              </span>
              <span className="block text-[10px] font-semibold tracking-[0.16em] text-sky-300/90 uppercase truncate">
                {CLINIC_INFO.headerSubLabel}
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-200">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="hover:text-sky-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Header CTA & Mobile Hamburger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('book-appointment')}
              className="h-10 px-3.5 sm:px-4 rounded-xl bg-white text-slate-950 text-xs sm:text-sm font-semibold hover:bg-sky-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              Book Appointment
            </button>

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden h-10 w-10 rounded-xl bg-white/10 border border-white/15 text-white flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-slate-950/95 backdrop-blur-xl border-b border-white/10 px-5 py-4 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="w-full text-left py-2.5 px-3 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-white transition-colors flex items-center justify-between"
              >
                <span>{item.label}</span>
                <ArrowRight className="w-4 h-4 text-sky-400" />
              </button>
            ))}
            <div className="pt-2 border-t border-white/10 flex flex-col gap-2 text-xs text-slate-400 px-3">
              <span>{CLINIC_INFO.address}</span>
              <span className="text-sky-300 font-medium">{CLINIC_INFO.timings}</span>
            </div>
          </div>
        )}
      </header>

      {/* =====================================================================
          1. HERO SECTION (Deep navy, mobile order: badge, headline, paragraph,
             buttons, opening hours, eye animation, marquee)
         ===================================================================== */}
      <section
        id="top"
        className="relative bg-gradient-to-b from-[#061024] via-[#0A1936] to-[#0F244A] text-white pt-24 md:pt-32 overflow-hidden"
      >
        {/* Subtle radial atmospheric glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[360px] rounded-full bg-sky-500/15 blur-3xl"
        />

        <div className="mx-auto max-w-6xl px-5 md:px-8 pb-10 md:pb-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-center">
            {/* Left Column on Desktop / First Items on Mobile */}
            <div className="md:col-span-7 min-w-0 flex flex-col items-start">
              {/* 1. Glass Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-medium text-sky-200 mb-5">
                <ScanLine className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                <span>Advanced eye care in Gaya</span>
              </div>

              {/* 2. Headline (32-40px on mobile, wraps in 2-3 lines, focus-pull effect) */}
              <h1 className="text-[34px] leading-[1.15] sm:text-[38px] md:text-5xl lg:text-[56px] font-bold tracking-tight text-white max-w-[14ch] mb-4">
                {heroWords.map((word, index) => (
                  <span
                    key={word}
                    style={{ animationDelay: `${index * 160}ms` }}
                    className="inline-block animate-focus-word mr-[0.26em] last:mr-0"
                  >
                    {word}
                  </span>
                ))}
              </h1>

              {/* 3. Short Paragraph */}
              <p className="text-sm sm:text-base md:text-lg text-slate-200/90 leading-relaxed max-w-xl mb-6">
                Routine eye examinations and specialized retina, cataract, cornea, and
                glaucoma care at Road No. 12, Magadh Colony, Gaya. Thoughtful diagnostics
                and clear treatment plans for every stage of sight.
              </p>

              {/* 4. Buttons: Stacked full-width 52px tall on mobile; side-by-side on desktop */}
              <div className="w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-5">
                <button
                  type="button"
                  onClick={() => scrollToSection('book-appointment')}
                  className="w-full sm:w-auto h-[52px] px-7 rounded-2xl bg-white text-slate-950 font-semibold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-sky-950/30 hover:bg-sky-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <CalendarCheck className="w-4 h-4 text-sky-700 shrink-0" />
                  <span>Book Appointment</span>
                </button>

                <a
                  href={CLINIC_INFO.phoneHref}
                  className="w-full sm:w-auto h-[52px] px-7 rounded-2xl bg-white/10 backdrop-blur-md border border-white/30 text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2 hover:bg-white/15 transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 text-sky-300 shrink-0" />
                  <span>Call Now</span>
                </a>
              </div>

              {/* 5. Opening Hours Line with Clock Icon */}
              <div className="flex items-center gap-2 text-xs sm:text-sm text-sky-200/90">
                <Clock className="w-4 h-4 text-sky-300 shrink-0" />
                <span>{CLINIC_INFO.timings}</span>
              </div>
            </div>

            {/* 6. Animated SVG Eye (Centered, width min(78vw, 300px) on mobile) */}
            <div className="md:col-span-5 flex items-center justify-center min-w-0">
              <AnimatedEyeSvg />
            </div>
          </div>
        </div>

        {/* 7. Slow Marquee inside a w-full overflow-hidden wrapper */}
        <div className="w-full overflow-hidden border-t border-white/10 bg-slate-950/50 py-3.5">
          <div className="animate-marquee flex items-center">
            {[0, 1, 2].map((repeatIndex) => (
              <div key={repeatIndex} className="flex items-center shrink-0">
                {CLINIC_INFO.marqueeItems.map((item) => (
                  <div key={`${repeatIndex}-${item}`} className="flex items-center">
                    <span className="text-xs font-semibold tracking-[0.25em] text-sky-200/80 uppercase px-5">
                      {item}
                    </span>
                    <span aria-hidden="true" className="text-sky-400/60 text-xs">
                      ·
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          PLACEMENT 1: "Modern equipment" block right below the hero (slit-lamp.jpg)
          Mobile: full-width card, aspect 4:5, rounded-2xl, object-cover, glass label
                  at bottom-left "Modern eye examination equipment"
          Desktop: two columns, photo on the left; on the right the heading
                   "Precise diagnosis starts with the right equipment." and two small
                   glass chips: "Slit-lamp examination" and "Vision and refraction testing"
         ===================================================================== */}
      <RevealSection className="bg-gradient-to-b from-sky-50/90 via-white to-sky-50/40 border-b border-sky-100">
        <section
          aria-label="Modern eye examination equipment"
          className="mx-auto max-w-6xl px-5 md:px-8 py-12 md:py-20"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
            {/* Left column on desktop / Full-width card on mobile */}
            <div className="w-full min-w-0">
              <ClinicImage
                src={slitLampPhoto.src}
                alt={slitLampPhoto.alt}
                objectPosition={slitLampPhoto.objectPosition}
                fallbackGradient={slitLampPhoto.fallbackGradient}
                enableScrollZoom={true}
                onClick={() => setLightboxPhoto(slitLampPhoto)}
                className="w-full aspect-[4/5] rounded-2xl border border-sky-200/80 shadow-lg shadow-sky-950/5 cursor-pointer group"
              >
                {/* Soft dark-blue bottom gradient for legibility */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#061229]/85 via-[#0A1E40]/35 to-transparent"
                />

                {/* Glass label at bottom-left */}
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/85 backdrop-blur-md border border-white/60 text-xs sm:text-sm font-semibold text-slate-900 shadow-sm">
                    <ScanLine className="w-4 h-4 text-sky-600 shrink-0" />
                    <span>Modern eye examination equipment</span>
                  </span>
                </div>
              </ClinicImage>
            </div>

            {/* Right column on desktop: Heading and two small glass chips */}
            <div className="min-w-0 flex flex-col items-start">
              <p className="text-xs uppercase tracking-[0.22em] text-sky-700 font-semibold mb-2.5">
                / MODERN EQUIPMENT
              </p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                Precise diagnosis starts with the right equipment.
              </h2>

              <div className="mt-6 flex flex-wrap gap-3">
                <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/80 backdrop-blur-md border border-sky-200/90 shadow-xs text-xs sm:text-sm font-semibold text-slate-800">
                  <span className="h-2 w-2 rounded-full bg-sky-600" aria-hidden="true" />
                  <span>Slit-lamp examination</span>
                </span>
                <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/80 backdrop-blur-md border border-sky-200/90 shadow-xs text-xs sm:text-sm font-semibold text-slate-800">
                  <span className="h-2 w-2 rounded-full bg-sky-600" aria-hidden="true" />
                  <span>Vision and refraction testing</span>
                </span>
              </div>
            </div>
          </div>
        </section>
      </RevealSection>

      {/* =====================================================================
          2. VISION STRIP: Eye-chart style letters that start blurred and
             become sharp as they scroll into view
         ===================================================================== */}
      <RevealSection className="bg-gradient-to-b from-sky-50/60 via-white to-slate-50 border-b border-sky-100">
        <section
          ref={visionRef}
          aria-label="Vision clarity check strip"
          className="mx-auto max-w-6xl px-5 md:px-8 py-12 md:py-16"
        >
          <div className="rounded-2xl bg-white/80 backdrop-blur-md border border-sky-200/70 shadow-sm p-6 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left min-w-0">
              <p className="text-xs uppercase tracking-[0.22em] text-sky-700 font-semibold mb-2">
                / VISUAL ACUITY CHECK
              </p>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
                Sharper vision starts with a check-up.
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 max-w-lg">
                Many retinal and optic nerve conditions progress quietly before affecting
                central reading vision. Regular dilated checks help protect your sight.
              </p>
            </div>

            {/* Eye-Chart Style Snellen Letters transitioning from blurred to sharp */}
            <div className="flex items-center justify-center gap-3 sm:gap-4 md:gap-5 px-4 py-3 rounded-2xl bg-sky-50/70 border border-sky-100 shrink-0 max-w-full">
              {[
                { char: 'E', size: 'text-3xl sm:text-4xl', delay: '0ms' },
                { char: 'F', size: 'text-2xl sm:text-3xl', delay: '120ms' },
                { char: 'P', size: 'text-xl sm:text-2xl', delay: '240ms' },
                { char: 'T', size: 'text-lg sm:text-xl', delay: '360ms' },
                { char: 'O', size: 'text-base sm:text-lg', delay: '480ms' },
                { char: 'Z', size: 'text-sm sm:text-base', delay: '600ms' },
              ].map((item) => (
                <span
                  key={item.char}
                  style={{ transitionDelay: item.delay }}
                  className={`font-bold text-slate-900 tracking-widest select-none transition-all duration-1000 ease-out ${
                    item.size
                  } ${
                    visionSharp
                      ? 'blur-none opacity-100 translate-y-0'
                      : 'blur-[6px] opacity-40 translate-y-1'
                  }`}
                >
                  {item.char}
                </span>
              ))}
            </div>
          </div>
        </section>
      </RevealSection>

      {/* =====================================================================
          3. SERVICES SECTION: Numbered frosted list (01 to 06)
             PLACEMENT 3: cataract-eye.jpg on the "Cataract Care" row (64px rounded-xl
             thumbnail; expands on tap or hover to show square max-w-320px centered
             photo with caption "Cataract Care")
         ===================================================================== */}
      <RevealSection id="services" className="bg-gradient-to-b from-slate-50 via-sky-50/50 to-slate-50">
        <section className="mx-auto max-w-6xl px-5 md:px-8 py-16 md:py-24">
          <div className="max-w-2xl mb-10 md:mb-12">
            <p className="text-xs uppercase tracking-[0.22em] text-sky-700 font-semibold mb-2">
              / CLINICAL SERVICES
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
              Focused Eye &amp; Retina Care
            </h2>
            <p className="text-sm md:text-base text-slate-600 mt-2.5">
              From routine spectacle refraction to specialized medical and surgical retina
              evaluations under one roof in Magadh Colony.
            </p>
          </div>

          <div className="space-y-3.5">
            {SERVICES.map((service, idx) => {
              const isCataractRow = service.title === 'Cataract Care';

              return (
                <RevealSection key={service.number} delayMs={idx * 60}>
                  <div
                    onMouseEnter={() => {
                      if (isCataractRow) setCataractHovered(true);
                    }}
                    onMouseLeave={() => {
                      if (isCataractRow) setCataractHovered(false);
                    }}
                    onClick={() => {
                      if (isCataractRow) {
                        setCataractExpanded((prev) => !prev);
                      } else {
                        scrollToSection('book-appointment');
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-expanded={isCataractRow ? isCataractOpen : undefined}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (isCataractRow) {
                          setCataractExpanded((prev) => !prev);
                        } else {
                          scrollToSection('book-appointment');
                        }
                      }
                    }}
                    className="group rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200/80 hover:border-sky-300 hover:bg-sky-50/70 active:bg-sky-50/90 shadow-xs hover:shadow-md transition-all duration-300 p-5 md:px-7 md:py-6 cursor-pointer"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-start md:items-center gap-4 min-w-0">
                        {/* Number & Animated Scan Icon (plus 64px rounded-xl thumbnail on Cataract Care row) */}
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-sm md:text-base font-bold font-mono tabular-nums text-sky-700 bg-sky-100/80 px-2.5 py-1 rounded-lg">
                            {service.number}
                          </span>
                          <div className="h-9 w-9 rounded-xl bg-sky-50 border border-sky-200/70 flex items-center justify-center text-sky-600 group-hover:bg-sky-600 group-hover:text-white transition-colors">
                            <ScanLine className="w-4 h-4 animate-pulse" />
                          </div>

                          {isCataractRow && (
                            <ClinicImage
                              src={cataractPhoto.src}
                              alt={cataractPhoto.alt}
                              objectPosition={cataractPhoto.objectPosition}
                              fallbackGradient={cataractPhoto.fallbackGradient}
                              className="w-16 h-16 rounded-xl border border-sky-200/80 shrink-0 shadow-xs"
                            />
                          )}
                        </div>

                        <div className="min-w-0">
                          <h3 className="text-base md:text-lg font-bold text-slate-900 group-hover:text-sky-950 transition-colors">
                            {service.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600 mt-1 line-clamp-2 md:line-clamp-1">
                            {service.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 text-xs font-semibold text-sky-700 shrink-0">
                        <span className="md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                          {isCataractRow
                            ? isCataractOpen
                              ? 'Hide Preview'
                              : 'Preview Photo'
                            : 'Book Consultation'}
                        </span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5 group-active:translate-x-1.5" />
                      </div>
                    </div>

                    {/* Expanded square photo view on tap or hover for Cataract Care */}
                    {isCataractRow && (
                      <div
                        className={`overflow-hidden transition-all duration-300 ease-out ${
                          isCataractOpen
                            ? 'max-h-[420px] opacity-100 mt-5 pt-5 border-t border-sky-200/60'
                            : 'max-h-0 opacity-0'
                        }`}
                      >
                        <div className="w-full max-w-[320px] mx-auto">
                          <ClinicImage
                            src={cataractPhoto.src}
                            alt={cataractPhoto.alt}
                            objectPosition={cataractPhoto.objectPosition}
                            fallbackGradient={cataractPhoto.fallbackGradient}
                            onClick={() => setLightboxPhoto(cataractPhoto)}
                            className="w-full aspect-square rounded-2xl border border-sky-200/80 shadow-md"
                          >
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#061229]/85 via-[#0A1E40]/35 to-transparent"
                            />
                            <span className="absolute bottom-3 left-3.5 text-xs font-semibold text-white tracking-wide">
                              Cataract Care
                            </span>
                          </ClinicImage>
                          <p className="text-center text-xs font-semibold text-slate-700 mt-2">
                            Cataract Care
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </RevealSection>
              );
            })}
          </div>
        </section>
      </RevealSection>

      {/* =====================================================================
          4. YOUR FIRST VISIT: Vertical timeline whose line draws itself on scroll
             PLACEMENT 2: eye-exam.jpg attached to step 2 "Eye check-up" as a
             rounded-2xl photo card (below step text, full width, max-h-360px,
             object-position 55% 45%, thin blue scan-line sweeping over once on view)
         ===================================================================== */}
      <RevealSection id="first-visit" className="bg-white border-y border-slate-200/70">
        <section className="mx-auto max-w-6xl px-5 md:px-8 py-16 md:py-24">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
            <div className="md:col-span-5">
              <p className="text-xs uppercase tracking-[0.22em] text-sky-700 font-semibold mb-2">
                / YOUR FIRST VISIT
              </p>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
                What to Expect at the Clinic
              </h2>
              <p className="text-sm md:text-base text-slate-600 mt-3 leading-relaxed">
                Whether you are visiting for a routine vision test or a detailed retinal
                evaluation, your consultation follows three calm, structured steps.
              </p>
              <div className="mt-6 rounded-2xl bg-sky-50/80 border border-sky-100 p-4 text-xs text-slate-700 space-y-1.5">
                <p className="font-semibold text-slate-900">Helpful reminder:</p>
                <p>
                  If retina dilation drops are required, near vision may remain slightly
                  bright or blurry for 3–4 hours.
                </p>
              </div>
            </div>

            {/* Self-drawing Vertical Timeline */}
            <div ref={timelineRef} className="md:col-span-7 relative pl-8 md:pl-10">
              {/* Background Track Line */}
              <div
                aria-hidden="true"
                className="absolute left-3.5 md:left-4 top-3 bottom-3 w-0.5 bg-slate-200 rounded-full overflow-hidden"
              >
                {/* Self-drawing Active Fill Line */}
                <div
                  style={{
                    transform: `scaleY(${timelineProgress})`,
                    transformOrigin: 'top',
                  }}
                  className="w-full h-full bg-gradient-to-b from-sky-500 to-blue-700 transition-transform duration-300 ease-out"
                />
              </div>

              <div className="space-y-6">
                {FIRST_VISIT_STEPS.map((item, idx) => {
                  const stepReached = timelineProgress >= (idx + 0.35) / FIRST_VISIT_STEPS.length;
                  const isStepTwo = item.step === '02';

                  return (
                    <div
                      key={item.step}
                      className="relative rounded-2xl bg-slate-50/90 border border-slate-200/80 p-5 md:p-6 shadow-xs"
                    >
                      {/* Timeline Node */}
                      <div
                        className={`absolute -left-8 md:-left-10 top-6 h-7 w-7 rounded-full border-2 flex items-center justify-center text-xs font-bold tabular-nums transition-colors duration-300 ${
                          stepReached
                            ? 'bg-sky-600 border-sky-600 text-white shadow-sm shadow-sky-600/30'
                            : 'bg-white border-slate-300 text-slate-500'
                        }`}
                      >
                        {idx + 1}
                      </div>

                      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sky-700 block mb-1">
                        STEP {item.step}
                      </span>
                      <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                        {item.description}
                      </p>

                      {/* Placement 2: eye-exam.jpg inside Step 2 "Eye check-up" */}
                      {isStepTwo && (
                        <div className="mt-4 w-full">
                          <ClinicImage
                            src={eyeExamPhoto.src}
                            alt={eyeExamPhoto.alt}
                            objectPosition="55% 45%"
                            fallbackGradient={eyeExamPhoto.fallbackGradient}
                            scanOnceOnView={true}
                            enableScrollZoom={true}
                            onClick={() => setLightboxPhoto(eyeExamPhoto)}
                            className="w-full h-[260px] sm:h-[320px] max-h-[360px] rounded-2xl border border-sky-200/80 shadow-sm cursor-pointer"
                          >
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#061229]/80 via-[#0A1E40]/30 to-transparent"
                            />
                            <span className="absolute bottom-3 left-3.5 text-xs font-semibold text-white tracking-wide">
                              {eyeExamPhoto.caption}
                            </span>
                          </ClinicImage>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </RevealSection>

      {/* =====================================================================
          5. PHOTOS SECTION (Bento grid on desktop, single column on mobile)
             Shows all 4 photos from src/images.ts:
             - clinic-team.jpg: wide card, aspect 16:10 on mobile, rounded-2xl,
               object-cover with object-position center 30%, caption "Our clinic"
             - slit-lamp.jpg, eye-exam.jpg, cataract-eye.jpg
             - Tap a photo to open a full-screen preview with a close button
         ===================================================================== */}
      <RevealSection id="photos" className="bg-gradient-to-b from-slate-50 via-sky-50/40 to-slate-50">
        <section className="mx-auto max-w-6xl px-5 md:px-8 py-16 md:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-sky-700 font-semibold mb-2">
                / PHOTOS
              </p>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
                Inside SM Eye Hospital
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md">
              Tap any photograph to view it full-screen.
            </p>
          </div>

          {/* Single column on mobile (grid-cols-1), Bento Grid on desktop (md:grid-cols-12) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {BENTO_GALLERY_PHOTOS.map((photo, idx) => {
              // Bento layout classes for desktop while keeping strict 1-column on mobile
              let bentoGridClass = 'md:col-span-6';
              let aspectClass = 'aspect-[16/10]';

              if (photo.id === 'clinic-team') {
                bentoGridClass = 'md:col-span-8';
                aspectClass = 'aspect-[16/10] md:h-[360px] md:aspect-auto';
              } else if (photo.id === 'slit-lamp') {
                bentoGridClass = 'md:col-span-4';
                aspectClass = 'aspect-[4/5] md:h-[360px] md:aspect-auto';
              } else if (photo.id === 'eye-exam') {
                bentoGridClass = 'md:col-span-6';
                aspectClass = 'aspect-[16/10] md:h-[300px] md:aspect-auto';
              } else if (photo.id === 'cataract-eye') {
                bentoGridClass = 'md:col-span-6';
                aspectClass = 'aspect-[16/10] md:h-[300px] md:aspect-auto';
              }

              return (
                <RevealSection
                  key={photo.id}
                  delayMs={idx * 80}
                  className={`w-full min-w-0 ${bentoGridClass}`}
                >
                  <figure className="group relative w-full rounded-2xl overflow-hidden border border-sky-200/80 shadow-sm hover:shadow-xl transition-shadow bg-white">
                    <ClinicImage
                      src={photo.src}
                      alt={photo.alt}
                      objectPosition={photo.objectPosition}
                      fallbackGradient={photo.fallbackGradient}
                      enableScrollZoom={true}
                      onClick={() => setLightboxPhoto(photo)}
                      className={`w-full ${aspectClass} rounded-2xl cursor-pointer`}
                    >
                      {/* Soft dark-blue gradient at the bottom of each photo for caption readability */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#061229]/90 via-[#0A1E40]/45 to-transparent"
                      />

                      <figcaption className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-3">
                        <span className="text-sm sm:text-base font-semibold text-white tracking-tight">
                          {photo.caption}
                        </span>
                        <span
                          aria-hidden="true"
                          className="h-8 w-8 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shrink-0 group-hover:bg-white/25 transition-colors"
                        >
                          <Maximize2 className="w-4 h-4" />
                        </span>
                      </figcaption>
                    </ClinicImage>
                  </figure>
                </RevealSection>
              );
            })}
          </div>
        </section>
      </RevealSection>

      {/* =====================================================================
          6. DOCTORS: Two large cards (side by side on desktop, stacked on mobile)
             with tall avatar area, qualification, speciality chips, and slide-up
             glass overlay "Book with Dr. X"
         ===================================================================== */}
      <RevealSection id="doctors" className="bg-white border-t border-slate-200/70">
        <section className="mx-auto max-w-6xl px-5 md:px-8 py-16 md:py-24">
          <div className="max-w-2xl mb-10 md:mb-12">
            <p className="text-xs uppercase tracking-[0.22em] text-sky-700 font-semibold mb-2">
              / OUR DOCTORS
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
              Meet Our Eye Specialists
            </h2>
            <p className="text-sm md:text-base text-slate-600 mt-2.5">
              Tap or hover on a doctor card to book an appointment directly with that
              specialist preselected.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {DOCTORS.map((doc, idx) => {
              const avatar = DOCTOR_AVATARS[doc.id];
              const isOverlayOpen = activeDoctorCardOverlay === doc.id;

              return (
                <RevealSection key={doc.id} delayMs={idx * 100}>
                  <article
                    onClick={() =>
                      setActiveDoctorCardOverlay((prev) =>
                        prev === doc.id ? null : doc.id
                      )
                    }
                    className="group relative rounded-2xl bg-slate-50/80 border border-slate-200/90 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col"
                  >
                    {/* Tall Avatar Area (soft gradient with initials, easy to replace with real photo URL in images.ts) */}
                    <div
                      className={`relative h-64 sm:h-72 w-full bg-gradient-to-br ${avatar.gradientClass} flex flex-col items-center justify-center p-6 overflow-hidden`}
                    >
                      {/* Decorative subtle concentric iris rings inside avatar backdrop */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-20"
                      >
                        <div className="w-56 h-56 rounded-full border border-sky-300/50" />
                        <div className="absolute w-40 h-40 rounded-full border border-dashed border-sky-200/60" />
                      </div>

                      {avatar.src ? (
                        <img
                          src={avatar.src}
                          alt={avatar.alt}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="relative z-10 flex flex-col items-center">
                          <div className="h-24 w-24 rounded-full bg-white/10 backdrop-blur-md border border-white/25 flex items-center justify-center text-2xl sm:text-3xl font-bold text-white tracking-wider shadow-inner">
                            {avatar.initials}
                          </div>
                          <span className="mt-3 text-[11px] uppercase tracking-[0.2em] text-sky-200/90 font-medium">
                            {CLINIC_INFO.shortName}
                          </span>
                        </div>
                      )}

                      {/* Slide-up Glass Overlay with "Book with Dr. X" */}
                      <div
                        className={`absolute inset-x-3 bottom-3 rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/20 p-4 transition-all duration-300 ${
                          isOverlayOpen
                            ? 'translate-y-0 opacity-100'
                            : 'translate-y-2 opacity-95 md:translate-y-full md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleBookWithDoctor(doc.id);
                          }}
                          className="w-full h-11 px-4 rounded-lg bg-white text-slate-950 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 hover:bg-sky-50 transition-colors cursor-pointer"
                        >
                          <CalendarCheck className="w-4 h-4 text-sky-700 shrink-0" />
                          <span>Book with {doc.name}</span>
                        </button>
                      </div>
                    </div>

                    {/* Doctor Info Content */}
                    <div className="p-6 flex-1 flex flex-col justify-between bg-white">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-700">
                          {doc.qualification}
                        </p>
                        <h3 className="text-xl md:text-2xl font-bold text-slate-900 mt-1">
                          {doc.name}
                        </h3>
                        <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                          {doc.summary}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-slate-100">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-2">
                          Specialities
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {doc.specialities.map((chip) => (
                            <span
                              key={chip}
                              className="px-3 py-1 rounded-lg bg-sky-50 border border-sky-200/70 text-sky-900 text-xs font-semibold"
                            >
                              {chip}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </article>
                </RevealSection>
              );
            })}
          </div>
        </section>
      </RevealSection>

      {/* =====================================================================
          7. BOOK APPOINTMENT SECTION (Most Important: 4-step interactive card)
         ===================================================================== */}
      <RevealSection
        id="book-appointment"
        className="bg-gradient-to-b from-sky-50/90 via-blue-50/50 to-slate-50 border-t border-sky-100"
      >
        <section className="mx-auto max-w-6xl px-5 md:px-8 py-16 md:py-24">
          <div className="max-w-2xl mb-8 md:mb-10">
            <p className="text-xs uppercase tracking-[0.22em] text-sky-700 font-semibold mb-2">
              / BOOK APPOINTMENT
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
              Schedule Your Eye Check-up
            </h2>
            <p className="text-sm md:text-base text-slate-600 mt-2">
              Select your specialist, preferred date, and 30-minute consultation slot at
              SM Eye Hospital and Retina Centre.
            </p>
          </div>

          <BookingSection
            preselectedDoctorId={preselectedDoctorId}
            bookingTriggerCount={bookingTriggerCount}
          />
        </section>
      </RevealSection>

      {/* =====================================================================
          8. FAQ ACCORDION (4 Questions)
         ===================================================================== */}
      <RevealSection id="faq" className="bg-white border-t border-slate-200/70">
        <section className="mx-auto max-w-6xl px-5 md:px-8 py-16 md:py-24">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-start">
            <div className="md:col-span-5">
              <p className="text-xs uppercase tracking-[0.22em] text-sky-700 font-semibold mb-2">
                / FREQUENTLY ASKED QUESTIONS
              </p>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
                Helpful Information Before You Visit
              </h2>
              <p className="text-sm md:text-base text-slate-600 mt-3">
                Answers to common questions about booking, clinic hours, and visiting with
                family members.
              </p>
            </div>

            <div className="md:col-span-7 space-y-3">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200/90 bg-slate-50/70 overflow-hidden transition-colors"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                      className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-100/70 transition-colors"
                    >
                      <span className="text-sm sm:text-base font-bold text-slate-900">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-sky-700 shrink-0 transition-transform duration-300 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-200/50">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </RevealSection>

      {/* =====================================================================
          9. CONTACT SECTION & FOOTER
         ===================================================================== */}
      <RevealSection id="contact" className="bg-gradient-to-b from-slate-50 to-sky-50/60 border-t border-slate-200/80">
        <section className="mx-auto max-w-6xl px-5 md:px-8 py-16 md:py-24">
          <div className="max-w-2xl mb-10">
            <p className="text-xs uppercase tracking-[0.22em] text-sky-700 font-semibold mb-2">
              / VISIT OR CALL US
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
              Location &amp; Contact Details
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* Contact Card */}
            <div className="rounded-2xl bg-white/90 backdrop-blur-md border border-slate-200/90 shadow-sm p-6 md:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-sky-50 border border-sky-200/70 flex items-center justify-center text-sky-700 shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Clinic Address
                    </p>
                    <p className="text-base font-bold text-slate-900 mt-0.5">
                      {CLINIC_INFO.fullName}
                    </p>
                    <p className="text-sm text-slate-600 mt-0.5">{CLINIC_INFO.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-sky-50 border border-sky-200/70 flex items-center justify-center text-sky-700 shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Phone Number
                    </p>
                    <a
                      href={CLINIC_INFO.phoneHref}
                      className="text-base font-bold text-slate-900 hover:text-sky-700 transition-colors tabular-nums mt-0.5 inline-block"
                    >
                      {CLINIC_INFO.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-sky-50 border border-sky-200/70 flex items-center justify-center text-sky-700 shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Outpatient Timings
                    </p>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5">
                      {CLINIC_INFO.timings}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">Closed on Sundays</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-100">
                <a
                  href={CLINIC_INFO.phoneHref}
                  className="h-12 px-4 rounded-xl bg-slate-900 text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors"
                >
                  <Phone className="w-4 h-4 text-sky-300" />
                  <span>Click to Call</span>
                </a>

                <a
                  href={clinicWhatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-12 px-4 rounded-xl bg-emerald-600 text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Us</span>
                </a>
              </div>
            </div>

            {/* Detailed Embedded SVG & CSS Map Card highlighting Magadh Colony & Road No. 12 */}
            <div className="rounded-2xl bg-[#E8F1F8] border border-sky-200/90 shadow-sm p-4 sm:p-6 flex flex-col justify-between relative overflow-hidden min-h-[340px]">
              {/* Detailed Cartographic SVG Map of Magadh Colony, Gaya */}
              <svg
                viewBox="0 0 600 400"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
                role="img"
                aria-label="Illustrated street map highlighting SM Eye Hospital and Retina Centre on Road No. 12, Magadh Colony, Gaya"
              >
                <defs>
                  <pattern id="mapSubGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                    <path
                      d="M 30 0 L 0 0 0 30"
                      fill="none"
                      stroke="#CBD5E1"
                      strokeOpacity="0.35"
                      strokeWidth="0.75"
                    />
                  </pattern>
                  <linearGradient id="routeHighlight" x1="80" y1="320" x2="330" y2="175" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#0284C7" stopOpacity="0.95" />
                  </linearGradient>
                </defs>

                {/* Base Land & Subtle Coordinate Grid */}
                <rect width="600" height="400" fill="#EEF4F9" />
                <rect width="600" height="400" fill="url(#mapSubGrid)" />

                {/* Neighborhood Park & Green Zones */}
                <rect x="34" y="32" width="135" height="82" rx="12" fill="#DCFCE7" fillOpacity="0.7" stroke="#86EFAC" strokeWidth="1" />
                <rect x="436" y="42" width="132" height="96" rx="14" fill="#DCFCE7" fillOpacity="0.65" stroke="#86EFAC" strokeWidth="1" />
                <rect x="442" y="228" width="124" height="74" rx="10" fill="#E0F2FE" fillOpacity="0.75" stroke="#BAE6FD" strokeWidth="1" />

                {/* Urban Building Footprints in Magadh Colony */}
                <g fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1">
                  <rect x="54" y="148" width="52" height="36" rx="5" />
                  <rect x="118" y="148" width="48" height="36" rx="5" />
                  <rect x="54" y="218" width="66" height="42" rx="5" />
                  <rect x="132" y="218" width="36" height="42" rx="5" />
                  <rect x="214" y="52" width="68" height="44" rx="6" />
                  <rect x="296" y="52" width="84" height="44" rx="6" />
                  <rect x="214" y="122" width="58" height="42" rx="6" />
                  <rect x="214" y="216" width="76" height="46" rx="6" />
                  <rect x="304" y="216" width="88" height="46" rx="6" />
                  <rect x="444" y="160" width="56" height="38" rx="5" />
                  <rect x="510" y="160" width="48" height="38" rx="5" />
                </g>

                {/* Highlighted Clinic Building Footprint on Road No. 12 */}
                <rect
                  x="292"
                  y="118"
                  width="96"
                  height="50"
                  rx="8"
                  fill="#BAE6FD"
                  stroke="#0284C7"
                  strokeWidth="1.75"
                />

                {/* Secondary Neighborhood Roads (Road No. 10, 11, 13) */}
                <g stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round">
                  <line x1="0" y1="112" x2="600" y2="112" />
                  <line x1="0" y1="278" x2="600" y2="278" />
                  <line x1="414" y1="0" x2="414" y2="400" />
                  <path d="M 60 0 L 60 112 L 24 200 L 24 400" />
                </g>

                {/* Primary Arterial Corridor (Magadh Colony Main Road & Road No. 12) */}
                <g stroke="#CBD5E1" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="0" y1="194" x2="600" y2="194" />
                  <line x1="190" y1="0" x2="190" y2="400" />
                </g>
                <g stroke="#FFFFFF" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="0" y1="194" x2="600" y2="194" />
                  <line x1="190" y1="0" x2="190" y2="400" />
                </g>

                {/* Dashed Navigation Route Leading Along Magadh Colony Main Rd -> Road No. 12 */}
                <path
                  d="M 190 360 L 190 194 L 340 194 L 340 168"
                  stroke="url(#routeHighlight)"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 190 360 L 190 194 L 340 194 L 340 168"
                  stroke="#E0F2FE"
                  strokeWidth="1.75"
                  strokeDasharray="5 6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Map Street & Area Labels */}
                <text
                  x="96"
                  y="109"
                  fill="#64748B"
                  fontSize="8.5"
                  fontWeight="600"
                  letterSpacing="1.2"
                  fontFamily="Inter, sans-serif"
                >
                  ROAD NO. 11
                </text>
                <text
                  x="438"
                  y="197"
                  fill="#0369A1"
                  fontSize="9.5"
                  fontWeight="700"
                  letterSpacing="1.4"
                  fontFamily="Inter, sans-serif"
                >
                  ROAD NO. 12
                </text>
                <text
                  x="72"
                  y="281"
                  fill="#64748B"
                  fontSize="8.5"
                  fontWeight="600"
                  letterSpacing="1.2"
                  fontFamily="Inter, sans-serif"
                >
                  ROAD NO. 13
                </text>
                <text
                  x="190"
                  y="320"
                  fill="#475569"
                  fontSize="9"
                  fontWeight="700"
                  letterSpacing="1.5"
                  fontFamily="Inter, sans-serif"
                  transform="rotate(-90 190 320)"
                >
                  MAGADH COLONY MAIN RD
                </text>
                <text
                  x="466"
                  y="88"
                  fill="#15803D"
                  fillOpacity="0.75"
                  fontSize="8.5"
                  fontWeight="600"
                  letterSpacing="1"
                  fontFamily="Inter, sans-serif"
                >
                  MAGADH COLONY
                </text>
                <text
                  x="466"
                  y="101"
                  fill="#15803D"
                  fillOpacity="0.65"
                  fontSize="8"
                  fontWeight="500"
                  letterSpacing="0.8"
                  fontFamily="Inter, sans-serif"
                >
                  GAYA · 823001
                </text>
              </svg>

              {/* Top Row: Area Badge & Compass Indicator */}
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 backdrop-blur-md border border-sky-200/90 shadow-xs text-[11px] font-semibold uppercase tracking-wider text-sky-950">
                  <span className="h-2 w-2 rounded-full bg-sky-600" aria-hidden="true" />
                  <span>ROAD NO. 12 · MAGADH COLONY</span>
                </span>

                <div
                  aria-hidden="true"
                  className="h-8 px-2.5 rounded-xl bg-white/90 backdrop-blur-md border border-slate-200/80 shadow-xs flex items-center gap-1.5 text-[10px] font-bold text-slate-600 tracking-wider"
                >
                  <span className="text-sky-600">N</span>
                  <span>↑</span>
                  <span className="text-slate-300">|</span>
                  <span className="font-mono tabular-nums">GAYA</span>
                </div>
              </div>

              {/* Center Interactive Pulsing Location Marker for SM Eye Hospital */}
              <div className="relative z-10 my-8 flex flex-col items-center justify-center">
                <div className="relative flex items-center justify-center">
                  {/* Outer pulsing radar rings */}
                  <span
                    aria-hidden="true"
                    className="absolute h-16 w-16 rounded-full bg-sky-500/25 animate-ping"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute h-11 w-11 rounded-full bg-sky-500/20 border border-sky-400/50 animate-pulse"
                  />

                  {/* Core Hospital Map Pin */}
                  <div className="relative z-10 h-9 w-9 rounded-full bg-sky-600 border-2 border-white shadow-lg shadow-sky-900/30 flex items-center justify-center text-white">
                    <MapPin className="w-4 h-4" />
                  </div>
                </div>

                {/* Floating Pin Callout Pill */}
                <div className="mt-2.5 px-3.5 py-1.5 rounded-xl bg-slate-950/90 backdrop-blur-md border border-sky-400/40 shadow-md text-center">
                  <p className="text-xs font-bold text-white leading-tight">
                    {CLINIC_INFO.shortName}
                  </p>
                  <p className="text-[10px] font-medium text-sky-300 tracking-wide">
                    Road No. 12, Magadh Colony
                  </p>
                </div>
              </div>

              {/* Bottom Frosted Address & Action Bar */}
              <div className="relative z-10 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200/90 p-3.5 sm:p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {CLINIC_INFO.fullName}
                  </p>
                  <p className="text-xs text-slate-600">{CLINIC_INFO.address}</p>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${CLINIC_INFO.fullName}, ${CLINIC_INFO.address}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 h-10 px-4 rounded-lg bg-sky-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-sky-700 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Open Map</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </RevealSection>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 py-12">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-slate-800/80">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="h-8 w-8 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-300 shrink-0">
                  <Eye className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-sm font-bold text-white">
                    {CLINIC_INFO.shortName}
                  </span>
                  <span className="block text-[10px] font-semibold tracking-[0.16em] text-sky-300 uppercase">
                    {CLINIC_INFO.headerSubLabel}
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {CLINIC_INFO.fullName} — Routine eye examinations, retina, cornea,
                cataract, and glaucoma care in Gaya, Bihar.
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white mb-2.5">
                Address &amp; Phone
              </p>
              <p className="text-xs text-slate-300 leading-relaxed">
                {CLINIC_INFO.address}
              </p>
              <p className="text-xs text-sky-300 font-semibold tabular-nums mt-2">
                Phone: {CLINIC_INFO.phone}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white mb-2.5">
                Clinic Timings
              </p>
              <p className="text-xs text-slate-300">{CLINIC_INFO.timings}</p>
              <p className="text-xs text-slate-400 mt-1.5">
                Doctors: Dr. Mithun Das (MBBS, MS Ophthalmology) &amp; Dr. Sushmita
                Chaudhary (XYZ)
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} {CLINIC_INFO.fullName}. All rights reserved.</p>
            <p>Front-end demo experience · Bookings are stored in memory only.</p>
          </div>
        </div>
      </footer>

      {/* FULL-SCREEN LIGHTBOX PREVIEW MODAL */}
      {lightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhoto.caption}
          onClick={() => setLightboxPhoto(null)}
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md p-4 sm:p-6 flex flex-col items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl rounded-2xl overflow-hidden bg-slate-900 border border-white/15 shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close photo preview"
              onClick={() => setLightboxPhoto(null)}
              className="absolute top-3.5 right-3.5 z-20 h-10 w-10 rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-slate-900 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="max-h-[78vh] w-full flex items-center justify-center bg-slate-950 overflow-hidden">
              <img
                src={lightboxPhoto.src}
                alt={lightboxPhoto.alt}
                style={{ objectPosition: lightboxPhoto.objectPosition || 'center center' }}
                className="max-h-[78vh] w-full object-contain"
              />
            </div>

            <div className="p-4 sm:px-6 bg-gradient-to-t from-[#061229] to-slate-900 border-t border-white/10 flex items-center justify-between gap-4">
              <p className="text-sm sm:text-base font-semibold text-white">
                {lightboxPhoto.caption}
              </p>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                className="px-3.5 py-1.5 rounded-lg bg-white/10 border border-white/20 text-xs font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE STICKY BOTTOM BAR ("Call" and "Book Appointment", respects safe-area inset) */}
      <div className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-md border-t border-white/15 px-4 pt-2.5 pb-safe shadow-2xl">
        <div className="grid grid-cols-2 gap-2.5 max-w-md mx-auto">
          <a
            href={CLINIC_INFO.phoneHref}
            className="h-11 rounded-xl bg-white/10 border border-white/20 text-white text-xs font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition-transform"
          >
            <Phone className="w-4 h-4 text-sky-300 shrink-0" />
            <span>Call</span>
          </a>

          <button
            type="button"
            onClick={() => scrollToSection('book-appointment')}
            className="h-11 rounded-xl bg-white text-slate-950 text-xs font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition-transform cursor-pointer"
          >
            <CalendarCheck className="w-4 h-4 text-sky-700 shrink-0" />
            <span>Book Appointment</span>
          </button>
        </div>
      </div>
    </div>
  );
}
