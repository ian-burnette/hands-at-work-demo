import { useEffect, useReducer, useRef } from 'react';
import { GameEngine } from './engine.js';

// React hook that subscribes to a single GameEngine instance and re-renders
// on every state change. Returns the engine itself so views can call methods
// directly (engine.startRound(...), engine.handleSymbolTap(...), etc.).
export function useGameEngine() {
  const engineRef = useRef(null);
  if (!engineRef.current) {
    engineRef.current = new GameEngine();
  }
  const [, forceRender] = useReducer((x) => x + 1, 0);

  useEffect(() => {
    const handler = () => forceRender();
    const engine = engineRef.current;
    engine.addEventListener('change', handler);
    return () => {
      engine.removeEventListener('change', handler);
      engine._cancelAllTimers();
    };
  }, []);

  return engineRef.current;
}

export function reactionStats(samples) {
  if (!samples || samples.length === 0) {
    return { count: 0, avg: 0, stddev: 0 };
  }
  const avg =
    samples.reduce((sum, s) => sum + s.reactionTime, 0) / samples.length;
  if (samples.length === 1) {
    return { count: 1, avg, stddev: 0 };
  }
  const variance =
    samples.reduce((sum, s) => sum + (s.reactionTime - avg) ** 2, 0) /
    samples.length;
  return { count: samples.length, avg, stddev: Math.sqrt(variance) };
}
