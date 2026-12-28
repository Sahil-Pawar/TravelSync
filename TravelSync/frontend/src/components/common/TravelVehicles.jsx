import { memo } from "react";

/**
 * ═════════════════════════════════════════════════════════════════
 * ULTRA-MODERN LUXURY VEHICLE VECTOR SUITE
 * High-end aerodynamic silhouettes, laser photon beams,
 * aerodynamic slipstream vectors, and precision cyber styling.
 * ═════════════════════════════════════════════════════════════════
 */

// 1. Sleek Modern Aerodynamic Luxury Coach (Volvo 9900 / Electric Tourer Spec)
export const TravelBus = memo(function TravelBus({ className = "", lightOn = true }) {
  return (
    <div className={`relative inline-block select-none ${className}`}>
      {/* Dynamic Laser Headlight Beam */}
      {lightOn && (
        <div
          className="absolute top-[48%] left-[96%] w-56 sm:w-72 h-20 -translate-y-1/2 pointer-events-none opacity-50 z-0"
          style={{
            background:
              "radial-gradient(ellipse at left, rgba(56, 189, 248, 0.85) 0%, rgba(56, 189, 248, 0.25) 45%, transparent 75%)",
            clipPath: "polygon(0 38%, 100% 0, 100% 100%, 0 62%)",
          }}
        />
      )}

      {/* Aerodynamic Wind-Tunnel Slipstream Trail */}
      <div className="absolute top-[35%] -left-12 w-16 h-8 pointer-events-none opacity-40 animate-slipstream">
        <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />
        <div className="w-3/4 h-0.5 bg-gradient-to-r from-transparent via-blue-400 to-transparent mt-2 ml-3" />
      </div>

      <svg
        viewBox="0 0 320 110"
        className="w-full h-auto drop-shadow-2xl overflow-visible animate-aero-glide"
      >
        <defs>
          {/* Obsidian Metallic Body Gradient */}
          <linearGradient id="modernCoachGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="45%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>

          {/* Panoramic Monolithic Glass Canopy */}
          <linearGradient id="aeroGlassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0284c7" />
            <stop offset="40%" stopColor="#0369a1" />
            <stop offset="100%" stopColor="#082f49" />
          </linearGradient>

          {/* Laser Accent Light Gradient */}
          <linearGradient id="neonCyanLine" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="70%" stopColor="#06b6d4" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
        </defs>

        {/* Ambient Ground Shadow with subtle Cyan Underglow */}
        <ellipse cx="160" cy="100" rx="142" ry="6" fill="rgba(15,23,42,0.6)" filter="blur(3px)" />
        <ellipse cx="160" cy="99" rx="125" ry="3" fill="rgba(6,182,212,0.25)" filter="blur(4px)" />

        {/* Aerodynamic Low-Drag Monocoque Chassis */}
        <path
          d="M 18 36 
             C 18 26, 32 20, 52 20
             L 260 20
             C 292 20, 312 36, 316 62
             L 318 84
             C 318 90, 312 92, 305 92
             L 278 92
             C 276 76, 248 76, 246 92
             L 98 92
             C 96 76, 68 76, 66 92
             L 16 92
             C 10 92, 8 86, 8 80
             L 8 48
             C 8 38, 12 36, 18 36 Z"
          fill="url(#modernCoachGrad)"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1.2"
        />

        {/* Continuous Panoramic Tinted Glass Canopy */}
        <path
          d="M 28 26 
             L 255 26 
             C 280 26, 298 38, 306 60 
             L 306 66 
             L 26 66 
             C 24 45, 25 32, 28 26 Z"
          fill="url(#aeroGlassGrad)"
          opacity="0.9"
        />

        {/* Precision Interior LED Ambience Strip (First Class Cabin Glow) */}
        <line x1="38" y1="46" x2="288" y2="46" stroke="#38bdf8" strokeWidth="1" strokeDasharray="38 6" opacity="0.75" />

        {/* Ultra-Fine Aero Body Accent Line (Laser Cyan) */}
        <path d="M 14 74 L 312 74" stroke="url(#neonCyanLine)" strokeWidth="2" strokeLinecap="round" />

        {/* Minimalist Micro Brand Mark */}
        <text
          x="135"
          y="85"
          fill="#94a3b8"
          fontSize="7.5"
          fontWeight="900"
          fontFamily="system-ui, sans-serif"
          letterSpacing="3"
        >
          TRAVELSYNC • LUXE
        </text>

        {/* Cyber-Matrix Laser Headlight Strip */}
        <line x1="307" y1="72" x2="317" y2="73" stroke="#e0f2fe" strokeWidth="3" strokeLinecap="round" />
        <circle cx="316" cy="73" r="2" fill="#38bdf8" />

        {/* Continuous Rear LED Light Blade */}
        <line x1="9" y1="52" x2="9" y2="76" stroke="#f43f5e" strokeWidth="3" strokeLinecap="round" />

        {/* Minimalist Aero Turbine Wheel 1 (Front) */}
        <g transform="translate(262, 90)" className="animate-wheel-spin origin-center">
          <circle cx="0" cy="0" r="16" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="11" fill="#1e293b" />
          <circle cx="0" cy="0" r="3.5" fill="#38bdf8" />
          {/* Aero blades */}
          <line x1="-11" y1="0" x2="11" y2="0" stroke="#64748b" strokeWidth="1.8" />
          <line x1="0" y1="-11" x2="0" y2="11" stroke="#64748b" strokeWidth="1.8" />
          <line x1="-8" y1="-8" x2="8" y2="8" stroke="#475569" strokeWidth="1.2" />
          <line x1="-8" y1="8" x2="8" y2="-8" stroke="#475569" strokeWidth="1.2" />
        </g>

        {/* Minimalist Aero Turbine Wheel 2 (Rear) */}
        <g transform="translate(82, 90)" className="animate-wheel-spin origin-center">
          <circle cx="0" cy="0" r="16" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="11" fill="#1e293b" />
          <circle cx="0" cy="0" r="3.5" fill="#38bdf8" />
          {/* Aero blades */}
          <line x1="-11" y1="0" x2="11" y2="0" stroke="#64748b" strokeWidth="1.8" />
          <line x1="0" y1="-11" x2="0" y2="11" stroke="#64748b" strokeWidth="1.8" />
          <line x1="-8" y1="-8" x2="8" y2="8" stroke="#475569" strokeWidth="1.2" />
          <line x1="-8" y1="8" x2="8" y2="-8" stroke="#475569" strokeWidth="1.2" />
        </g>
      </svg>
    </div>
  );
});

// 2. High-Performance Adventure Tourer Motorcycle (Multistrada / GS 1300 Style)
export const AdventureBike = memo(function AdventureBike({ className = "", lightOn = true }) {
  return (
    <div className={`relative inline-block select-none ${className}`}>
      {/* High-Intensity Laser Projector Beam */}
      {lightOn && (
        <div
          className="absolute top-[44%] left-[90%] w-48 sm:w-60 h-16 -translate-y-1/2 pointer-events-none opacity-55 z-0"
          style={{
            background:
              "radial-gradient(ellipse at left, rgba(251, 191, 36, 0.9) 0%, rgba(251, 191, 36, 0.25) 50%, transparent 75%)",
            clipPath: "polygon(0 32%, 100% 0, 100% 100%, 0 68%)",
          }}
        />
      )}

      {/* Aero Slipstream Line */}
      <div className="absolute top-[38%] -left-8 w-12 h-6 pointer-events-none opacity-30 animate-slipstream">
        <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
      </div>

      <svg
        viewBox="0 0 190 105"
        className="w-full h-auto drop-shadow-xl overflow-visible animate-bike-glide"
      >
        <defs>
          <linearGradient id="motoTankGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="70%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
        </defs>

        {/* Contact Shadow with Amber Underglow */}
        <ellipse cx="95" cy="98" rx="72" ry="4" fill="rgba(15,23,42,0.6)" filter="blur(2.5px)" />
        <ellipse cx="95" cy="97" rx="55" ry="2" fill="rgba(245,158,11,0.2)" filter="blur(3px)" />

        {/* Lightweight Carbon Trellis Frame */}
        <path d="M 46 84 L 88 56 L 126 58 L 148 84" stroke="#475569" strokeWidth="3" fill="none" />
        <path d="M 88 56 L 96 82 L 126 58" stroke="#334155" strokeWidth="2.5" fill="none" />

        {/* Boxer Engine / Battery Core Unit */}
        <rect x="78" y="64" width="28" height="20" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1" />
        <line x1="82" y1="69" x2="102" y2="69" stroke="#64748b" strokeWidth="1.2" />
        <line x1="82" y1="74" x2="102" y2="74" stroke="#64748b" strokeWidth="1.2" />
        <line x1="82" y1="79" x2="102" y2="79" stroke="#64748b" strokeWidth="1.2" />

        {/* Modern Exhaust Silencer / Aerodynamic Diffuser */}
        <path d="M 88 78 L 58 82 L 36 78" stroke="#94a3b8" strokeWidth="3" fill="none" strokeLinecap="round" />

        {/* Angular Adventure Fuel Tank & Cockpit Fairing */}
        <path
          d="M 98 52 
             C 100 42, 114 40, 128 44 
             C 136 48, 142 56, 134 60 
             L 104 60 Z"
          fill="url(#motoTankGrad)"
          stroke="#b45309"
          strokeWidth="1"
        />

        {/* Smoked Aero Windscreen */}
        <path d="M 136 42 L 144 26 L 148 30 L 140 46 Z" fill="#38bdf8" opacity="0.8" />

        {/* Modern Adventure Rider Silhouette (Aero Tuck) */}
        {/* Aero Helmet */}
        <circle cx="102" cy="24" r="10.5" fill="#0f172a" stroke="#38bdf8" strokeWidth="1" />
        <path d="M 104 20 Q 114 22 112 28 L 104 28 Z" fill="#38bdf8" />
        {/* Technical Riding Suit */}
        <path d="M 92 35 L 112 35 L 122 58 L 94 58 Z" fill="#1e293b" />
        <path d="M 106 38 L 132 48" stroke="#334155" strokeWidth="4.5" strokeLinecap="round" />

        {/* Aero Aluminum Pannier / Luggage */}
        <rect x="36" y="56" width="22" height="18" rx="2" fill="#0f172a" stroke="#475569" strokeWidth="1" />
        <line x1="36" y1="64" x2="58" y2="64" stroke="#94a3b8" strokeWidth="0.8" />

        {/* Projector Matrix Headlight */}
        <polygon points="144,52 152,54 150,60 142,58" fill="#fef08a" />
        <circle cx="148" cy="56" r="2" fill="#ffffff" />

        {/* Front Wheel (Minimalist Spoke Geometry) */}
        <g transform="translate(148, 84)" className="animate-wheel-spin origin-center">
          <circle cx="0" cy="0" r="15" fill="none" stroke="#0f172a" strokeWidth="4" />
          <circle cx="0" cy="0" r="11" fill="none" stroke="#475569" strokeWidth="1" />
          <circle cx="0" cy="0" r="3" fill="#d97706" />
          <line x1="-11" y1="0" x2="11" y2="0" stroke="#94a3b8" strokeWidth="1" />
          <line x1="0" y1="-11" x2="0" y2="11" stroke="#94a3b8" strokeWidth="1" />
          <line x1="-8" y1="-8" x2="8" y2="8" stroke="#64748b" strokeWidth="0.8" />
          <line x1="-8" y1="8" x2="8" y2="-8" stroke="#64748b" strokeWidth="0.8" />
        </g>

        {/* Rear Wheel */}
        <g transform="translate(46, 84)" className="animate-wheel-spin origin-center">
          <circle cx="0" cy="0" r="15" fill="none" stroke="#0f172a" strokeWidth="4" />
          <circle cx="0" cy="0" r="11" fill="none" stroke="#475569" strokeWidth="1" />
          <circle cx="0" cy="0" r="3" fill="#d97706" />
          <line x1="-11" y1="0" x2="11" y2="0" stroke="#94a3b8" strokeWidth="1" />
          <line x1="0" y1="-11" x2="0" y2="11" stroke="#94a3b8" strokeWidth="1" />
          <line x1="-8" y1="-8" x2="8" y2="8" stroke="#64748b" strokeWidth="0.8" />
          <line x1="-8" y1="8" x2="8" y2="-8" stroke="#64748b" strokeWidth="0.8" />
        </g>
      </svg>
    </div>
  );
});

// 3. Nomad Horizon Luxury Grand Tourer Camper (Mercedes Marco Polo / Airstream Spec)
export const CamperVan = memo(function CamperVan({ className = "", lightOn = true }) {
  return (
    <div className={`relative inline-block select-none ${className}`}>
      {lightOn && (
        <div
          className="absolute top-[50%] left-[96%] w-52 sm:w-64 h-18 -translate-y-1/2 pointer-events-none opacity-50 z-0"
          style={{
            background:
              "radial-gradient(ellipse at left, rgba(45, 212, 191, 0.8) 0%, rgba(45, 212, 191, 0.2) 50%, transparent 75%)",
            clipPath: "polygon(0 35%, 100% 0, 100% 100%, 0 65%)",
          }}
        />
      )}

      {/* Slipstream */}
      <div className="absolute top-[32%] -left-10 w-14 h-6 pointer-events-none opacity-30 animate-slipstream">
        <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-teal-400 to-transparent" />
      </div>

      <svg
        viewBox="0 0 240 110"
        className="w-full h-auto drop-shadow-2xl overflow-visible animate-aero-glide"
      >
        <defs>
          <linearGradient id="horizonTealGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0f766e" />
            <stop offset="70%" stopColor="#115e59" />
            <stop offset="100%" stopColor="#134e4a" />
          </linearGradient>
        </defs>

        {/* Ambient Ground Shadow */}
        <ellipse cx="120" cy="100" rx="105" ry="5.5" fill="rgba(15,23,42,0.6)" filter="blur(2.5px)" />
        <ellipse cx="120" cy="99" rx="90" ry="2.5" fill="rgba(20,184,166,0.2)" filter="blur(3.5px)" />

        {/* Low-profile Aerodynamic Pop-top / Solar Roof Wing */}
        <path d="M 45 22 L 180 22 C 190 22, 195 26, 198 32 L 40 32 Z" fill="#334155" />
        <rect x="65" y="24" width="85" height="4" rx="1" fill="#0284c7" opacity="0.6" />

        {/* Monocoque Upper Shell (Alabaster Ceramic) */}
        <path
          d="M 28 58 
             L 28 36 
             C 28 28, 40 26, 56 26 
             L 175 26 
             C 198 26, 212 36, 218 54 
             L 222 62 
             L 26 62 Z"
          fill="#f1f5f9"
          stroke="#cbd5e1"
          strokeWidth="1"
        />

        {/* Monocoque Lower Chassis (Alpine Teal) */}
        <path
          d="M 26 62 
             L 222 62 
             L 226 84 
             C 226 90, 220 92, 214 92 
             L 194 92 
             C 192 78, 168 78, 166 92 
             L 90 92 
             C 88 78, 64 78, 62 92 
             L 34 92 
             C 26 92, 24 88, 24 80 Z"
          fill="url(#horizonTealGrad)"
        />

        {/* Panoramic Flush Smoked Windows */}
        <rect x="42" y="34" width="38" height="22" rx="3" fill="#0f172a" />
        <rect x="88" y="34" width="40" height="22" rx="3" fill="#0f172a" />
        <rect x="136" y="34" width="38" height="22" rx="3" fill="#0f172a" />
        {/* Driver Windscreen */}
        <path d="M 182 34 L 208 48 L 204 58 L 182 58 Z" fill="#0284c7" opacity="0.8" />

        {/* Warm Ambient Cabin Glow line */}
        <line x1="46" y1="45" x2="168" y2="45" stroke="#fef08a" strokeWidth="1" opacity="0.75" />

        {/* LED Laser Headlight Ribbon */}
        <line x1="216" y1="68" x2="225" y2="70" stroke="#5eead4" strokeWidth="2.5" strokeLinecap="round" />

        {/* Rear Light Blade */}
        <line x1="25" y1="64" x2="25" y2="82" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" />

        {/* Wheel 1 */}
        <g transform="translate(180, 90)" className="animate-wheel-spin origin-center">
          <circle cx="0" cy="0" r="14" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="9" fill="#1e293b" />
          <circle cx="0" cy="0" r="3" fill="#14b8a6" />
        </g>

        {/* Wheel 2 */}
        <g transform="translate(76, 90)" className="animate-wheel-spin origin-center">
          <circle cx="0" cy="0" r="14" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="9" fill="#1e293b" />
          <circle cx="0" cy="0" r="3" fill="#14b8a6" />
        </g>
      </svg>
    </div>
  );
});

// 4. Precision 4x4 Expedition Cruiser (Defender / Rivian R1S Overland Spec)
export const ExpeditionSUV = memo(function ExpeditionSUV({ className = "", lightOn = true }) {
  return (
    <div className={`relative inline-block select-none ${className}`}>
      {/* Laser Light Bar Projection */}
      {lightOn && (
        <div
          className="absolute top-[48%] left-[96%] w-54 sm:w-68 h-20 -translate-y-1/2 pointer-events-none opacity-55 z-0"
          style={{
            background:
              "radial-gradient(ellipse at left, rgba(239, 68, 68, 0.85) 0%, rgba(249, 115, 22, 0.3) 45%, transparent 75%)",
            clipPath: "polygon(0 34%, 100% 0, 100% 100%, 0 66%)",
          }}
        />
      )}

      {/* Aero Trail */}
      <div className="absolute top-[35%] -left-10 w-14 h-6 pointer-events-none opacity-35 animate-slipstream">
        <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-rose-500 to-transparent" />
      </div>

      <svg
        viewBox="0 0 250 110"
        className="w-full h-auto drop-shadow-2xl overflow-visible animate-aero-glide"
      >
        <defs>
          <linearGradient id="suvMatteGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#b91c1c" />
            <stop offset="50%" stopColor="#991b1b" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </linearGradient>
        </defs>

        {/* High Clearance Ground Shadow */}
        <ellipse cx="125" cy="100" rx="104" ry="5.5" fill="rgba(15,23,42,0.6)" filter="blur(2.5px)" />
        <ellipse cx="125" cy="99" rx="88" ry="2.5" fill="rgba(239,68,68,0.2)" filter="blur(3.5px)" />

        {/* Low-profile Aero Expedition Roof Tray */}
        <rect x="52" y="20" width="105" height="4" rx="1" fill="#334155" />
        {/* Slim Roof Light Bar */}
        <rect x="145" y="17" width="14" height="4" rx="1" fill="#fef08a" />

        {/* Muscular Precision Overland Chassis */}
        <path
          d="M 26 48 
             L 48 26 
             L 160 26 
             L 198 48 
             L 238 54 
             L 238 82 
             L 214 82 
             C 212 66, 184 66, 182 82 
             L 100 82 
             C 98 66, 70 66, 68 82 
             L 24 82 
             L 24 60 Z"
          fill="url(#suvMatteGrad)"
          stroke="rgba(255,255,255,0.15)"
          strokeWidth="1.2"
        />

        {/* Flush Tinted Privacy Glass */}
        <path d="M 54 30 L 98 30 L 98 46 L 46 46 Z" fill="#0f172a" />
        <path d="M 104 30 L 152 30 L 152 46 L 104 46 Z" fill="#0f172a" />
        <path d="M 158 30 L 190 46 L 158 46 Z" fill="#0284c7" opacity="0.8" />

        {/* Matrix Projector Headlight Unit */}
        <rect x="234" y="58" width="5" height="12" rx="1.5" fill="#fef08a" />
        <circle cx="236" cy="64" r="2" fill="#ffffff" />

        {/* Cyber Tail Light Blade */}
        <rect x="23" y="50" width="3" height="18" rx="1" fill="#ef4444" />

        {/* Precision Overland Wheel 1 */}
        <g transform="translate(198, 82)" className="animate-wheel-spin origin-center">
          <circle cx="0" cy="0" r="16" fill="#0f172a" stroke="#475569" strokeWidth="2" />
          <circle cx="0" cy="0" r="10" fill="#1e293b" />
          <circle cx="0" cy="0" r="3.5" fill="#ef4444" />
          <line x1="-10" y1="0" x2="10" y2="0" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="0" y1="-10" x2="0" y2="10" stroke="#94a3b8" strokeWidth="1.5" />
        </g>

        {/* Precision Overland Wheel 2 */}
        <g transform="translate(84, 82)" className="animate-wheel-spin origin-center">
          <circle cx="0" cy="0" r="16" fill="#0f172a" stroke="#475569" strokeWidth="2" />
          <circle cx="0" cy="0" r="10" fill="#1e293b" />
          <circle cx="0" cy="0" r="3.5" fill="#ef4444" />
          <line x1="-10" y1="0" x2="10" y2="0" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="0" y1="-10" x2="0" y2="10" stroke="#94a3b8" strokeWidth="1.5" />
        </g>
      </svg>
    </div>
  );
});
