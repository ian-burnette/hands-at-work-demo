// Tiered foreman barks. Tier escalates as the boss gets ignored or
// productivity slips, mirroring the iPad app's ForemanScript.

const NUDGES = [
  "Quit daydreaming.",
  "Heads up — clock's running.",
  "Eyes on the work, not the sky.",
  "You're costing me money standing there.",
  "Let's keep it moving.",
  "That clipboard ain't gonna fill itself.",
];

const PRESSURES = [
  "We've been through this — move.",
  "I'm not paying you to think about it.",
  "Three guys could've done that by now.",
  "You deaf? MOVE.",
  "Pick up the pace or pick up your check.",
  "Stop gawking at the bulldozer and WORK.",
  "What's the hold-up?",
];

const ANGRIES = [
  "That's on YOU.",
  "Pull your head out.",
  "One more screw-up and you're off the crew.",
  "This ain't your first day, act like it.",
  "I've seen apprentices do better!",
  "You wanna get somebody hurt?",
  "Boss is gonna hear about this.",
];

export const ForemanScript = {
  tier({ promptsShown, timeouts, productivity }) {
    if (timeouts > 0 || productivity < -10) return 'angry';
    if (promptsShown >= 2 || productivity < 10) return 'pressure';
    return 'nudge';
  },

  pick(tier, avoiding) {
    const pool =
      tier === 'angry' ? ANGRIES : tier === 'pressure' ? PRESSURES : NUDGES;
    const filtered = pool.filter((m) => m !== avoiding);
    const choices = filtered.length ? filtered : pool;
    return choices[Math.floor(Math.random() * choices.length)];
  },

  mood(tier) {
    if (tier === 'angry') return 'furious';
    if (tier === 'pressure') return 'annoyed';
    return 'neutral';
  },
};
