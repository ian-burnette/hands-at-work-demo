import { DIFFICULTY } from '../game/constants.js';

// Intro / pre-shift screen. Picks difficulty, briefs the hazards.

export default function Intro({ difficulty, onSelectDifficulty, onStart }) {
  const diffs = [DIFFICULTY.easy, DIFFICULTY.medium, DIFFICULTY.hard];

  return (
    <div className="intro">
      <div className="intro-head">
        <div className="intro-title">Hands@Work</div>
        <div className="intro-sub">SAFETY TRAINING SIMULATOR</div>
      </div>

      <div className="briefing">
        <div className="brief-card">
          <div className="brief-icon">🔨</div>
          <div className="brief-title">Work the clipboard</div>
          <div className="brief-body">
            Tap the symbols on the right in the order shown at the top of the
            clipboard. Wrong tap costs you. Three clean sequences in a row =
            FLOW state with a productivity bonus.
          </div>
        </div>
        <div className="brief-card">
          <div className="brief-icon">🔥</div>
          <div className="brief-title">Hold the safe pad</div>
          <div className="brief-body">
            Keep the pad pressed (left side, hand icon). When it goes red,
            release within the reaction window — or you burn. Late releases
            count as a near-miss.
          </div>
        </div>
        <div className="brief-card">
          <div className="brief-icon">🚜</div>
          <div className="brief-title">Watch for the dozer</div>
          <div className="brief-body">
            When the bulldozer reverses into the lane, hit STOP fast. Miss the
            window and you're done. A near-miss kicks off a cascade — another
            hazard within 2 seconds.
          </div>
        </div>
        <div className="brief-card">
          <div className="brief-icon">🗣️</div>
          <div className="brief-title">Handle the foreman</div>
          <div className="brief-body">
            He'll bark at you. Acknowledge fast or take a productivity hit —
            and he'll only get angrier the more you ignore him.
          </div>
        </div>
      </div>

      <div className="diff-row">
        {diffs.map((d) => (
          <button
            type="button"
            key={d.id}
            className={`diff-btn ${
              difficulty.id === d.id ? 'diff-btn-active' : ''
            }`}
            onClick={() => onSelectDifficulty(d)}
          >
            {d.label}
            <span className="diff-meta">
              {d.roundDuration}s · react {d.maxHotspotReaction.toFixed(1)}s
            </span>
          </button>
        ))}
      </div>

      <button type="button" className="cta-orange cta-large" onClick={onStart}>
        ▶ START SHIFT
      </button>
    </div>
  );
}
