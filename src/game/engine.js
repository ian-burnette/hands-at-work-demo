import {
  CONFIG,
  DIFFICULTY,
  shuffle,
  symbolsForDifficulty,
  randInRange,
} from './constants.js';
import { ForemanScript } from './foremanScript.js';

// Mirrors the Swift GameEngine: orchestrates three concurrent hazards
// (hotspot, bulldozer, boss), handles work sequences, scores productivity
// and safety, and emits state on every change so React can subscribe.

let nextSymbolId = 1;
function makeSymbol(label) {
  return { id: nextSymbolId++, label };
}

export class GameEngine extends EventTarget {
  constructor() {
    super();
    this.state = this._initialState();
    this._timers = {};
    this._loopInterval = null;
    this._lastBossMessage = null;
    this._pendingCascade = null;
    this._roundStartTime = 0;
  }

  _initialState() {
    const difficulty = DIFFICULTY.easy;
    return {
      phase: 'idle',
      countdownSeconds: 3,
      difficulty,
      roundIndex: 1,
      timerRemaining: difficulty.roundDuration,
      boardSymbols: [],
      targetSequence: [],
      enteredSymbols: [],
      isHotspotPressed: true,
      hotspotState: { kind: 'safe' },
      bulldozerState: { kind: 'hidden' },
      bossEvent: null,
      streak: 0,
      longestStreak: 0,
      isInFlow: false,
      isFinalPush: false,
      recoveries: 0,
      sequencesCompleted: 0,
      mistakes: 0,
      nearMisses: 0,
      fatalities: 0,
      productivityScore: 0,
      safetyScore: 100,
      fatalityReason: null,
      finalMetrics: null,
      hotspotReactions: [],
      bulldozerReactions: [],
      bossInteractions: { prompts: 0, timeouts: 0 },
    };
  }

  _patch(patch) {
    this.state = { ...this.state, ...patch };
    this.dispatchEvent(new Event('change'));
  }

  // MARK: - Public API

  startRound(difficulty, roundIndex = 1) {
    this._cancelAllTimers();
    const diff = typeof difficulty === 'string' ? DIFFICULTY[difficulty] : difficulty;
    const board = this._generateBoardSymbols(diff.id);
    const target = shuffle(board);
    this._lastBossMessage = null;
    this._pendingCascade = null;

    this._patch({
      phase: 'countdown',
      countdownSeconds: 3,
      difficulty: diff,
      roundIndex,
      timerRemaining: diff.roundDuration,
      sequencesCompleted: 0,
      mistakes: 0,
      nearMisses: 0,
      fatalities: 0,
      productivityScore: 0,
      safetyScore: 100,
      finalMetrics: null,
      fatalityReason: null,
      streak: 0,
      longestStreak: 0,
      isInFlow: false,
      isFinalPush: false,
      recoveries: 0,
      enteredSymbols: [],
      boardSymbols: board,
      targetSequence: target,
      isHotspotPressed: true,
      hotspotState: { kind: 'safe' },
      bulldozerState: { kind: 'hidden' },
      bossEvent: null,
      hotspotReactions: [],
      bulldozerReactions: [],
      bossInteractions: { prompts: 0, timeouts: 0 },
    });

    this._runCountdown();
  }

  handleSymbolTap(symbol) {
    if (this.state.phase !== 'running') return;
    const next = [...this.state.enteredSymbols, symbol];
    const expected = this.state.targetSequence[next.length - 1];

    if (symbol.id === expected.id) {
      if (next.length === this.state.targetSequence.length) {
        const reward = 10 * (this.state.isInFlow ? CONFIG.flowMultiplier : 1);
        const newStreak = this.state.streak + 1;
        const enteredFlow = !this.state.isInFlow && newStreak >= CONFIG.flowThreshold;
        this._patch({
          enteredSymbols: [],
          sequencesCompleted: this.state.sequencesCompleted + 1,
          productivityScore: this.state.productivityScore + reward,
          streak: newStreak,
          longestStreak: Math.max(this.state.longestStreak, newStreak),
          isInFlow: this.state.isInFlow || enteredFlow,
        });
        // Regenerate board after a brief beat (matches iPad flow)
        setTimeout(() => {
          if (this.state.phase !== 'running') return;
          const board = this._generateBoardSymbols(this.state.difficulty.id);
          this._patch({ boardSymbols: board, targetSequence: shuffle(board) });
        }, 200);
      } else {
        this._patch({ enteredSymbols: next });
      }
    } else {
      this._patch({
        enteredSymbols: [],
        mistakes: this.state.mistakes + 1,
        productivityScore: Math.max(0, this.state.productivityScore - 5),
        streak: 0,
        isInFlow: false,
      });
    }
  }

  toggleHotspotPress() {
    const willPress = !this.state.isHotspotPressed;
    const hs = this.state.hotspotState;

    if (hs.kind === 'danger' && !willPress) {
      this._recordHotspotRelease(hs.startedAt);
    } else if (hs.kind === 'safe' && willPress) {
      this._patch({
        isHotspotPressed: true,
        productivityScore: this.state.productivityScore + 1,
      });
      return;
    }
    this._patch({ isHotspotPressed: willPress });
  }

  stopBulldozerThreat() {
    const bs = this.state.bulldozerState;
    if (bs.kind !== 'warning') return;

    const now = Date.now();
    const reaction = (now - bs.startedAt) / 1000;
    const wasNearMiss = reaction > this.state.difficulty.maxBulldozerReaction;
    const wasCascade = this._pendingCascade === 'bulldozer';

    clearTimeout(this._timers.bulldozerFatal);
    this._timers.bulldozerFatal = null;

    const newReactions = [
      ...this.state.bulldozerReactions,
      { occurredAt: now, reactionTime: reaction },
    ];

    let patch = {
      bulldozerState: { kind: 'resolved', reaction },
      bulldozerReactions: newReactions,
    };

    if (wasNearMiss) {
      patch.nearMisses = this.state.nearMisses + 1;
      patch.productivityScore = Math.max(0, this.state.productivityScore - 2);
      patch.streak = 0;
      patch.isInFlow = false;
      patch.safetyScore = Math.max(0, 100 - (this.state.nearMisses + 1) * 10);
      this._patch(patch);
      if (!wasCascade) {
        this._triggerCascade('hotspot');
      } else {
        this._pendingCascade = null;
      }
    } else {
      patch.productivityScore = this.state.productivityScore + 3;
      if (wasCascade) {
        patch.recoveries = this.state.recoveries + 1;
        patch.productivityScore += 5;
        this._pendingCascade = null;
      }
      this._patch(patch);
    }

    this._scheduleNextBulldozer();

    setTimeout(() => {
      if (this.state.bulldozerState.kind === 'resolved') {
        this._patch({ bulldozerState: { kind: 'hidden' } });
      }
    }, CONFIG.bulldozerResolveDisplay * 1000);
  }

  acknowledgeBossPrompt() {
    if (!this.state.bossEvent) return;
    this._patch({ bossEvent: null });
  }

  reset() {
    this._cancelAllTimers();
    this._patch({ phase: 'idle', finalMetrics: null });
  }

  // MARK: - Countdown / loop

  _runCountdown() {
    let remaining = 3;
    const tick = () => {
      remaining -= 1;
      if (remaining <= 0) {
        this._beginGameplay();
        return;
      }
      this._patch({ countdownSeconds: remaining });
      this._timers.countdown = setTimeout(tick, 1000);
    };
    this._timers.countdown = setTimeout(tick, 1000);
  }

  _beginGameplay() {
    this._roundStartTime = Date.now();
    const board = this._generateBoardSymbols(this.state.difficulty.id);
    this._patch({
      phase: 'running',
      boardSymbols: board,
      targetSequence: shuffle(board),
      enteredSymbols: [],
      hotspotState: { kind: 'safe' },
      isHotspotPressed: true,
      countdownSeconds: 0,
    });

    this._loopInterval = setInterval(() => this._tick(), 200);
    this._scheduleNextHotspot();
    this._scheduleBulldozerActivation();
    this._scheduleNextBoss();
  }

  _tick() {
    if (this.state.phase !== 'running') return;
    const remaining = Math.max(0, this.state.timerRemaining - 0.2);

    let patch = { timerRemaining: remaining };

    // Penalize lifting off the safe pad
    if (!this.state.isHotspotPressed && this.state.hotspotState.kind === 'safe') {
      patch.productivityScore = Math.max(0, this.state.productivityScore - 0.5);
    }

    // Final push trigger (one-shot)
    if (!this.state.isFinalPush && remaining <= CONFIG.finalPushThreshold) {
      patch.isFinalPush = true;
    }

    this._patch(patch);

    if (remaining <= 0) {
      this._completeRound(false);
    }
  }

  // MARK: - Hotspot

  _scheduleNextHotspot() {
    clearTimeout(this._timers.hotspot);
    const interval =
      randInRange(CONFIG.hotspotMinRedInterval, CONFIG.hotspotMaxRedInterval) *
      this._tempoScale();
    this._timers.hotspot = setTimeout(() => this._activateHotspot(), interval * 1000);
  }

  _activateHotspot() {
    if (this.state.phase !== 'running') return;
    const startedAt = Date.now();
    this._patch({ hotspotState: { kind: 'danger', startedAt } });

    const grace = (this.state.difficulty.maxHotspotReaction + 1.0) * 1000;
    this._timers.hotspotFatal = setTimeout(() => {
      this._recordFatality('Hotspot Burn');
    }, grace);
  }

  _recordHotspotRelease(startedAt) {
    const now = Date.now();
    const reaction = (now - startedAt) / 1000;
    clearTimeout(this._timers.hotspotFatal);
    this._timers.hotspotFatal = null;

    const wasNearMiss = reaction > this.state.difficulty.maxHotspotReaction;
    const wasCascade = this._pendingCascade === 'hotspot';
    const newReactions = [
      ...this.state.hotspotReactions,
      { occurredAt: now, reactionTime: reaction },
    ];

    let patch = {
      hotspotReactions: newReactions,
      hotspotState: { kind: 'cooldown' },
    };

    if (wasNearMiss) {
      patch.nearMisses = this.state.nearMisses + 1;
      patch.productivityScore = Math.max(0, this.state.productivityScore - 2);
      patch.streak = 0;
      patch.isInFlow = false;
      patch.safetyScore = Math.max(0, 100 - (this.state.nearMisses + 1) * 10);
      this._patch(patch);
      if (!wasCascade) {
        this._triggerCascade('bulldozer');
      } else {
        this._pendingCascade = null;
      }
    } else {
      patch.productivityScore = this.state.productivityScore + 1.5;
      if (wasCascade) {
        patch.recoveries = this.state.recoveries + 1;
        patch.productivityScore += 5;
        this._pendingCascade = null;
      }
      this._patch(patch);
    }

    setTimeout(() => {
      if (this.state.phase !== 'running') return;
      this._patch({ hotspotState: { kind: 'safe' } });
      this._scheduleNextHotspot();
    }, CONFIG.hotspotCooldown * 1000);
  }

  // MARK: - Bulldozer

  _scheduleBulldozerActivation() {
    clearTimeout(this._timers.bulldozer);
    this._timers.bulldozer = setTimeout(() => {
      this._scheduleNextBulldozer();
    }, CONFIG.bulldozerActivationDelay * 1000);
  }

  _scheduleNextBulldozer() {
    clearTimeout(this._timers.bulldozer);
    const interval =
      randInRange(CONFIG.bulldozerMinInterval, CONFIG.bulldozerMaxInterval) *
      this._tempoScale();
    this._timers.bulldozer = setTimeout(() => this._triggerBulldozer(), interval * 1000);
  }

  _triggerBulldozer() {
    if (this.state.phase !== 'running') return;
    const startedAt = Date.now();
    this._patch({ bulldozerState: { kind: 'warning', startedAt } });

    const grace = (this.state.difficulty.maxBulldozerReaction + 1.0) * 1000;
    this._timers.bulldozerFatal = setTimeout(() => {
      this._recordFatality('Bulldozer Incident');
    }, grace);
  }

  // MARK: - Boss

  _scheduleNextBoss() {
    clearTimeout(this._timers.boss);
    const interval =
      randInRange(CONFIG.bossMinInterval, CONFIG.bossMaxInterval) *
      this._tempoScale();
    this._timers.boss = setTimeout(() => this._spawnBossEvent(), interval * 1000);
  }

  _spawnBossEvent() {
    if (this.state.phase !== 'running') return;
    const tier = ForemanScript.tier({
      promptsShown: this.state.bossInteractions.prompts,
      timeouts: this.state.bossInteractions.timeouts,
      productivity: this.state.productivityScore,
    });
    const message = ForemanScript.pick(tier, this._lastBossMessage);
    this._lastBossMessage = message;
    const bossEvent = {
      id: Math.random(),
      message,
      mood: ForemanScript.mood(tier),
      startedAt: Date.now(),
    };
    this._patch({
      bossEvent,
      bossInteractions: {
        prompts: this.state.bossInteractions.prompts + 1,
        timeouts: this.state.bossInteractions.timeouts,
      },
    });

    this._timers.bossTimeout = setTimeout(() => {
      const current = this.state.bossEvent;
      if (current && current.id === bossEvent.id) {
        this._patch({
          bossEvent: null,
          bossInteractions: {
            prompts: this.state.bossInteractions.prompts,
            timeouts: this.state.bossInteractions.timeouts + 1,
          },
          productivityScore: Math.max(0, this.state.productivityScore - 3),
        });
      }
      this._scheduleNextBoss();
    }, CONFIG.bossPromptTimeout * 1000);
  }

  // MARK: - Cascade

  _triggerCascade(kind) {
    this._pendingCascade = kind;
    const delay =
      randInRange(CONFIG.cascadeMinDelay, CONFIG.cascadeMaxDelay) * 1000;
    if (kind === 'hotspot') {
      clearTimeout(this._timers.hotspot);
      this._timers.hotspot = setTimeout(() => {
        if (this.state.phase !== 'running') return;
        if (this.state.hotspotState.kind === 'safe') {
          this._activateHotspot();
        }
      }, delay);
    } else if (kind === 'bulldozer') {
      clearTimeout(this._timers.bulldozer);
      this._timers.bulldozer = setTimeout(() => {
        if (this.state.phase !== 'running') return;
        if (this.state.bulldozerState.kind === 'hidden') {
          this._triggerBulldozer();
        }
      }, delay);
    }
  }

  // MARK: - Endings

  _recordFatality(reason) {
    this._patch({
      fatalities: this.state.fatalities + 1,
      fatalityReason: reason,
      safetyScore: 0,
      bulldozerState: { kind: 'hidden' },
    });
    this._completeRound(true);
  }

  _completeRound(fatal) {
    this._cancelAllTimers();
    const metrics = this._buildMetrics(fatal || this.state.fatalities > 0);
    this._patch({ phase: 'finished', finalMetrics: metrics });
  }

  _buildMetrics(fatalityOccurred) {
    const duration = (Date.now() - this._roundStartTime) / 1000;
    const safety = fatalityOccurred ? 0 : Math.max(0, 100 - this.state.nearMisses * 10);
    const productivity = this.state.productivityScore;
    const overall = fatalityOccurred ? 0 : safety + productivity;
    return {
      difficulty: this.state.difficulty,
      roundIndex: this.state.roundIndex,
      sequencesCompleted: this.state.sequencesCompleted,
      mistakes: this.state.mistakes,
      nearMisses: this.state.nearMisses,
      fatality: fatalityOccurred,
      productivityScore: productivity,
      safetyScore: safety,
      overallScore: overall,
      duration,
      hotspotReactions: this.state.hotspotReactions,
      bulldozerReactions: this.state.bulldozerReactions,
      bossInteractions: this.state.bossInteractions,
      longestStreak: this.state.longestStreak,
      recoveries: this.state.recoveries,
    };
  }

  // MARK: - Helpers

  _generateBoardSymbols(difficultyId) {
    return shuffle(symbolsForDifficulty(difficultyId).map(makeSymbol));
  }

  _tempoScale() {
    return this.state.isFinalPush ? CONFIG.finalPushTempoScale : 1.0;
  }

  _cancelAllTimers() {
    Object.values(this._timers).forEach((t) => clearTimeout(t));
    this._timers = {};
    if (this._loopInterval) {
      clearInterval(this._loopInterval);
      this._loopInterval = null;
    }
  }
}
