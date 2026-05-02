import Foreman from './Foreman.jsx';

// Boss prompt overlay — full-screen scrim with foreman + speech bubble.

export function BossOverlay({ event, onAck }) {
  if (!event) return null;
  const label =
    event.mood === 'furious'
      ? 'FOREMAN (LOSING IT):'
      : event.mood === 'annoyed'
        ? 'FOREMAN (PISSED):'
        : 'FOREMAN:';

  return (
    <div className="overlay overlay-boss">
      <div className="boss-row">
        <Foreman scale={0.55} mood={event.mood} />
        <div className="bubble-wrap">
          <div className={`bubble bubble-${event.mood}`}>
            <div className="bubble-label">{label}</div>
            <div className="bubble-message">{event.message}</div>
          </div>
          <button type="button" className="cta-orange" onClick={onAck}>
            GOT IT
          </button>
        </div>
      </div>
    </div>
  );
}

// FLOW banner that pulses while the player is on a clean streak.
export function FlowBanner({ streak }) {
  return (
    <div className="flow-banner-wrap">
      <div className="flow-banner">
        <span className="flow-bolt">⚡</span>
        <span className="flow-text">FLOW</span>
        <span className="flow-streak">×{streak}</span>
      </div>
    </div>
  );
}

// Tunnel-vision vignette during hotspot danger.
export function HotspotVignette({ active }) {
  return (
    <div className={`vignette ${active ? 'vignette-active' : ''}`} aria-hidden />
  );
}

// Fatality overlay — flashing warning + reason.
export function FatalityOverlay({ reason }) {
  if (!reason) return null;
  return (
    <div className="overlay overlay-fatal">
      <div className="fatal-card">
        <div className="fatal-icon">⚠️</div>
        <div className="fatal-title">INCIDENT OCCURRED</div>
        <div className="fatal-reason">{reason}</div>
        <div className="fatal-stripe" />
      </div>
    </div>
  );
}
