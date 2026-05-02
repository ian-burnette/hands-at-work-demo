// Animated SVG foreman. Mood drives face, arm angle, idle bob intensity,
// and a furious-only anger vein near the temple.

const SKIN = '#bf9f7a';
const SKIN_FLUSHED = '#e88c83';
const VEST = '#ee8d1a';
const VEST_DARK = '#b85a06';

export default function Foreman({ scale = 1, mood = 'annoyed' }) {
  const W = 200 * scale;
  const H = 280 * scale;

  // Per-mood configuration
  const cfg = {
    neutral: {
      bobClass: 'foreman-bob-soft',
      rightArm: -10,
      leftArm: 10,
      browAngle: 0,
      face: SKIN,
      mouth: 'neutral',
      vein: false,
    },
    annoyed: {
      bobClass: 'foreman-bob-medium',
      rightArm: -50,
      leftArm: 20,
      browAngle: 15,
      face: SKIN,
      mouth: 'frown',
      vein: false,
    },
    furious: {
      bobClass: 'foreman-bob-hard',
      rightArm: -80,
      leftArm: 55,
      browAngle: 28,
      face: SKIN_FLUSHED,
      mouth: 'shout',
      vein: true,
    },
  }[mood];

  // Compute hand position from arm angle (right shoulder pivot at ~70,160)
  // Arm length ~ 70. Angle measured from straight down.
  const radians = (cfg.rightArm * Math.PI) / 180;
  const handX = 70 + 60 * Math.sin(radians);
  const handY = 160 + 60 * Math.cos(radians);

  return (
    <svg viewBox="0 0 200 280" width={W} height={H} className="foreman-svg">
      <g className={cfg.bobClass}>
        {/* Pants */}
        <rect x="68" y="200" width="64" height="56" rx="6" fill="#33333a" />

        {/* Vest */}
        <rect
          x="60"
          y="140"
          width="80"
          height="78"
          rx="8"
          fill={VEST}
        />
        <rect x="60" y="140" width="80" height="78" rx="8" fill="url(#vestShade)" opacity="0.9" />
        <defs>
          <linearGradient id="vestShade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff" stopOpacity="0" />
            <stop offset="100%" stopColor={VEST_DARK} stopOpacity="0.6" />
          </linearGradient>
        </defs>
        {/* Reflective stripes */}
        <rect x="64" y="160" width="72" height="5" fill="#fff" opacity="0.55" />
        <rect x="64" y="180" width="72" height="5" fill="#fff" opacity="0.55" />
        {/* Dirt smudge */}
        <ellipse cx="80" cy="208" rx="20" ry="6" fill="#000" opacity="0.18" />

        {/* Right arm (gestures toward viewer) */}
        <g
          transform={`rotate(${cfg.rightArm}, 70, 145)`}
          style={{ transition: 'transform 0.5s cubic-bezier(.2,.8,.3,1.2)' }}
        >
          <rect x="62" y="142" width="16" height="60" rx="6" fill={VEST} />
        </g>
        {/* Left arm */}
        <g
          transform={`rotate(${cfg.leftArm}, 130, 145)`}
          style={{ transition: 'transform 0.5s cubic-bezier(.2,.8,.3,1.2)' }}
        >
          <rect x="122" y="142" width="16" height="52" rx="6" fill={VEST} />
        </g>

        {/* Hand at end of right arm */}
        <circle cx={handX} cy={handY} r="9" fill={cfg.face} />

        {/* Neck */}
        <rect x="92" y="120" width="16" height="16" fill={cfg.face} />

        {/* Head */}
        <circle cx="100" cy="100" r="28" fill={cfg.face} />

        {/* Hard hat */}
        <ellipse cx="100" cy="78" rx="34" ry="14" fill="#e8e8e8" />
        <rect x="64" y="78" width="72" height="6" rx="2" fill="#dcdcdc" />
        {/* Grime band */}
        <ellipse cx="100" cy="79" rx="28" ry="2" fill="#000" opacity="0.18" />

        {/* Eyebrows */}
        <rect
          x="84"
          y="89"
          width="14"
          height="3"
          fill="#000"
          transform={`rotate(${cfg.browAngle}, 91, 90.5)`}
        />
        <rect
          x="102"
          y="89"
          width="14"
          height="3"
          fill="#000"
          transform={`rotate(${-cfg.browAngle}, 109, 90.5)`}
        />

        {/* Eyes */}
        <circle cx="91" cy="100" r="3" fill="#000" />
        <circle cx="109" cy="100" r="3" fill="#000" />

        {/* Mouth */}
        {cfg.mouth === 'neutral' && (
          <rect x="93" y="113" width="14" height="2.5" rx="1" fill="#000" opacity="0.6" />
        )}
        {cfg.mouth === 'frown' && (
          <path
            d="M91 116 Q100 110 109 116"
            stroke="#000"
            strokeWidth="2"
            fill="none"
            opacity="0.7"
          />
        )}
        {cfg.mouth === 'shout' && (
          <ellipse cx="100" cy="116" rx="9" ry="6" fill="#3b1612" />
        )}

        {/* Anger vein on furious */}
        {cfg.vein && (
          <path
            d="M76 88 Q80 84 78 80 Q83 78 81 73"
            stroke="#9b1717"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
            className="foreman-vein"
          />
        )}
      </g>
    </svg>
  );
}
