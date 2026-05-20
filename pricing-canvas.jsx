// pricing-canvas.jsx — The "Open in Noon" canvas overlay.
//
// When canvasOpen=true:
//   • Top toolbar appears with file path + view tabs
//   • Left panel slides in showing the JSX source of pricing-page.jsx
//   • Right panel slides in showing CSS properties for the selected element
//   • Hover/click on any [data-noon-id] element on the page selects it,
//     scrolls its source lines into view, and updates the CSS inspector
//
// When canvasOpen=false:
//   • Clean marketing page. No chrome. The "Open in Noon" button sits in
//     the nav, quiet and discoverable, as the only sign the chrome exists.
// ─────────────────────────────────────────────────────────────────────────

// Map each selectable element → which source-code line range belongs to it,
// and what CSS properties to show in the inspector. Pre-baked so the demo is
// instant and consistent across plays.
const ELEMENT_MAP = {
  'nav': {
    label: 'nav.nav',
    lines: [3, 19],
    css: {
      layout: { display: 'flex', 'justify-content': 'space-between', 'align-items': 'center', padding: '20px 32px' },
      typography: { 'font-size': '14px', 'font-weight': '500' },
      background: { 'background-color': 'rgba(245, 240, 232, 0.82)' },
      effects: { 'backdrop-filter': 'blur(14px) saturate(160%)', 'border-bottom': '1px solid var(--noon-border)' },
    },
    dims: { w: 1440, h: 68 },
  },
  'hero-eyebrow': {
    label: 'span.eyebrow',
    lines: [25, 27],
    css: {
      layout: { display: 'inline-flex', 'align-items': 'center', gap: '8px', padding: '0 0 18px 0' },
      typography: { 'font-family': 'JetBrains Mono', 'font-size': '11px', 'font-weight': '500',
                    'letter-spacing': '0.08em', 'text-transform': 'uppercase' },
      color: { color: 'var(--noon-text-2)' },
    },
    dims: { w: 140, h: 18 },
  },
  'hero-h1': {
    label: 'h1.hero-h1',
    lines: [29, 33],
    css: {
      layout: { 'max-width': '720px', margin: '0 0 22px 0' },
      typography: { 'font-size': 'clamp(3rem, 6vw, 5rem)', 'font-weight': '600',
                    'line-height': '1.02', 'letter-spacing': '-0.035em' },
      color: { color: 'var(--noon-text)' },
    },
    dims: { w: 740, h: 200 },
  },
  'hero-lede': {
    label: 'p.hero-lede',
    lines: [34, 38],
    css: {
      layout: { 'max-width': '54ch', margin: '0 0 38px 0' },
      typography: { 'font-size': '1.25rem', 'font-weight': '400', 'line-height': '1.45' },
      color: { color: 'var(--noon-text-2)' },
    },
    dims: { w: 660, h: 56 },
  },
  'cycle': {
    label: 'div.cycle',
    lines: [42, 60],
    css: {
      layout: { display: 'inline-flex', 'align-items': 'center', gap: '14px' },
      'segment.bg': { background: 'var(--noon-label-bg)', 'border-radius': '999px', padding: '4px' },
      'segment.thumb': { background: 'var(--noon-white)', 'border-radius': '999px',
                         'box-shadow': '0 1px 3px rgba(0,0,0,0.06)' },
    },
    dims: { w: 280, h: 40 },
  },
  'plans': {
    label: 'section.plans',
    lines: [62, 76],
    css: {
      layout: { display: 'grid', 'grid-template-columns': 'repeat(4, 1fr)', gap: '16px', padding: '64px 32px' },
    },
    dims: { w: 1376, h: 720 },
  },
  'price-free':       priceCardCss('free',       'Free',       78,  142),
  'price-pro':        priceCardCss('pro',        'Pro',        144, 208),
  'price-teams':      priceCardCss('teams',      'Teams',      210, 280, true),
  'price-enterprise': priceCardCss('enterprise', 'Enterprise', 282, 340),
  'how': {
    label: 'section.how',
    lines: [344, 380],
    css: {
      layout: { padding: '96px 32px', display: 'grid', gap: '32px' },
      background: { 'background-color': 'rgba(245, 240, 232, 0.5)', 'border-radius': '24px' },
    },
    dims: { w: 1376, h: 520 },
  },
  'faq': {
    label: 'section.faq',
    lines: [382, 412],
    css: {
      layout: { padding: '96px 32px', 'max-width': '880px', margin: '0 auto' },
    },
    dims: { w: 880, h: 600 },
  },
};

function priceCardCss(id, name, lineStart, lineEnd, emphasis = false) {
  return {
    label: `article.plan.${id}` + (emphasis ? '.plan-emph' : ''),
    lines: [lineStart, lineEnd],
    css: {
      layout: { padding: '28px 26px', display: 'flex', 'flex-direction': 'column', gap: '18px' },
      background: { 'background-color': 'var(--noon-white)' },
      border: { border: '1px solid var(--noon-border)', 'border-radius': '14px',
                ...(emphasis ? { 'box-shadow': '0 0 0 1px var(--noon-orange) inset' } : {}) },
    },
    dims: { w: 332, h: 480 },
  };
}

// Synthetic source-code listing — what the left panel shows. We render this
// as flat lines because (a) the user only inspects, doesn't edit and (b) it
// lets us highlight by line number instantly. Real Noon would render the
// actual AST; this is the demo.
const SOURCE_LINES = `function PricingPage({ cycle, setCycle }) {
  return (
    <div className="page">
      <nav className="nav">
        <div className="nav-l">
          <span className="logo-mark" />
          <b>Noon</b>
          <a>Product</a>
          <a className="active">Pricing</a>
          <a>Customers</a>
          <a>Docs</a>
          <a>Changelog</a>
        </div>
        <div className="nav-r">
          <a className="btn-ghost">Sign in</a>
          <button className="btn-dark">
            Get started
          </button>
        </div>
      </nav>

      <header className="hero">
        <div className="hero-inner">
          <span className="eyebrow">
            <span className="tick" /> Pricing · v1
          </span>
          <h1 className="hero-h1">
            Pricing for design
            that ships.
          </h1>
          <p className="hero-lede">
            The subscription is the access contract.
            AI requests are a monthly budget.
            We bill them as the separate things they are.
          </p>
          <CycleToggle
            cycle={cycle}
            setCycle={setCycle}
          />
        </div>
      </header>

      <section className="plans">
        <div className="plans-inner">
          {PLANS.map(plan => (
            <PlanCard
              key={plan.id}
              plan={plan}
              cycle={cycle}
            />
          ))}
        </div>
        <p className="annual-note">
          Annual also raises your monthly
          premium-request allocation by 20%.
        </p>
      </section>

      {/* —— Plan card body (Free) —— */}
      <article className="plan plan-free">
        <header className="plan-head">
          <h3>Free</h3>
          <p>See what dual-canvas feels like.</p>
        </header>
        <div className="plan-price">
          <span className="price-num">$0</span>
          <span className="price-suf">forever</span>
        </div>
        <button className="btn-outline plan-cta">
          Start free
        </button>
        <section className="alloc">
          <header>
            <span>Premium requests</span>
          </header>
          <div className="alloc-num">
            50<span> / month</span>
          </div>
          <p className="alloc-fast">
            Fast model · unlimited
          </p>
        </section>
        <section className="plan-features">
          <header>Includes</header>
          <ul>
            <li>1 personal workspace</li>
            <li>Unlimited projects</li>
            <li>Fast model — unlimited</li>
            <li>Exports carry a Noon watermark</li>
            <li>Community support</li>
          </ul>
        </section>
      </article>

      {/* —— Plan card body (Pro) —— */}
      <article className="plan plan-pro">
        <header className="plan-head">
          <h3>Pro</h3>
          <p>For the designer who ships.</p>
        </header>
        <div className="plan-price">
          <span className="price-num">$24</span>
          <span className="price-suf">/ month</span>
        </div>
        <button className="btn-primary plan-cta">
          Get Pro
        </button>
        <section className="alloc">
          <header>
            <span>Premium requests</span>
          </header>
          <div className="alloc-num">
            1,500<span> / month</span>
          </div>
        </section>
        <section className="plan-features">
          <header>Includes</header>
          <ul>
            <li>1 personal workspace</li>
            <li>All AI models</li>
            <li>Watermark-free exports</li>
            <li>Code export</li>
            <li>Version history</li>
            <li>Email support</li>
          </ul>
        </section>
      </article>

      {/* —— Plan card body (Teams) —— */}
      <article className="plan plan-teams plan-emph">
        <header className="plan-head">
          <h3>Teams</h3>
          <p>For teams designing the same product.</p>
        </header>
        <div className="plan-price">
          <span className="price-num">$20</span>
          <span className="price-suf">/ seat / month</span>
        </div>
        <button className="btn-primary plan-cta">
          Start a team
        </button>
        <section className="alloc">
          <header>
            <span>Premium requests</span>
          </header>
          <div className="alloc-num">
            1,500<span> / month</span>
          </div>
          <p className="alloc-extra">
            + 3,000 org reserve pool
          </p>
        </section>
        <section className="plan-features">
          <header>Includes</header>
          <ul>
            <li>3-seat minimum</li>
            <li>Shared workspaces</li>
            <li>Org-level reserve pool</li>
            <li>Centralized billing</li>
            <li>Google Workspace SSO</li>
            <li>Priority support</li>
          </ul>
        </section>
      </article>

      {/* —— Plan card body (Enterprise) —— */}
      <article className="plan plan-enterprise">
        <header className="plan-head">
          <h3>Enterprise</h3>
          <p>For procurement-led adoption.</p>
        </header>
        <div className="plan-price">
          <span className="price-custom">Custom</span>
        </div>
        <button className="btn-outline plan-cta">
          Talk to sales
        </button>
        <section className="alloc">
          <header>
            <span>Premium requests</span>
          </header>
          <div className="alloc-num">
            Custom
          </div>
        </section>
      </article>

      <section className="how">
        <div className="how-inner">
          <span className="eyebrow">
            How AI requests work
          </span>
          <h2>Three models. One budget.
              Resets monthly.</h2>
          {/* ... three-column explainer ... */}
        </div>
      </section>

      <section className="faq">
        <div className="faq-inner">
          <h2>Questions you'll
              actually have.</h2>
          {FAQS.map((it, i) => (
            <details key={i}>
              <summary>{it.q}</summary>
              <p>{it.a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="footer">
        <span>© 2026 · v0.1</span>
      </footer>
    </div>
  );
}`.split('\n');

// ── App ──────────────────────────────────────────────────────────────────
function App() {
  const [cycle,      setCycle]      = React.useState('monthly');
  const [canvasOpen, setCanvasOpen] = React.useState(false);
  const [selected,   setSelected]   = React.useState(null);

  React.useEffect(() => {
    document.body.setAttribute('data-canvas', canvasOpen ? '1' : '0');
    if (!canvasOpen) setSelected(null);
  }, [canvasOpen]);

  // Auto-pick hero-h1 when canvas opens so panels aren't empty.
  React.useEffect(() => {
    if (canvasOpen && !selected) {
      setTimeout(() => setSelected('hero-h1'), 240);
    }
  }, [canvasOpen, selected]);

  // Clicking outside any noon-id deselects.
  const onPageClick = () => { if (canvasOpen) setSelected(null); };
  const handleSelect = (id) => {
    if (canvasOpen) setSelected(id);
  };

  return (
    <>
      <style>{CANVAS_CSS}</style>

      <div className={'shell' + (canvasOpen ? ' canvas-on' : '')}>
        {canvasOpen && <CanvasTopBar onClose={() => setCanvasOpen(false)} selected={selected} />}

        <div className="stage" onClick={onPageClick}>
          {canvasOpen && <LeftPanel selected={selected} setSelected={setSelected} />}
          <div className={'page-host' + (canvasOpen ? ' framed' : '')}>
            <PricingPage cycle={cycle} setCycle={setCycle}
                        onSelect={handleSelect} selected={selected}
                        onOpenCanvas={() => setCanvasOpen(true)}
                        canvasOpen={canvasOpen} />
          </div>
          {canvasOpen && <RightPanel selected={selected} />}
        </div>

        {canvasOpen && <CanvasStatusBar selected={selected} />}
      </div>
    </>
  );
}

// ── CanvasTopBar ─────────────────────────────────────────────────────────
function CanvasTopBar({ onClose, selected }) {
  return (
    <div className="canvas-top">
      <div className="ct-l">
        <span className="ct-traffic">
          <i></i><i></i><i></i>
        </span>
        <span className="ct-brand">
          <span className="logo-mark"></span>
          <b>Noon</b>
        </span>
        <span className="ct-bread">
          <span className="ct-bread-sep">/</span>
          <span>noon.design</span>
          <span className="ct-bread-sep">/</span>
          <span className="ct-bread-current">pricing.html</span>
        </span>
      </div>
      <div className="ct-m">
        <div className="ct-tabs">
          <button data-on="1">Canvas</button>
          <button>Code</button>
          <button>Preview</button>
        </div>
      </div>
      <div className="ct-r">
        <span className="code-chip">100%</span>
        <button className="btn-outline" style={{ padding: '6px 14px', fontSize: 13 }}
                onClick={onClose}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor"
                  strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Exit canvas
        </button>
      </div>
    </div>
  );
}

// ── LeftPanel · code + layers ────────────────────────────────────────────
function LeftPanel({ selected, setSelected }) {
  const codeRef = React.useRef(null);
  const sel = selected ? ELEMENT_MAP[selected] : null;

  // Scroll selected lines into view when selection changes.
  React.useEffect(() => {
    if (!sel || !codeRef.current) return;
    const row = codeRef.current.querySelector(`[data-line="${sel.lines[0]}"]`);
    if (row) row.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [selected, sel]);

  return (
    <aside className="lp">
      <div className="lp-tabs">
        <button data-on="1">Code</button>
        <button>Layers</button>
        <button>Assets</button>
      </div>
      <div className="lp-file">
        <svg width="11" height="11" viewBox="0 0 14 14" fill="none">
          <path d="M3 2h6l3 3v7H3z" stroke="currentColor" strokeWidth="1.2" fill="rgba(200,75,39,0.08)"/>
          <path d="M9 2v3h3" stroke="currentColor" strokeWidth="1.2"/>
        </svg>
        pricing-page.jsx
        <span className="lp-dirty">●</span>
      </div>
      <div className="lp-code" ref={codeRef}>
        {SOURCE_LINES.map((ln, i) => {
          const num = i + 1;
          const inSel = sel && num >= sel.lines[0] && num <= sel.lines[1];
          return (
            <div key={i}
                 className={'lp-line' + (inSel ? ' in-sel' : '')}
                 data-line={num}>
              <span className="lp-num">{num}</span>
              <span className="lp-text">{ln || '\u00a0'}</span>
            </div>
          );
        })}
      </div>
    </aside>
  );
}

// ── RightPanel · CSS inspector ───────────────────────────────────────────
function RightPanel({ selected }) {
  const sel = selected ? ELEMENT_MAP[selected] : null;
  return (
    <aside className="rp">
      <div className="rp-head">
        <div className="rp-tabs">
          <button data-on="1">Properties</button>
          <button>Tokens</button>
          <button>States</button>
        </div>
      </div>

      {sel ? (
        <>
          <div className="rp-sel">
            <div className="rp-sel-label">
              <span className="rp-sel-tag">{sel.label}</span>
            </div>
            <div className="rp-sel-dims">
              <span>{sel.dims.w}</span><span className="rp-times">×</span><span>{sel.dims.h}</span>
            </div>
          </div>

          <div className="rp-scroll">
            {Object.entries(sel.css).map(([section, props]) => (
              <div key={section} className="rp-section">
                <div className="rp-section-h">{section}</div>
                <div className="rp-rows">
                  {Object.entries(props).map(([k, v]) => (
                    <div key={k} className="rp-row">
                      <span className="rp-k">{k}</span>
                      <span className="rp-v">{renderValue(v)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="rp-empty">
          Click any element on the canvas to inspect its CSS.
        </div>
      )}
    </aside>
  );
}

function renderValue(v) {
  // Show color values with a swatch dot.
  const hexMatch = /(#[0-9a-fA-F]{3,8}|var\(--noon-orange[^)]*\)|var\(--noon-text[^)]*\)|var\(--noon-canvas[^)]*\)|var\(--noon-border[^)]*\)|var\(--noon-label-bg[^)]*\)|var\(--noon-white[^)]*\)|rgba?\([^)]+\))/;
  const m = String(v).match(hexMatch);
  if (m && (String(v).startsWith('#') || String(v).startsWith('rgb') || String(v).startsWith('var(--noon-'))) {
    return (
      <>
        <span className="rp-swatch" style={{ background: m[1] }}></span>
        <code>{v}</code>
      </>
    );
  }
  return <code>{v}</code>;
}

// ── CanvasStatusBar ──────────────────────────────────────────────────────
function CanvasStatusBar({ selected }) {
  const sel = selected ? ELEMENT_MAP[selected] : null;
  return (
    <div className="canvas-bottom">
      <span className="cb-l">
        {sel ? (
          <>
            <span className="cb-dot"></span>
            1 element selected · <b>{sel.label}</b>
            <span className="cb-sep">·</span>
            {sel.dims.w} × {sel.dims.h}
          </>
        ) : (
          <>
            <span className="cb-dot cb-dot-idle"></span>
            Ready · click any element to inspect
          </>
        )}
      </span>
      <span className="cb-r">
        <span className="code-chip">⌘K</span>
        <span>Run · Save · Share</span>
      </span>
    </div>
  );
}

// ── CSS for the canvas overlay ───────────────────────────────────────────
const CANVAS_CSS = `
  .shell { position: relative; min-height: 100vh; }

  /* Open-in-Noon button — lives in the page nav next to Get started */
  .open-in-noon {
    appearance: none; border: 1px solid var(--noon-border);
    background: var(--noon-white);
    color: var(--noon-text);
    font: inherit; font-size: 13px; font-weight: 500;
    padding: 7px 14px 7px 10px;
    border-radius: 999px;
    cursor: default;
    display: inline-flex; align-items: center; gap: 8px;
    transition: transform 120ms cubic-bezier(.3,.7,.4,1), box-shadow 120ms, border-color 120ms;
  }
  .open-in-noon:hover {
    transform: translateY(-1px);
    border-color: var(--noon-orange);
    color: var(--noon-orange);
    box-shadow: 0 6px 18px rgba(200,75,39,0.14);
  }
  .oin-glyph {
    width: 14px; height: 14px;
    background: var(--noon-orange);
    border-radius: 4px;
    position: relative;
  }
  .oin-glyph::after {
    content: ''; position: absolute; inset: 3px;
    background: var(--noon-white); border-radius: 1.5px;
  }
  .open-in-noon:hover .oin-glyph::after { background: var(--noon-canvas); }

  /* ── Canvas chrome surfaces ─────────────────────────────────────── */
  .canvas-top, .canvas-bottom { position: fixed; left: 0; right: 0; z-index: 80;
    background: var(--noon-panel);
    border: 1px solid var(--noon-border);
    font-size: 12px;
    backdrop-filter: blur(20px) saturate(160%);
  }
  .canvas-top {
    top: 0; height: 44px;
    border-top: 0; border-left: 0; border-right: 0;
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 14px; gap: 16px;
  }
  .ct-l, .ct-m, .ct-r { display: flex; align-items: center; gap: 12px; }
  .ct-l { min-width: 0; flex: 1; }
  .ct-r { justify-content: flex-end; min-width: 200px; }
  .ct-traffic { display: flex; gap: 6px; padding-right: 6px; }
  .ct-traffic i { width: 11px; height: 11px; border-radius: 999px; background: var(--noon-text-3); display: block; }
  .ct-traffic i:nth-child(1) { background: #E96A5C; }
  .ct-traffic i:nth-child(2) { background: #E4B14F; }
  .ct-traffic i:nth-child(3) { background: #6FBE6A; }
  .ct-brand { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; }
  .ct-brand .logo-mark {
    width: 14px; height: 14px; background: var(--noon-orange); border-radius: 4px;
    position: relative;
  }
  .ct-brand .logo-mark::after { content: ''; position: absolute; inset: 3px; background: var(--noon-canvas); border-radius: 1.5px; }
  .ct-bread { display: inline-flex; align-items: center; gap: 8px; color: var(--noon-text-2); font-family: var(--mono); font-size: 11.5px; }
  .ct-bread-sep { color: var(--noon-text-3); }
  .ct-bread-current { color: var(--noon-text); }
  .ct-tabs { display: flex; gap: 1px; background: var(--noon-label-bg); border-radius: 7px; padding: 2px; }
  .ct-tabs button { appearance: none; border: 0; background: transparent; font: inherit; font-size: 12px; font-weight: 500;
    color: var(--noon-text-2); padding: 4px 12px; border-radius: 5px; cursor: default; }
  .ct-tabs button[data-on="1"] { background: var(--noon-white); color: var(--noon-text); box-shadow: 0 1px 2px rgba(0,0,0,0.04); }

  .canvas-bottom {
    bottom: 0; height: 32px;
    border-bottom: 0; border-left: 0; border-right: 0;
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 16px;
    font-family: var(--mono); font-size: 11px; color: var(--noon-text-2);
  }
  .cb-l, .cb-r { display: inline-flex; align-items: center; gap: 8px; }
  .cb-dot { width: 7px; height: 7px; border-radius: 999px; background: var(--noon-orange); }
  .cb-dot-idle { background: var(--state-success); }
  .cb-sep { color: var(--noon-text-3); }
  .cb-l b { color: var(--noon-text); font-weight: 500; }

  /* ── Stage = main work area between top + bottom bars when canvas on ── */
  .canvas-on .stage {
    padding-top: 44px;
    padding-bottom: 32px;
    display: grid;
    grid-template-columns: 280px 1fr 308px;
    min-height: 100vh;
    background:
      radial-gradient(circle, var(--noon-dot) 1px, transparent 1px) 0 0 / 24px 24px,
      var(--noon-canvas);
  }
  .canvas-on .page-host.framed {
    margin: 28px 24px 28px 24px;
    background: var(--noon-canvas);
    border: 1px solid var(--noon-border);
    border-radius: 14px;
    box-shadow: 0 24px 60px rgba(26,22,16,0.10);
    overflow: hidden;
    position: relative;
  }

  /* Element selection highlight (visible only in canvas mode) */
  .canvas-on [data-noon-id] { cursor: default; outline-offset: 4px; transition: outline-color 100ms; }
  .canvas-on [data-noon-id]:hover { outline: 1px dashed rgba(200,75,39,0.45); }
  .canvas-on [data-noon-id][data-sel="1"] {
    outline: 1.5px dashed var(--noon-orange);
    background-image: linear-gradient(rgba(200,75,39,0.04), rgba(200,75,39,0.04));
    background-blend-mode: multiply;
    position: relative;
  }
  .canvas-on [data-noon-id][data-sel="1"]::before {
    content: ''; position: absolute; top: -4px; left: -4px;
    width: 7px; height: 7px; background: var(--noon-orange);
    border: 1px solid #fff; box-shadow: 0 0 0 0.5px rgba(0,0,0,0.1);
    z-index: 50; pointer-events: none;
  }
  .canvas-on [data-noon-id][data-sel="1"]::after {
    content: ''; position: absolute; bottom: -4px; right: -4px;
    width: 7px; height: 7px; background: var(--noon-orange);
    border: 1px solid #fff; box-shadow: 0 0 0 0.5px rgba(0,0,0,0.1);
    z-index: 50; pointer-events: none;
  }

  /* ── Left panel ─────────────────────────────────────────────────── */
  .lp { background: var(--noon-panel); border-right: 1px solid var(--noon-border);
    display: flex; flex-direction: column; overflow: hidden; min-width: 0; }
  .lp-tabs { display: flex; gap: 1px; padding: 8px; border-bottom: 1px solid var(--noon-border); }
  .lp-tabs button {
    appearance: none; border: 0; background: transparent;
    font: inherit; font-size: 11.5px; font-weight: 500;
    color: var(--noon-text-2); padding: 5px 10px; border-radius: 5px; cursor: default;
  }
  .lp-tabs button[data-on="1"] { background: var(--noon-label-bg); color: var(--noon-text); }
  .lp-file {
    font-family: var(--mono); font-size: 11px;
    padding: 8px 14px; color: var(--noon-text-2);
    display: flex; align-items: center; gap: 8px;
    border-bottom: 1px solid var(--noon-border);
  }
  .lp-dirty { color: var(--noon-orange); font-size: 10px; margin-left: 4px; }
  .lp-code { flex: 1; overflow: auto; padding: 8px 0;
    font-family: var(--mono); font-size: 11px; line-height: 1.6;
    scrollbar-width: thin; }
  .lp-line {
    display: grid; grid-template-columns: 38px 1fr; align-items: baseline;
    transition: background 80ms;
  }
  .lp-line.in-sel { background: rgba(200,75,39,0.10); }
  .lp-num {
    text-align: right; padding-right: 12px;
    color: var(--noon-text-3); user-select: none;
    font-variant-numeric: tabular-nums;
  }
  .lp-line.in-sel .lp-num { color: var(--noon-orange); }
  .lp-text { white-space: pre; color: var(--noon-text); }

  /* ── Right panel ────────────────────────────────────────────────── */
  .rp { background: var(--noon-panel); border-left: 1px solid var(--noon-border);
    display: flex; flex-direction: column; overflow: hidden; }
  .rp-head { border-bottom: 1px solid var(--noon-border); padding: 8px; }
  .rp-tabs { display: flex; gap: 1px; }
  .rp-tabs button {
    appearance: none; border: 0; background: transparent;
    font: inherit; font-size: 11.5px; font-weight: 500;
    color: var(--noon-text-2); padding: 5px 10px; border-radius: 5px; cursor: default;
  }
  .rp-tabs button[data-on="1"] { background: var(--noon-label-bg); color: var(--noon-text); }
  .rp-sel { padding: 14px 16px 10px;
    display: flex; flex-direction: column; gap: 8px;
    border-bottom: 1px solid var(--noon-border); }
  .rp-sel-tag {
    font-family: var(--mono); font-size: 11px;
    background: var(--noon-orange); color: white;
    padding: 3px 8px; border-radius: 5px;
    display: inline-block;
  }
  .rp-sel-dims {
    font-family: var(--mono); font-size: 11px;
    color: var(--noon-text-2);
    display: flex; align-items: center; gap: 6px;
    font-variant-numeric: tabular-nums;
  }
  .rp-times { color: var(--noon-text-3); }
  .rp-scroll { flex: 1; overflow-y: auto; }
  .rp-section { padding: 12px 16px; border-bottom: 1px dashed var(--noon-border); }
  .rp-section:last-child { border-bottom: 0; }
  .rp-section-h { font-family: var(--mono); font-size: 10px;
    color: var(--noon-text-2); text-transform: uppercase; letter-spacing: 0.08em;
    margin-bottom: 8px; }
  .rp-rows { display: flex; flex-direction: column; gap: 4px; }
  .rp-row { display: grid; grid-template-columns: 92px 1fr; gap: 8px;
    font-family: var(--mono); font-size: 11px;
    align-items: baseline; }
  .rp-k { color: var(--noon-text-2); }
  .rp-v { color: var(--noon-text); display: flex; align-items: center; gap: 6px; word-break: break-word; }
  .rp-v code { font-family: inherit; }
  .rp-swatch { width: 11px; height: 11px; border-radius: 3px; border: 1px solid rgba(0,0,0,0.12); flex-shrink: 0; }
  .rp-empty { padding: 32px 18px; color: var(--noon-text-2); font-size: 13px; line-height: 1.5; }
`;

// Mount.
ReactDOM.createRoot(document.getElementById('root')).render(<App />);
