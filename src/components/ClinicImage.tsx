import React, { useEffect, useRef, useState } from 'react';
import { Eye } from 'lucide-react';

interface ClinicImageProps {
  src: string;
  alt: string;
  objectPosition?: string;
  fallbackGradient?: string;
  className?: string;
  imgClassName?: string;
  enableScrollZoom?: boolean;
  scanOnceOnView?: boolean;
  children?: React.ReactNode;
  onClick?: () => void;
}

/**
 * Resilient image wrapper that provides:
 * - Lazy loading (`loading="lazy"`)
 * - Blurred placeholder while loading
 * - Soft gradient fallback if image fails to load
 * - Optional subtle slow zoom on scroll (`scale 1` to `1.05`)
 * - Optional thin blue scan-line sweeping over once when scrolled into view
 */
export const ClinicImage: React.FC<ClinicImageProps> = ({
  src,
  alt,
  objectPosition = 'center center',
  fallbackGradient = 'from-sky-100 via-blue-50 to-indigo-100',
  className = '',
  imgClassName = '',
  enableScrollZoom = false,
  scanOnceOnView = false,
  children,
  onClick,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const [hasEnteredView, setHasEnteredView] = useState(false);

  // Observe entry for one-shot scan line animation
  useEffect(() => {
    if (!scanOnceOnView) return;
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setHasEnteredView(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [scanOnceOnView]);

  // Subtle slow zoom on scroll (scale 1 to 1.05)
  useEffect(() => {
    if (!enableScrollZoom) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const updateZoom = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      if (rect.bottom < 0 || rect.top > vh) return;

      const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
      const nextScale = 1 + progress * 0.05; // 1.0 to 1.05
      setZoomScale(Number(nextScale.toFixed(4)));
    };

    updateZoom();
    window.addEventListener('scroll', updateZoom, { passive: true });
    return () => window.removeEventListener('scroll', updateZoom);
  }, [enableScrollZoom]);

  return (
    <div
      ref={containerRef}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`relative overflow-hidden bg-gradient-to-br ${fallbackGradient} ${className}`}
    >
      {/* Blurred placeholder shimmer while loading */}
      {!loaded && !failed && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 bg-gradient-to-br ${fallbackGradient} animate-pulse backdrop-blur-md`}
        />
      )}

      {/* Soft gradient placeholder if image fails to load */}
      {failed || !src ? (
        <div
          className={`w-full h-full min-h-[160px] bg-gradient-to-br ${fallbackGradient} flex flex-col items-center justify-center p-6 text-sky-800/70`}
        >
          <div className="h-12 w-12 rounded-2xl bg-white/70 border border-sky-200/80 flex items-center justify-center mb-2 shadow-xs">
            <Eye className="w-6 h-6 text-sky-600" />
          </div>
          <span className="text-xs font-medium text-center text-slate-600 max-w-xs">
            {alt}
          </span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          style={{
            objectPosition,
            transform: enableScrollZoom ? `scale(${zoomScale})` : undefined,
          }}
          className={`w-full h-full object-cover transition-[filter,opacity,transform] duration-700 ease-out ${
            loaded ? 'blur-0 opacity-100' : 'blur-md opacity-70 scale-105'
          } ${imgClassName}`}
        />
      )}

      {/* Optional one-shot thin blue scan-line animation when scrolled into view */}
      {scanOnceOnView && hasEnteredView && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-8 z-20 animate-photo-scan-once"
        >
          <div className="w-full h-[2px] bg-gradient-to-r from-sky-400/0 via-sky-400 to-sky-400/0 shadow-[0_0_12px_rgba(56,189,248,0.95)]" />
          <div className="w-full h-6 bg-gradient-to-b from-sky-400/25 to-transparent" />
        </div>
      )}

      {children}
    </div>
  );
};
