// canvas-shell.jsx — Reusable Noon canvas shell that wraps every in-app flow.
//
// Layout (full viewport):
//   ┌────────────────────────────────────────────────────────────┐
//   │ TOPBAR · noon · workspace · flow name · avatar             │
//   ├──────────┬──────────────────────────────────────┬──────────┤
//   │ LAYERS   │   CANVAS (dot grid)                  │ NOTES    │
//   │  tree    │     [selection box around content]   │ panel    │
//   │ ghosted  │                                      │ design   │
//   │          │                                      │ notes    │
//   ├──────────┴──────────────────────────────────────┴──────────┤
//   │ [Canvas View] · ◀ prev · current state · next ▶ · [Code]   │
//   └────────────────────────────────────────────────────────────┘
//
// The shell takes a `states` array; the flow renders its current content as
// children. The shell handles all chrome: layers, notes, state navigation,
// selection box, label pill, and the orange cursor + slash-prompt affordance.
// ─────────────────────────────────────────────────────────────────────────

function CanvasShell({
  flowName,
  workspace = 'Acme Studio',
  layers = [],
  states = [],
  stateIdx = 0,
  setStateIdx,
  framed = true,
  children
}) {
  const current = states[stateIdx] || {};
  const prev = states[stateIdx - 1];
  const next = states[stateIdx + 1];

  // Orange cursor follows real mouse anywhere inside the canvas-center
  const centerRef = React.useRef(null);
  const cursorRef = React.useRef(null);
  const [insideCanvas, setInsideCanvas] = React.useState(false);

  React.useEffect(() => {
    const el = centerRef.current;
    if (!el) return;
    const onMove = (e) => {
      if (!cursorRef.current) return;
      const r = el.getBoundingClientRect();
      cursorRef.current.style.transform =
      `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px)`;
    };
    const onEnter = () => setInsideCanvas(true);
    const onLeave = () => setInsideCanvas(false);
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseenter', onEnter);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseenter', onEnter);
      el.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  // Slash-prompt: pressing "/" opens a tiny AI input that auto-dismisses.
  const [promptOpen, setPromptOpen] = React.useState(false);
  const [promptValue, setPromptValue] = React.useState('');
  const promptInputRef = React.useRef(null);

  React.useEffect(() => {
    const onKey = (e) => {
      if (e.key === '/' && !promptOpen &&
      !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        setPromptOpen(true);
        setTimeout(() => promptInputRef.current?.focus(), 30);
      } else if (e.key === 'Escape' && promptOpen) {
        setPromptOpen(false);
        setPromptValue('');
      } else if (e.key === 'ArrowLeft' && setStateIdx && stateIdx > 0 && !promptOpen) {
        setStateIdx(stateIdx - 1);
      } else if (e.key === 'ArrowRight' && setStateIdx && stateIdx < states.length - 1 && !promptOpen) {
        setStateIdx(stateIdx + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [promptOpen, stateIdx, states.length, setStateIdx]);

  return (
    <>
      <style>{CANVAS_SHELL_CSS}</style>

      <div className="cs-shell">
        {/* ── TOPBAR ─────────────────────────────────────────────── */}
        <header className="cs-topbar">
          <div className="cs-tb-l">
            <a href="index.html" className="cs-brand" title="Back to index">
              <span className="cs-logo">
                <i></i><i></i><i></i><i></i>
              </span>
              <b>noon</b>
            </a>
            <span className="cs-bread">
              <span className="cs-bread-sep">/</span>
              <span className="cs-bread-ws">{workspace}</span>
              <span className="cs-bread-sep">/</span>
              <span className="cs-bread-current">{flowName}</span>
            </span>
          </div>
          <div className="cs-tb-r">
            <button className="cs-tb-icon" title="Share">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <circle cx="3.5" cy="7" r="1.5" stroke="currentColor" strokeWidth="1.2" />
                <circle cx="10.5" cy="3.5" r="1.5" stroke="currentColor" strokeWidth="1.2" />
                <circle cx="10.5" cy="10.5" r="1.5" stroke="currentColor" strokeWidth="1.2" />
                <path d="M5 6.3l4-2M5 7.7l4 2" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </button>
            <button className="cs-tb-icon" title="Comments">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M2 3.5h10v6H7l-2 2v-2H2z" stroke="currentColor" strokeWidth="1.2"
                strokeLinejoin="round" />
              </svg>
            </button>
            <div className="cs-avatar">A</div>
          </div>
        </header>

        {/* ── BODY (3 cols) ──────────────────────────────────────── */}
        <div className="cs-body">

          {/* LEFT — layers tree */}
          <aside className="cs-left">
            <div className="cs-panel-h">
              <span className="cs-panel-tabs">
                <button data-on="1">Layers</button>
                <button>Assets</button>
              </span>
            </div>
            <div className="cs-layers">
              {layers.map((layer, i) =>
              <div key={i}
              className={'cs-layer' + (layer.focused ? ' focused' : '')}
              style={{ paddingLeft: 10 + layer.depth * 14 }}>
                  <span className="cs-layer-caret">
                    {layer.children ?
                  <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                        <path d="M2.5 1.5L5.5 4L2.5 6.5" stroke="currentColor"
                    strokeWidth="1" strokeLinecap="round" />
                      </svg> :
                  null}
                  </span>
                  <span className="cs-layer-glyph" data-kind={layer.kind || 'el'}></span>
                  <span className="cs-layer-name">{layer.name}</span>
                </div>
              )}
            </div>
          </aside>

          {/* CENTER — canvas with dot grid and the flow content */}
          <div className="cs-center" ref={centerRef}>
            <div className="cs-canvas-bg"></div>

            {/* Floating selection wrapper + label + dimensions */}
            <div className="cs-stage" style={{ padding: "0px" }}>
              {framed ?
              <div className="cs-focus-frame" data-state={current.id}>
                  {/* Label pill above */}
                  <div className="cs-focus-label">
                    <span className="cs-focus-glyph"></span>
                    <span>{current.focusLabel || flowName}</span>
                  </div>
                  {/* The flow content */}
                  <div className="cs-focus-body" data-noon-content="1">
                    {children}
                  </div>
                  {/* W × H dimensions below */}
                  {current.dims &&
                <div className="cs-focus-dims">
                      <span>W {current.dims.w}</span>
                      <span className="cs-focus-times">×</span>
                      <span>H {current.dims.h}</span>
                    </div>
                }
                  {/* Corner handles */}
                  <span className="cs-h cs-h-tl"></span>
                  <span className="cs-h cs-h-tr"></span>
                  <span className="cs-h cs-h-bl"></span>
                  <span className="cs-h cs-h-br"></span>
                </div> :

              children
              }
            </div>

            {/* Orange cursor */}
            <div ref={cursorRef}
            className={'cs-cursor' + (insideCanvas ? ' show' : '')}>
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <path d="M3 2L14 11L9 12L7 17z" fill="var(--noon-orange)"
                stroke="white" strokeWidth="1.2" strokeLinejoin="round" />
              </svg>
            </div>

            {/* Slash hint (visual) */}
            {!promptOpen &&
            <div className="cs-slash-hint">
                Press <kbd>/</kbd> to ask Noon
              </div>
            }

            {/* Slash prompt input */}
            {promptOpen &&
            <div className="cs-prompt">
                <span className="cs-prompt-glyph">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M7 1L8.5 5.5L13 7L8.5 8.5L7 13L5.5 8.5L1 7L5.5 5.5z"
                  fill="currentColor" />
                  </svg>
                </span>
                <input ref={promptInputRef} type="text" placeholder="Ask Noon anything…"
              value={promptValue}
              onChange={(e) => setPromptValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setPromptOpen(false);
                  setPromptValue('');
                }
              }} />
                <kbd>esc</kbd>
              </div>
            }
          </div>

          {/* RIGHT — design notes */}
          <aside className="cs-right">
            <div className="cs-panel-h">
              <span className="cs-panel-tabs">
                <button data-on="1">Notes</button>
                <button>Inspect</button>
              </span>
            </div>
            <div className="cs-notes">
              <div className="cs-state-tag">
                <span className="cs-state-dot" data-state={current.id}></span>
                <span>{current.label}</span>
              </div>
              <div className="cs-state-h">{current.focusLabel}</div>
              {(current.notes || []).map((n, i) =>
              <div key={i} className="cs-note">
                  <div className="cs-note-h">{n.title}</div>
                  <p className="cs-note-body">{n.body}</p>
                </div>
              )}
            </div>
          </aside>
        </div>

        {/* ── BOTTOM BAR ─────────────────────────────────────────── */}
        <footer className="cs-bottom">
          <div className="cs-bb-l">
            <button className="cs-view-btn cs-view-on">
              <span className="cs-view-dot"></span>
              Canvas View
            </button>
          </div>

          <div className="cs-state-nav">
            <button className="cs-state-arrow"
            disabled={!prev}
            onClick={() => setStateIdx && setStateIdx(stateIdx - 1)}>
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                <path d="M7 2L3 5.5L7 9" stroke="currentColor" strokeWidth="1.4"
                strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {prev ? prev.label : 'Start'}
            </button>
            <div className="cs-state-pips">
              {states.map((s, i) =>
              <button key={s.id}
              className={'cs-pip' + (i === stateIdx ? ' on' : '')}
              onClick={() => setStateIdx && setStateIdx(i)}>
                  <span className="cs-pip-dot" data-state={s.id}></span>
                  <span className="cs-pip-lbl">{s.label}</span>
                </button>
              )}
            </div>
            <button className="cs-state-arrow"
            disabled={!next}
            onClick={() => setStateIdx && setStateIdx(stateIdx + 1)}>
              {next ? next.label : 'End'}
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                <path d="M4 2L8 5.5L4 9" stroke="currentColor" strokeWidth="1.4"
                strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <div className="cs-bb-r">
            <button className="cs-view-btn">Code View</button>
          </div>
        </footer>
      </div>
    </>);

}

const CANVAS_SHELL_CSS = `
  .cs-shell {
    position: fixed; inset: 0;
    display: grid;
    grid-template-rows: 48px 1fr 44px;
    background: var(--noon-canvas);
    color: var(--noon-text);
    font-family: 'Inter', system-ui, sans-serif;
    overflow: hidden;
  }

  /* ── TOPBAR ──────────────────────────────────────────────────── */
  .cs-topbar {
    background: var(--noon-panel, #FAF6EE);
    border-bottom: 1px solid var(--noon-border);
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 14px;
    font-size: 13px;
  }
  .cs-tb-l { display: flex; align-items: center; gap: 14px; min-width: 0; }
  .cs-tb-r { display: flex; align-items: center; gap: 8px; }
  .cs-brand {
    display: inline-flex; align-items: center; gap: 8px;
    color: var(--noon-text); font-weight: 600;
    padding: 4px 8px; border-radius: 6px;
    transition: background 100ms;
  }
  .cs-brand:hover { background: rgba(0,0,0,0.04); }
  .cs-logo {
    width: 16px; height: 16px;
    display: grid; grid-template-columns: 1fr 1fr; gap: 1.5px;
  }
  .cs-logo i {
    background: var(--noon-orange);
    border-radius: 1.5px;
  }
  .cs-bread {
    display: inline-flex; align-items: center; gap: 8px;
    color: var(--noon-text-2);
    font-family: var(--mono); font-size: 12px;
    white-space: nowrap;
    overflow: hidden; text-overflow: ellipsis;
    min-width: 0;
  }
  .cs-bread-sep { color: var(--noon-text-3); }
  .cs-bread-ws { color: var(--noon-text-2); }
  .cs-bread-current { color: var(--noon-text); }
  .cs-tb-icon {
    appearance: none; border: 0; background: transparent;
    color: var(--noon-text-2);
    width: 28px; height: 28px; border-radius: 6px; cursor: default;
    display: inline-flex; align-items: center; justify-content: center;
    transition: background 100ms, color 100ms;
  }
  .cs-tb-icon:hover { background: rgba(0,0,0,0.06); color: var(--noon-text); }
  .cs-avatar {
    width: 26px; height: 26px; border-radius: 999px;
    background: linear-gradient(135deg, #C84B27, #B53E1E);
    color: white;
    font-size: 11px; font-weight: 600;
    display: inline-flex; align-items: center; justify-content: center;
    margin-left: 4px;
  }

  /* ── BODY ────────────────────────────────────────────────────── */
  .cs-body {
    display: grid;
    grid-template-columns: 240px 1fr 280px;
    min-height: 0;
  }

  /* Side panels share visual style */
  .cs-left, .cs-right {
    background: var(--noon-panel, #FAF6EE);
    display: flex; flex-direction: column;
    overflow: hidden;
  }
  .cs-left { border-right: 1px solid var(--noon-border); }
  .cs-right { border-left: 1px solid var(--noon-border); }
  .cs-panel-h {
    padding: 8px 10px;
    border-bottom: 1px solid var(--noon-border);
  }
  .cs-panel-tabs { display: flex; gap: 1px; }
  .cs-panel-tabs button {
    appearance: none; border: 0; background: transparent;
    font: inherit; font-size: 11.5px; font-weight: 500;
    color: var(--noon-text-2);
    padding: 5px 10px; border-radius: 5px; cursor: default;
  }
  .cs-panel-tabs button[data-on="1"] {
    background: var(--noon-label-bg);
    color: var(--noon-text);
  }

  /* ── LEFT · layers tree ──────────────────────────────────────── */
  .cs-layers {
    padding: 8px 0;
    overflow-y: auto;
    flex: 1;
    font-family: var(--mono);
    font-size: 11px;
    line-height: 1.5;
  }
  .cs-layer {
    display: grid; grid-template-columns: 14px 12px 1fr;
    align-items: center; gap: 6px;
    padding: 4px 12px 4px 0;
    color: var(--noon-text-3);
    opacity: 0.7;
    border-left: 2px solid transparent;
    cursor: default;
    transition: color 100ms, background 100ms, opacity 100ms;
  }
  .cs-layer:hover { color: var(--noon-text-2); opacity: 1; }
  .cs-layer.focused {
    color: var(--noon-orange);
    opacity: 1;
    background: var(--noon-orange-10);
    border-left-color: var(--noon-orange);
  }
  .cs-layer-caret { display: inline-flex; color: currentColor; opacity: 0.6; }
  .cs-layer-glyph {
    width: 10px; height: 10px;
    border: 1px solid currentColor;
    border-radius: 2px;
    opacity: 0.6;
  }
  .cs-layer-glyph[data-kind="text"] { border-radius: 0; }
  .cs-layer-glyph[data-kind="comp"] {
    background: currentColor; opacity: 0.4;
  }
  .cs-layer-name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

  /* ── CENTER · canvas ─────────────────────────────────────────── */
  .cs-center {
    position: relative;
    overflow: hidden;
    cursor: none;  /* hide system cursor; orange cursor takes over */
  }
  .cs-canvas-bg {
    position: absolute; inset: 0;
    background-color: var(--noon-canvas);
    background-image: radial-gradient(circle, var(--noon-dot) 1px, transparent 1px);
    background-size: 24px 24px;
    background-position: -0.5px -0.5px;
  }
  .cs-stage {
    position: relative; z-index: 1;
    width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: center;
    padding: 40px;
    overflow: auto;
  }

  /* Selection frame around the flow content */
  .cs-focus-frame {
    position: relative;
    outline: 1.5px dashed var(--noon-orange);
    outline-offset: 12px;
    border-radius: 4px;
    transition: outline-color 200ms;
  }
  .cs-focus-label {
    position: absolute; top: -32px; left: -12px;
    display: inline-flex; align-items: center; gap: 6px;
    background: var(--noon-orange); color: white;
    font-size: 11px; font-weight: 500;
    padding: 3px 9px;
    border-radius: 4px 4px 4px 0;
    font-family: var(--mono);
    white-space: nowrap;
  }
  .cs-focus-glyph {
    width: 8px; height: 8px; background: white; border-radius: 1.5px;
    opacity: 0.85;
  }
  .cs-focus-dims {
    position: absolute; bottom: -28px; right: -12px;
    display: inline-flex; align-items: center; gap: 4px;
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-orange);
    background: var(--noon-canvas);
    padding: 2px 6px;
    border-radius: 3px;
    font-variant-numeric: tabular-nums;
  }
  .cs-focus-times { color: var(--noon-text-3); }

  /* Corner handles */
  .cs-h {
    position: absolute;
    width: 8px; height: 8px;
    background: var(--noon-orange);
    border: 1.5px solid white;
    box-shadow: 0 0 0 0.5px rgba(0,0,0,0.12);
    border-radius: 2px;
    z-index: 4;
  }
  .cs-h-tl { top: -16px; left: -16px; }
  .cs-h-tr { top: -16px; right: -16px; }
  .cs-h-bl { bottom: -16px; left: -16px; }
  .cs-h-br { bottom: -16px; right: -16px; }

  /* Orange cursor */
  .cs-cursor {
    position: absolute; top: 0; left: 0;
    pointer-events: none;
    opacity: 0;
    z-index: 10;
    will-change: transform;
    margin-left: -3px; margin-top: -2px;
    filter: drop-shadow(0 1px 2px rgba(0,0,0,0.18));
  }
  .cs-cursor.show { opacity: 1; }

  /* Slash hint */
  .cs-slash-hint {
    position: absolute; right: 16px; bottom: 14px;
    display: inline-flex; align-items: center; gap: 6px;
    background: rgba(26, 22, 16, 0.78);
    color: rgba(255,255,255,0.85);
    font-size: 11px;
    padding: 5px 10px;
    border-radius: 6px;
    font-family: var(--mono);
    pointer-events: none;
    backdrop-filter: blur(6px);
    z-index: 5;
  }
  .cs-slash-hint kbd {
    background: rgba(255,255,255,0.18);
    color: white;
    border-radius: 3px;
    padding: 0 5px;
    font-family: inherit; font-size: 10px;
  }

  /* Slash prompt */
  .cs-prompt {
    position: absolute; left: 50%; bottom: 24px;
    transform: translateX(-50%);
    display: inline-flex; align-items: center; gap: 8px;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 10px;
    padding: 8px 10px 8px 12px;
    box-shadow: 0 16px 40px rgba(26,22,16,0.16);
    min-width: 320px;
    z-index: 15;
  }
  .cs-prompt-glyph {
    color: var(--noon-orange);
    display: inline-flex;
  }
  .cs-prompt input {
    flex: 1;
    appearance: none; border: 0; background: transparent;
    font: inherit; font-size: 13px;
    color: var(--noon-text);
    outline: none;
  }
  .cs-prompt input::placeholder { color: var(--noon-text-3); }
  .cs-prompt kbd {
    background: var(--noon-label-bg);
    color: var(--noon-text-2);
    font-family: var(--mono); font-size: 10px;
    padding: 2px 6px; border-radius: 4px;
  }

  /* ── RIGHT · notes ───────────────────────────────────────────── */
  .cs-notes {
    padding: 16px 16px 20px;
    overflow-y: auto; flex: 1;
    display: flex; flex-direction: column; gap: 14px;
  }
  .cs-state-tag {
    display: inline-flex; align-items: center; gap: 7px;
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.06em;
    padding-bottom: 4px;
  }
  .cs-state-dot {
    width: 8px; height: 8px; border-radius: 999px;
    background: var(--state-success);
  }
  .cs-state-dot[data-state="warning"]  { background: var(--state-warning); }
  .cs-state-dot[data-state="critical"] { background: var(--state-critical); }
  .cs-state-dot[data-state="fallback"] { background: var(--state-fallback); }
  .cs-state-dot[data-state="healthy"]  { background: var(--state-success); }
  .cs-state-h {
    font-size: 15px; font-weight: 600;
    letter-spacing: -0.005em; margin: -6px 0 4px;
  }
  .cs-note {
    background: var(--noon-canvas);
    border: 1px solid var(--noon-border);
    border-radius: 8px;
    padding: 12px 14px;
  }
  .cs-note-h {
    font-size: 12px; font-weight: 600;
    margin-bottom: 4px;
    letter-spacing: -0.005em;
  }
  .cs-note-body {
    font-size: 12.5px; line-height: 1.5;
    color: var(--noon-text-2);
    margin: 0;
    text-wrap: pretty;
  }

  /* ── BOTTOM BAR ──────────────────────────────────────────────── */
  .cs-bottom {
    background: var(--noon-panel, #FAF6EE);
    border-top: 1px solid var(--noon-border);
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    padding: 0 14px;
    gap: 16px;
  }
  .cs-bb-l { display: flex; justify-content: flex-start; }
  .cs-bb-r { display: flex; justify-content: flex-end; }
  .cs-view-btn {
    appearance: none; border: 1px solid var(--noon-border);
    background: transparent;
    color: var(--noon-text-2);
    font: inherit; font-size: 12px; font-weight: 500;
    padding: 6px 14px; border-radius: 999px;
    cursor: default;
    display: inline-flex; align-items: center; gap: 6px;
    transition: color 100ms, background 100ms;
  }
  .cs-view-btn:hover { color: var(--noon-text); }
  .cs-view-btn.cs-view-on {
    background: var(--noon-dark); color: white;
    border-color: var(--noon-dark);
  }
  .cs-view-dot {
    width: 6px; height: 6px; border-radius: 999px;
    background: var(--noon-orange);
    box-shadow: 0 0 0 2px rgba(200,75,39,0.35);
  }

  .cs-state-nav {
    display: inline-flex; align-items: center; gap: 6px;
  }
  .cs-state-arrow {
    appearance: none; border: 0; background: transparent;
    color: var(--noon-text-2);
    font: inherit; font-size: 12px; font-weight: 500;
    padding: 5px 10px; border-radius: 6px;
    cursor: default;
    display: inline-flex; align-items: center; gap: 6px;
    transition: color 100ms, background 100ms;
  }
  .cs-state-arrow:hover { color: var(--noon-text); background: rgba(26,22,16,0.04); }
  .cs-state-arrow:disabled { color: var(--noon-text-3); cursor: not-allowed; }
  .cs-state-arrow:disabled:hover { background: transparent; color: var(--noon-text-3); }

  .cs-state-pips {
    display: inline-flex; align-items: center; gap: 2px;
    padding: 2px;
    background: var(--noon-label-bg);
    border-radius: 999px;
  }
  .cs-pip {
    appearance: none; border: 0; background: transparent;
    font: inherit; font-size: 11px; font-weight: 500;
    color: var(--noon-text-2);
    padding: 5px 10px;
    border-radius: 999px;
    display: inline-flex; align-items: center; gap: 5px;
    cursor: default;
    transition: background 100ms, color 100ms;
  }
  .cs-pip:hover { color: var(--noon-text); }
  .cs-pip.on {
    background: var(--noon-white);
    color: var(--noon-text);
    box-shadow: 0 1px 2px rgba(0,0,0,0.05);
  }
  .cs-pip-dot {
    width: 6px; height: 6px; border-radius: 999px;
    background: var(--noon-text-3);
  }
  .cs-pip.on .cs-pip-dot { background: var(--noon-orange); }
  .cs-pip-lbl { white-space: nowrap; }

  /* ── Responsive — narrow viewports collapse side panels ────── */
  @media (max-width: 1080px) {
    .cs-body { grid-template-columns: 200px 1fr 240px; }
  }
  @media (max-width: 880px) {
    .cs-body { grid-template-columns: 1fr; }
    .cs-left, .cs-right { display: none; }
  }
`;

// Expose the component so other Babel scripts can use it.
Object.assign(window, { CanvasShell });