// Tilted clipboard with target sequence row + 2x2 symbol grid input.

export default function Workstation({ engine }) {
  const s = engine.state;
  const enteredCount = s.enteredSymbols.length;

  return (
    <div className="clipboard">
      <div className="clipboard-clip" />
      <div className="clipboard-paper">
        <div className="sequence-row">
          {s.targetSequence.map((sym, i) => (
            <div
              key={sym.id}
              className={`sequence-cell ${
                i === enteredCount ? 'sequence-cell-next' : ''
              } ${i < enteredCount ? 'sequence-cell-done' : ''}`}
            >
              <span className="sequence-glyph">{sym.label}</span>
              {i < enteredCount && <span className="sequence-check">✓</span>}
              {i === enteredCount && <span className="sequence-tag">NEXT</span>}
            </div>
          ))}
        </div>

        <div className="clipboard-divider" />

        <div className="symbol-grid">
          {s.boardSymbols.map((sym) => (
            <button
              key={sym.id}
              type="button"
              className="symbol-btn"
              onClick={() => engine.handleSymbolTap(sym)}
            >
              {sym.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
