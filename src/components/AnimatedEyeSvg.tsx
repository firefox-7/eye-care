import React from 'react';

/**
 * Lightweight animated SVG Eye for the Hero section:
 * - Iris with slowly rotating fine rings
 * - Pupil that gently dilates and contracts
 * - Thin scan line sweeping across every few seconds
 * - Glowing dots joined by faint lines drifting around it
 */
export const AnimatedEyeSvg: React.FC = () => {
  return (
    <div className="relative mx-auto flex items-center justify-center w-[min(78vw,300px)] md:w-[360px] lg:w-[400px] aspect-square select-none">
      {/* Subtle ambient glow behind the SVG eye */}
      <div
        aria-hidden="true"
        className="absolute inset-4 rounded-full bg-sky-500/15 blur-2xl pointer-events-none"
      />

      <svg
        viewBox="0 0 320 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full max-w-full overflow-visible"
        role="img"
        aria-label="Animated optical diagnostic illustration of a human eye with iris rings and gentle retinal scan line"
      >
        <defs>
          <radialGradient id="irisGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.35" />
            <stop offset="55%" stopColor="#0284C7" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="eyeOutlineGrad" x1="20" y1="160" x2="300" y2="160" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.2" />
            <stop offset="50%" stopColor="#E0F2FE" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.2" />
          </linearGradient>

          <linearGradient id="scanLineGrad" x1="40" y1="0" x2="280" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
            <stop offset="20%" stopColor="#38BDF8" stopOpacity="0.75" />
            <stop offset="50%" stopColor="#E0F2FE" stopOpacity="1" />
            <stop offset="80%" stopColor="#38BDF8" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </linearGradient>

          <clipPath id="eyeClip">
            <path d="M22 160C62 96 112 68 160 68C208 68 258 96 298 160C258 224 208 252 160 252C112 252 62 224 22 160Z" />
          </clipPath>
        </defs>

        {/* Drifting constellation nodes & faint connecting lines around the eye */}
        <g className="animate-node-drift" opacity="0.75">
          <line x1="38" y1="74" x2="88" y2="54" stroke="#38BDF8" strokeOpacity="0.28" strokeWidth="1" />
          <line x1="88" y1="54" x2="132" y2="66" stroke="#38BDF8" strokeOpacity="0.22" strokeWidth="1" />
          <line x1="234" y1="52" x2="278" y2="82" stroke="#38BDF8" strokeOpacity="0.28" strokeWidth="1" />
          <line x1="278" y1="82" x2="294" y2="128" stroke="#38BDF8" strokeOpacity="0.2" strokeWidth="1" />
          <line x1="42" y1="242" x2="94" y2="266" stroke="#38BDF8" strokeOpacity="0.25" strokeWidth="1" />
          <line x1="226" y1="264" x2="276" y2="236" stroke="#38BDF8" strokeOpacity="0.28" strokeWidth="1" />

          <circle cx="38" cy="74" r="2.5" fill="#7DD3FC" />
          <circle cx="88" cy="54" r="3" fill="#38BDF8" />
          <circle cx="132" cy="66" r="2" fill="#BAE6FD" />
          <circle cx="234" cy="52" r="2.5" fill="#38BDF8" />
          <circle cx="278" cy="82" r="3" fill="#7DD3FC" />
          <circle cx="294" cy="128" r="2" fill="#38BDF8" />
          <circle cx="42" cy="242" r="2.5" fill="#38BDF8" />
          <circle cx="94" cy="266" r="3" fill="#7DD3FC" />
          <circle cx="226" cy="264" r="2.5" fill="#7DD3FC" />
          <circle cx="276" cy="236" r="3" fill="#38BDF8" />
        </g>

        {/* Outer technical measurement arcs */}
        <circle
          cx="160"
          cy="160"
          r="126"
          stroke="#38BDF8"
          strokeOpacity="0.14"
          strokeWidth="1"
          strokeDasharray="3 7"
        />

        {/* Eye almond contour */}
        <path
          d="M22 160C62 96 112 68 160 68C208 68 258 96 298 160C258 224 208 252 160 252C112 252 62 224 22 160Z"
          fill="#07142B"
          fillOpacity="0.7"
          stroke="url(#eyeOutlineGrad)"
          strokeWidth="1.75"
        />

        {/* Secondary inner eyelid contour */}
        <path
          d="M36 160C72 106 116 82 160 82C204 82 248 106 284 160C248 214 204 238 160 238C116 238 72 214 36 160Z"
          stroke="#38BDF8"
          strokeOpacity="0.22"
          strokeWidth="1"
        />

        {/* Iris & Pupil group */}
        <g clipPath="url(#eyeClip)">
          {/* Ambient iris glow */}
          <circle cx="160" cy="160" r="78" fill="url(#irisGlow)" />

          {/* Outer iris boundary */}
          <circle
            cx="160"
            cy="160"
            r="68"
            stroke="#38BDF8"
            strokeOpacity="0.55"
            strokeWidth="1.5"
          />

          {/* Slowly rotating fine iris ring 1 (clockwise) */}
          <g className="animate-spin-slow" style={{ transformOrigin: '160px 160px' }}>
            <circle
              cx="160"
              cy="160"
              r="58"
              stroke="#7DD3FC"
              strokeOpacity="0.5"
              strokeWidth="1.25"
              strokeDasharray="2 6 8 4"
            />
            <circle
              cx="160"
              cy="160"
              r="46"
              stroke="#38BDF8"
              strokeOpacity="0.35"
              strokeWidth="8"
              strokeDasharray="1 9"
            />
          </g>

          {/* Slowly rotating fine iris ring 2 (counter-clockwise) */}
          <g className="animate-spin-reverse-slow" style={{ transformOrigin: '160px 160px' }}>
            <circle
              cx="160"
              cy="160"
              r="52"
              stroke="#BAE6FD"
              strokeOpacity="0.45"
              strokeWidth="1"
              strokeDasharray="12 6 3 6"
            />
            <circle
              cx="160"
              cy="160"
              r="38"
              stroke="#0284C7"
              strokeOpacity="0.55"
              strokeWidth="5"
              strokeDasharray="1.5 6.5"
            />
          </g>

          {/* Gently dilating and contracting pupil */}
          <g className="animate-pupil" style={{ transformOrigin: '160px 160px' }}>
            <circle
              cx="160"
              cy="160"
              r="26"
              fill="#020617"
              stroke="#7DD3FC"
              strokeOpacity="0.7"
              strokeWidth="1.5"
            />
            <circle cx="160" cy="160" r="18" fill="#01040D" />
            {/* Corneal light reflex highlights */}
            <circle cx="151" cy="150" r="4.5" fill="#F0F9FF" fillOpacity="0.9" />
            <circle cx="169" cy="168" r="2" fill="#7DD3FC" fillOpacity="0.7" />
          </g>

          {/* Thin optical scan line sweeping across the eye */}
          <g className="animate-eye-scan">
            <line
              x1="28"
              y1="160"
              x2="292"
              y2="160"
              stroke="url(#scanLineGrad)"
              strokeWidth="1.75"
            />
            <rect
              x="28"
              y="152"
              width="264"
              height="16"
              fill="url(#scanLineGrad)"
              fillOpacity="0.12"
            />
          </g>
        </g>

        {/* Subtle corner reticle ticks */}
        <path d="M160 54V62M160 258V266M10 160H18M302 160H310" stroke="#38BDF8" strokeOpacity="0.4" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    </div>
  );
};
