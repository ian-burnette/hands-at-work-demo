import { reactionStats } from '../game/useGameEngine.js';

// Post-round summary: scores, highlights (best streak, recoveries),
// reaction-time avg + consistency per hazard, full detail grid.

export default function Summary({ metrics, onPlayAgain, onChangeDifficulty }) {
  if (!metrics) return null;

  const hot = reactionStats(metrics.hotspotReactions);
  const dozer = reactionStats(metrics.bulldozerReactions);

  return (
    <div className="summary">
      <div className="summary-head">
        <div className={`summary-icon ${metrics.fatality ? 'summary-icon-bad' : ''}`}>
          {metrics.fatality ? '⚠️' : '✅'}
        </div>
        <div className="summary-title">Shift Complete</div>
        <div className="summary-stripe" />
      </div>

      <div className="score-cards">
        <ScoreCard
          title="Productivity"
          value={metrics.productivityScore}
          icon="🔨"
          tone="orange"
        />
        <ScoreCard
          title="Safety"
          value={metrics.safetyScore}
          icon="🛡"
          tone={metrics.safetyScore > 50 ? 'green' : 'red'}
        />
        <ScoreCard
          title="Overall"
          value={metrics.overallScore}
          icon="⭐"
          tone="yellow"
        />
      </div>

      <div className="highlights">
        <Highlight
          label="BEST STREAK"
          value={`×${metrics.longestStreak}`}
          subtitle={streakSubtitle(metrics.longestStreak)}
          icon="⚡"
          tone="yellow"
        />
        <Highlight
          label="RECOVERIES"
          value={`${metrics.recoveries}`}
          subtitle={recoverySubtitle(metrics.recoveries, metrics.nearMisses)}
          icon="↺"
          tone="green"
        />
      </div>

      <Section title="REACTION BREAKDOWN">
        <ReactionRow
          label="Hotspot"
          icon="🔥"
          tint="red"
          stats={hot}
        />
        <ReactionRow
          label="Bulldozer"
          icon="🚜"
          tint="yellow"
          stats={dozer}
        />
      </Section>

      <Section title="SHIFT DETAILS">
        <DetailRow label="Difficulty" value={metrics.difficulty.label} icon="📊" />
        <DetailRow label="Sequences" value={metrics.sequencesCompleted} icon="✓" />
        <DetailRow label="Near Misses" value={metrics.nearMisses} icon="!" />
        <DetailRow label="Mistakes" value={metrics.mistakes} icon="✕" />
        <DetailRow label="Duration" value={`${metrics.duration.toFixed(1)}s`} icon="⏱" />
        <DetailRow label="Boss Prompts" value={metrics.bossInteractions.prompts} icon="📣" />
        <DetailRow label="Boss Timeouts" value={metrics.bossInteractions.timeouts} icon="⌛" />
      </Section>

      {metrics.fatality && (
        <div className="fatal-warn">⚠️ A fatality was recorded this shift.</div>
      )}

      <div className="summary-actions">
        <button type="button" className="cta-orange cta-large" onClick={onPlayAgain}>
          ▶ AGAIN
        </button>
        <button type="button" className="cta-outline" onClick={onChangeDifficulty}>
          CHANGE DIFFICULTY
        </button>
      </div>
    </div>
  );
}

function ScoreCard({ title, value, icon, tone }) {
  return (
    <div className={`score-card score-card-${tone}`}>
      <div className="score-icon">{icon}</div>
      <div className="score-value">{value.toFixed(1)}</div>
      <div className="score-title">{title}</div>
    </div>
  );
}

function Highlight({ label, value, subtitle, icon, tone }) {
  return (
    <div className={`highlight highlight-${tone}`}>
      <div className="highlight-row">
        <span className="highlight-icon">{icon}</span>
        <span className="highlight-label">{label}</span>
      </div>
      <div className="highlight-value">{value}</div>
      <div className="highlight-sub">{subtitle}</div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="section">
      <div className="section-title">{title}</div>
      {children}
    </div>
  );
}

function DetailRow({ label, value, icon }) {
  return (
    <div className="detail-row">
      <span className="detail-icon">{icon}</span>
      <span className="detail-label">{label}</span>
      <span className="detail-value">{value}</span>
    </div>
  );
}

function ReactionRow({ label, icon, tint, stats }) {
  if (stats.count === 0) {
    return (
      <div className="reaction-row">
        <span className="detail-icon">{icon}</span>
        <span className="reaction-label">{label}</span>
        <span className="reaction-empty">No reactions this shift</span>
      </div>
    );
  }
  const sdClass =
    stats.stddev < 0.25 ? 'sd-tight' : stats.stddev < 0.6 ? 'sd-mid' : 'sd-loose';
  return (
    <div className={`reaction-row reaction-row-${tint}`}>
      <span className="detail-icon">{icon}</span>
      <div className="reaction-info">
        <div className="reaction-label">{label}</div>
        <div className="reaction-count">
          {stats.count} {stats.count === 1 ? 'reaction' : 'reactions'}
        </div>
      </div>
      <div className="reaction-numbers">
        <div className="reaction-avg">{stats.avg.toFixed(2)}s</div>
        <div className={`reaction-sd ${sdClass}`}>± {stats.stddev.toFixed(2)}s</div>
      </div>
    </div>
  );
}

function streakSubtitle(s) {
  if (s <= 2) return 'Keep the combo going.';
  if (s <= 5) return 'You caught a rhythm.';
  if (s <= 9) return 'Solid run.';
  return 'In the zone.';
}

function recoverySubtitle(r, nm) {
  if (r === 0) return nm === 0 ? 'No close calls.' : "Couldn't pull it back.";
  if (r === 1) return 'One clutch save.';
  return 'Multiple saves — nerves of steel.';
}
