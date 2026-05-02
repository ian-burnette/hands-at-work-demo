import { useState } from 'react';
import { useGameEngine } from './game/useGameEngine.js';
import { DIFFICULTY } from './game/constants.js';
import Scene from './components/Scene.jsx';
import GameHUD from './components/GameHUD.jsx';
import Workstation from './components/Workstation.jsx';
import SafetyZone from './components/SafetyZone.jsx';
import Intro from './components/Intro.jsx';
import Summary from './components/Summary.jsx';
import {
  BossOverlay,
  FlowBanner,
  HotspotVignette,
  FatalityOverlay,
} from './components/Overlays.jsx';

export default function App() {
  const engine = useGameEngine();
  const [difficulty, setDifficulty] = useState(DIFFICULTY.easy);
  // Two on-top screens that aren't tied to engine.phase: pre-shift intro
  // and post-shift summary (engine still controls the actual play).
  const [showIntro, setShowIntro] = useState(true);

  const start = () => {
    setShowIntro(false);
    engine.startRound(difficulty);
  };

  const playAgain = () => {
    engine.reset();
    engine.startRound(difficulty);
  };

  const changeDifficulty = () => {
    engine.reset();
    setShowIntro(true);
  };

  const inGame =
    !showIntro &&
    (engine.state.phase === 'countdown' || engine.state.phase === 'running');

  const showSummary = !showIntro && engine.state.phase === 'finished';

  return (
    <div className="app">
      <Scene />

      {showIntro && (
        <Intro
          difficulty={difficulty}
          onSelectDifficulty={setDifficulty}
          onStart={start}
        />
      )}

      {inGame && <Game engine={engine} />}

      {showSummary && (
        <Summary
          metrics={engine.state.finalMetrics}
          onPlayAgain={playAgain}
          onChangeDifficulty={changeDifficulty}
        />
      )}
    </div>
  );
}

function Game({ engine }) {
  const s = engine.state;
  const isHotspotDanger = s.hotspotState.kind === 'danger';

  return (
    <div className="game">
      <GameHUD engine={engine} />

      {s.phase === 'countdown' ? (
        <Countdown seconds={s.countdownSeconds} />
      ) : (
        <div className="play-area">
          <SafetyZone engine={engine} />
          <Workstation engine={engine} />
        </div>
      )}

      <HotspotVignette active={isHotspotDanger} />
      {s.isInFlow && <FlowBanner streak={s.streak} />}
      <BossOverlay
        event={s.bossEvent}
        onAck={() => engine.acknowledgeBossPrompt()}
      />
      <FatalityOverlay reason={s.fatalityReason} />
    </div>
  );
}

function Countdown({ seconds }) {
  return (
    <div className="countdown">
      <div className="countdown-number">{seconds > 0 ? seconds : 'GO'}</div>
      <div className="countdown-label">SHIFT STARTING</div>
    </div>
  );
}
