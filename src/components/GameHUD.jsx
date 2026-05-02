// HUD strip: timer (with FINAL PUSH pulse), three score pills, progress bar.

export default function GameHUD({ engine }) {
  const s = engine.state;
  const progress = Math.max(
    0,
    Math.min(1, s.timerRemaining / s.difficulty.roundDuration),
  );
  const safetyLow = s.safetyScore < 50;

  return (
    <div className="hud">
      <div className="hud-row">
        <div className="hud-timer">
          <div
            className={`hud-label ${s.isFinalPush ? 'hud-label-finalpush' : ''}`}
          >
            {s.isFinalPush ? 'FINAL PUSH' : 'TIME'}
          </div>
          <div className={`hud-time ${s.isFinalPush ? 'hud-time-pulse' : ''}`}>
            {s.timerRemaining.toFixed(1)}
          </div>
        </div>

        <div className="hud-pills">
          <ScorePill title="PROD" value={s.productivityScore} icon="🔨" />
          <ScorePill title="SAFE" value={s.safetyScore} icon="🛡" warn={safetyLow} />
          <ScorePill title="SEQ" value={s.sequencesCompleted} icon="✓" />
        </div>
      </div>
      <div className="hud-bar">
        <div
          className={`hud-bar-fill ${progress < 0.25 ? 'hud-bar-fill-warn' : ''}`}
          style={{ width: `${progress * 100}%` }}
        />
      </div>
    </div>
  );
}

function ScorePill({ title, value, icon, warn }) {
  return (
    <div className={`pill ${warn ? 'pill-warn' : ''}`}>
      <div className="pill-icon">{icon}</div>
      <div className="pill-value">{Math.round(value)}</div>
      <div className="pill-title">{title}</div>
    </div>
  );
}
