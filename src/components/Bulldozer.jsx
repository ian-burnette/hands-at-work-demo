// Animated SVG bulldozer. Mirrors the iPad sprite — rolling tracks,
// blade jitter, exhaust puffs, flashing warning light. All animation
// is driven by CSS so there are no per-frame React renders.

export default function Bulldozer({ scale = 1 }) {
  const W = 220 * scale;
  const H = 160 * scale;

  return (
    <svg viewBox="0 0 220 160" width={W} height={H} className="dozer-svg">
      {/* Exhaust puffs — three staggered, rising and fading */}
      <g className="dozer-exhaust">
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            cx="156"
            cy="44"
            r="6"
            className="dozer-puff"
            style={{ animationDelay: `${i * 0.27}s` }}
          />
        ))}
      </g>

      {/* Tracks / undercarriage */}
      <rect x="20" y="120" width="180" height="28" rx="8" fill="#0a0a0a" opacity="0.85" />
      {/* Tread pattern, animated leftward */}
      <g
        clipPath="url(#trackClip)"
        className="dozer-tracks"
      >
        {Array.from({ length: 22 }).map((_, i) => (
          <rect
            key={i}
            x={i * 9}
            y="124"
            width="4"
            height="20"
            fill="#aaa"
            opacity="0.55"
          />
        ))}
      </g>
      <defs>
        <clipPath id="trackClip">
          <rect x="20" y="120" width="180" height="28" rx="8" />
        </clipPath>
        <linearGradient id="dozerBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c89512" />
          <stop offset="55%" stopColor="#9e6906" />
          <stop offset="100%" stopColor="#5e3d04" />
        </linearGradient>
        <linearGradient id="bladeGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8b909a" />
          <stop offset="60%" stopColor="#54585f" />
          <stop offset="100%" stopColor="#1c1d20" />
        </linearGradient>
        <linearGradient id="windowGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4d6377" />
          <stop offset="100%" stopColor="#1f2c39" />
        </linearGradient>
      </defs>

      {/* Chassis bob group */}
      <g className="dozer-bob">
        {/* Body */}
        <rect
          x="44"
          y="80"
          width="138"
          height="48"
          rx="8"
          fill="url(#dozerBody)"
          stroke="#000"
          strokeOpacity="0.4"
        />
        {/* Dirt smear */}
        <rect x="44" y="110" width="138" height="18" fill="#000" opacity="0.18" rx="6" />

        {/* Hydraulic arm */}
        <rect x="22" y="90" width="36" height="8" fill="#54585f" />

        {/* Blade — separate group for jitter */}
        <g className="dozer-blade">
          <rect
            x="6"
            y="74"
            width="20"
            height="60"
            rx="3"
            fill="url(#bladeGrad)"
          />
          <rect x="3" y="78" width="3" height="52" fill="#fff" opacity="0.3" />
          <rect x="14" y="80" width="1" height="34" fill="#000" opacity="0.45" />
        </g>

        {/* Cab */}
        <rect x="124" y="50" width="46" height="40" rx="6" fill="#28282d" />
        <rect
          x="132"
          y="56"
          width="30"
          height="22"
          rx="3"
          fill="url(#windowGrad)"
        />
        <line
          x1="132"
          y1="67"
          x2="162"
          y2="67"
          stroke="#000"
          strokeOpacity="0.5"
        />

        {/* Exhaust stack */}
        <rect x="148" y="34" width="10" height="22" rx="2" fill="#0a0a0a" opacity="0.78" />

        {/* Warning light */}
        <circle cx="153" cy="34" r="6" className="dozer-light" />
      </g>
    </svg>
  );
}
