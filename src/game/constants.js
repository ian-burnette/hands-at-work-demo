// Mirrors the Swift GameDifficulty + GameConfig values. Reaction windows
// are forgiving — same numbers as the iPad app.

export const DIFFICULTY = {
  easy: {
    id: 'easy',
    label: 'Easy',
    roundDuration: 120,
    maxBulldozerReaction: 4.5,
    maxHotspotReaction: 4.0,
    hotspotMotionEnabled: false,
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    roundDuration: 105,
    maxBulldozerReaction: 3.5,
    maxHotspotReaction: 3.0,
    hotspotMotionEnabled: false,
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    roundDuration: 90,
    maxBulldozerReaction: 2.2,
    maxHotspotReaction: 2.0,
    hotspotMotionEnabled: true,
  },
};

export const CONFIG = {
  // Hotspot
  hotspotMinRedInterval: 4,
  hotspotMaxRedInterval: 12,
  hotspotCooldown: 1.2,

  // Bulldozer
  bulldozerActivationDelay: 6,
  bulldozerMinInterval: 8,
  bulldozerMaxInterval: 14,
  bulldozerResolveDisplay: 0.6,

  // Boss
  bossMinInterval: 18,
  bossMaxInterval: 26,
  bossPromptTimeout: 4,

  // Slice 2 mechanics
  flowThreshold: 3,
  flowMultiplier: 1.5,
  finalPushThreshold: 25,
  finalPushTempoScale: 0.7,
  cascadeMinDelay: 1.5,
  cascadeMaxDelay: 2.8,
};

export const SYMBOL_SETS = {
  letters: ['A', 'B', 'C', 'D'],
  shapes: ['■', '◆', '●', '★'],
};

export function symbolsForDifficulty(difficultyId) {
  switch (difficultyId) {
    case 'easy':
      return SYMBOL_SETS.letters;
    case 'medium':
      return SYMBOL_SETS.shapes;
    case 'hard':
      return Math.random() < 0.5 ? SYMBOL_SETS.letters : SYMBOL_SETS.shapes;
    default:
      return SYMBOL_SETS.letters;
  }
}

export function shuffle(array) {
  const out = [...array];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function randInRange(min, max) {
  return min + Math.random() * (max - min);
}
