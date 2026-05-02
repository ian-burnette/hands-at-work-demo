// Bulldozer lane (top) + Hotspot pad (bottom). Tap-and-hold (or click) on
// the hotspot pad maps to the iPad's "press to stay safe" gesture: clicking
// once toggles pressed/released. Click STOP to clear a bulldozer warning.

import Bulldozer from './Bulldozer.jsx';

export default function SafetyZone({ engine }) {
  const s = engine.state;
  const isWarning = s.bulldozerState.kind === 'warning';
  const isResolved = s.bulldozerState.kind === 'resolved';
  const isHidden = s.bulldozerState.kind === 'hidden';

  return (
    <div className="safety-zone">
      <div className="bulldozer-lane">
        {isHidden && (
          <div className="status-pill status-pill-safe">All clear</div>
        )}
        {isResolved && (
          <div
            className={`status-pill ${
              s.bulldozerState.reaction > s.difficulty.maxBulldozerReaction
                ? 'status-pill-warn'
                : 'status-pill-safe'
            }`}
          >
            Stopped: {s.bulldozerState.reaction.toFixed(2)}s
          </div>
        )}
        {isWarning && (
          <div className="bulldozer-warning">
            <div className="bulldozer-banner">⚠️ BULLDOZER REVERSING</div>
            <div className="bulldozer-rolling">
              <Bulldozer scale={1.0} />
            </div>
            <button
              type="button"
              className="stop-btn"
              onClick={() => engine.stopBulldozerThreat()}
            >
              ✋ STOP
            </button>
          </div>
        )}
      </div>

      <Hotspot engine={engine} />
    </div>
  );
}

function Hotspot({ engine }) {
  const s = engine.state;
  const isDanger = s.hotspotState.kind === 'danger';
  const isCooldown = s.hotspotState.kind === 'cooldown';
  const isPressed = s.isHotspotPressed;

  let label;
  let stateClass;
  if (isDanger) {
    label = 'RELEASE NOW';
    stateClass = 'hotspot-danger';
  } else if (isCooldown) {
    label = 'COOLING';
    stateClass = 'hotspot-cooldown';
  } else if (isPressed) {
    label = 'HOLDING';
    stateClass = 'hotspot-holding';
  } else {
    label = 'TOUCH PAD';
    stateClass = 'hotspot-safe';
  }

  return (
    <div className="hotspot-wrapper">
      <button
        type="button"
        className={`hotspot ${stateClass} ${isDanger ? 'hotspot-pulse' : ''}`}
        onClick={() => engine.toggleHotspotPress()}
        aria-label={label}
      >
        <span className="hotspot-icon">
          {isDanger ? '🔥' : isPressed ? '👇' : '✋'}
        </span>
      </button>
      <div className={`hotspot-label ${stateClass}`}>{label}</div>
    </div>
  );
}
