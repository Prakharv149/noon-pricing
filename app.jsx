// app.jsx — Noon design system reference page.
// Renders into <main id="root"> defined in the HTML shell.

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "showRulers": true,
  "showDots": true,
  "selectionDemo": true,
  "billingState": "healthy"
}/*EDITMODE-END*/;

// ── COLOR TOKENS ─────────────────────────────────────────────────────────
const COLORS = {
  surface: [
    { name: 'canvas',    hex: '#F0EAE0', role: 'Warm cream — main page background', light: true },
    { name: 'dot',       hex: '#D8D1C7', role: 'Dot grid color', light: true },
    { name: 'white',     hex: '#FFFFFF', role: 'Input + card backgrounds', light: true },
    { name: 'label-bg',  hex: '#E5DDD3', role: 'Pill label background', light: true },
    { name: 'border',    hex: '#C8BFB5', role: 'Input borders, dividers', light: true },
  ],
  brand: [
    { name: 'orange',     hex: '#C84B27', role: 'CTAs, selections, focus' },
    { name: 'orange-10',  hex: 'rgba(200,75,39,0.08)', role: 'Selection fill', light: true },
    { name: 'orange-20',  hex: 'rgba(200,75,39,0.15)', role: 'Hover fill', light: true },
    { name: 'ruler',      hex: '#4A90D9', role: 'Measurement annotations' },
    { name: 'dark',       hex: '#1A1610', role: 'Dark pill buttons' },
  ],
  text: [
    { name: 'text',    hex: '#1A1610', role: 'Primary — warm near-black' },
    { name: 'text-2',  hex: '#7A7065', role: 'Secondary — warm medium', light: true },
    { name: 'text-3',  hex: '#BFB5A8', role: 'Ghost / placeholder', light: true },
  ],
  states: [
    { name: 'warning',  hex: '#D97706', role: 'Amber — 70% credit warning' },
    { name: 'critical', hex: '#DC2626', role: 'Red — 90%+ critical' },
    { name: 'fallback', hex: '#EA580C', role: 'Orange — fallback model active' },
    { name: 'success',  hex: '#16A34A', role: 'Green — confirmed / healthy' },
  ],
};

// ── TYPE SCALE ───────────────────────────────────────────────────────────
const TYPE_SCALE = [
  { role: 'display', sample: 'Design at the speed of code',  size: 'clamp(2.5rem,5vw,4rem)', tracking: '−0.02em', leading: '1.04', weight: '600' },
  { role: 'h1',      sample: 'Pricing & billing',            size: '2rem',     tracking: '−0.02em', leading: '1.15', weight: '600' },
  { role: 'h2',      sample: 'Current usage',                size: '1.5rem',   tracking: '−0.01em', leading: '1.2',  weight: '500' },
  { role: 'h3',      sample: 'Monthly credit pool',          size: '1.125rem', tracking: '0',       leading: '1.3',  weight: '500' },
  { role: 'base',    sample: 'You\u2019ve used 7,341 of 10,000 credits this month.', size: '1rem', tracking: '0', leading: '1.5', weight: '400' },
  { role: 'sm',      sample: 'Renews on May 28 at 12:00 UTC',  size: '0.875rem', tracking: '0',     leading: '1.5',  weight: '400' },
  { role: 'xs',      sample: 'API · sk_live_••••3a92',          size: '0.75rem', tracking: '0.01em',leading: '1.4',  weight: '500' },
];

// ── APP ──────────────────────────────────────────────────────────────────
function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  // Sync tweaks → document attrs so CSS reads them
  React.useEffect(() => {
    document.body.setAttribute('data-dots',    t.showDots ? '1' : '0');
    document.body.setAttribute('data-rulers',  t.showRulers ? '1' : '0');
  }, [t.showDots, t.showRulers]);

  return (
    <>
      <Hero />
      <Foundations />
      <Typography />
      <SurfaceSection rulers={t.showRulers} />
      <ComponentsSection rulers={t.showRulers} selectionDemo={t.selectionDemo} />
      <BillingStates state={t.billingState} setState={(v) => setTweak('billingState', v)} />
      <Footer />

      <TweaksPanel title="Tweaks">
        <TweakSection label="Canvas chrome" />
        <TweakToggle label="Dot grid"          value={t.showDots}      onChange={(v) => setTweak('showDots', v)} />
        <TweakToggle label="Ruler annotations" value={t.showRulers}    onChange={(v) => setTweak('showRulers', v)} />
        <TweakToggle label="Selection demo"    value={t.selectionDemo} onChange={(v) => setTweak('selectionDemo', v)} />
        <TweakSection label="Billing preview" />
        <TweakRadio label="State" value={t.billingState}
                    options={['healthy', 'warning', 'critical', 'fallback']}
                    onChange={(v) => setTweak('billingState', v)} />
      </TweaksPanel>
    </>
  );
}

// ── HERO ─────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <header className="hero">
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 22 }}>
        <span className="pill" style={{ background: 'var(--noon-orange-10)', color: 'var(--noon-orange)' }}>
          <Icon name="circle" size={6} stroke={0} fill="currentColor"/> Live
        </span>
        <span className="pill">v0.1 · Pricing &amp; billing</span>
      </div>
      <h1>Foundations for the Noon canvas.</h1>
      <p className="lede">
        The tokens, type, and components that ship across our pricing and billing surfaces.
        The same dot grid you draw on, the same ruler annotations you measure with — used
        here, on the page that documents the system itself.
      </p>
      <div className="hero-meta">
        <button className="btn-primary">
          Browse components <Icon name="arrow-right" size={14}/>
        </button>
        <button className="btn-outline">
          <Icon name="copy" size={13}/> Copy tokens
        </button>
        <span className="code" style={{ marginLeft: 8 }}>:root → 20 tokens</span>
      </div>
    </header>
  );
}

// ── FOUNDATIONS · COLORS ─────────────────────────────────────────────────
function Foundations() {
  return (
    <Section id="foundations" num="01" eyebrow="Foundations"
             title="Color"
             lede="Warm, paper-like neutrals anchor every surface; a single brand orange handles attention. Semantic billing colors are the only place we depart from the warm palette — they have to read as system colors, not as Noon colors.">
      <Sub label="Surface" meta="5 tokens · click swatch to copy">
        <div className="swatch-grid">
          {COLORS.surface.map(c => <Swatch key={c.name} {...c} />)}
        </div>
      </Sub>
      <Sub label="Brand" meta="5 tokens">
        <div className="swatch-grid">
          {COLORS.brand.map(c => <Swatch key={c.name} {...c} />)}
        </div>
      </Sub>
      <Sub label="Text" meta="3 tokens · contrast tested against canvas">
        <div className="swatch-grid">
          {COLORS.text.map(c => <Swatch key={c.name} {...c} />)}
        </div>
      </Sub>
      <Sub label="Semantic · billing states" meta="4 tokens · system colors">
        <div className="swatch-grid">
          {COLORS.states.map(c => <Swatch key={c.name} {...c} />)}
        </div>
        <div style={{ marginTop: 18, color: 'var(--noon-text-2)', fontSize: 'var(--text-sm)', maxWidth: '64ch' }}>
          These are the only colors in the system that don't share the warm undertone — they're system colors that need to read as system colors. Use them only for billing-state messaging, not as accents.
        </div>
      </Sub>
    </Section>
  );
}

// ── TYPOGRAPHY ───────────────────────────────────────────────────────────
function Typography() {
  return (
    <Section id="typography" num="02" eyebrow="Foundations"
             title="Type"
             lede="Inter at three weights — 400, 500, 600. Tight tracking on display sizes (−0.02em) opens back up to zero at body. Nothing else.">
      <div className="frame" style={{ flexDirection: 'column', alignItems: 'stretch', padding: '8px 28px' }}>
        {TYPE_SCALE.map(row => (
          <div key={row.role} className="type-row">
            <span className="role">{row.role}</span>
            <span className="sample" style={{
              fontSize: row.size,
              letterSpacing: row.tracking.replace('−','-'),
              lineHeight: row.leading,
              fontWeight: row.weight,
            }}>{row.sample}</span>
            <span className="spec">
              {row.size}<br/>
              {row.weight} · {row.leading}
            </span>
          </div>
        ))}
      </div>

      <Sub label="Weights" meta="3 weights only">
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {[400, 500, 600].map(w => (
            <div key={w} className="frame tight" style={{ flexDirection: 'column', alignItems: 'flex-start', minWidth: 200, padding: '20px 22px' }}>
              <div style={{ fontSize: '2rem', fontWeight: w, letterSpacing: '-0.02em', lineHeight: 1.1 }}>Aa</div>
              <div className="code" style={{ marginTop: 10 }}>{w} · {w === 400 ? 'regular' : w === 500 ? 'medium' : 'semibold'}</div>
            </div>
          ))}
        </div>
      </Sub>
    </Section>
  );
}

// ── SURFACE · the canvas pattern ─────────────────────────────────────────
function SurfaceSection({ rulers }) {
  return (
    <Section id="surface" num="03" eyebrow="Foundations"
             title="Surface"
             lede="A 24-pixel dot grid is the page background — quiet enough at body size, useful for alignment up close. Ruler annotations only appear on marketing surfaces and component documentation, never in the application chrome.">
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 24, alignItems: 'stretch' }}>
        <Frame label="surface · dot grid" w={rulers ? '24 px' : null} h={rulers ? '24 px' : null} rulers={rulers}>
          <div style={{
            width: '100%', height: 220,
            background: 'radial-gradient(circle, var(--noon-dot) 1px, transparent 1px) 0 0 / 24px 24px',
            position: 'relative',
            borderRadius: 6,
          }}>
            <div style={{
              position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)',
              padding: '10px 14px',
              background: 'var(--noon-white)',
              border: '1px solid var(--noon-border)',
              borderRadius: 6,
              fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--noon-text-2)',
              boxShadow: '0 4px 14px rgba(26,22,16,0.06)',
            }}>
              background-size: 24px 24px
            </div>
          </div>
        </Frame>

        <div className="code-block">
{`background-color: var(--noon-canvas);
background-image: radial-gradient(
  circle,
  var(--noon-dot) 1px,
  transparent 1px
);
background-size: 24px 24px;`}
        </div>
      </div>

      <Sub label="Ruler annotation" meta="--noon-ruler · #4A90D9">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          <Frame label="annotated component" w={rulers ? '240' : null} h={rulers ? '40' : null} rulers={rulers} padding={48}>
            <button className="btn-primary">Get the Pro plan</button>
          </Frame>
          <div style={{ padding: 24, fontSize: 'var(--text-sm)', color: 'var(--noon-text-2)', alignSelf: 'center' }}>
            Use rulers sparingly. On marketing surfaces and documentation pages they communicate that <em style={{ color: 'var(--noon-text)', fontStyle: 'normal' }}>this</em> tool is the one that measures things to the pixel. Inside the app, the canvas measures things — the chrome should stay quiet.
          </div>
        </div>
      </Sub>
    </Section>
  );
}

// ── COMPONENTS ───────────────────────────────────────────────────────────
function ComponentsSection({ rulers, selectionDemo }) {
  const [email, setEmail] = React.useState('billing@nori.studio');
  return (
    <Section id="components" num="04" eyebrow="Library"
             title="Components"
             lede="Buttons, inputs, label pills, and the selection state. Each lives on a sub-canvas — same dot grid, smaller scale — so you can see how it sits on the surface it ships on.">

      <div className="comp-grid">
        <CompCard name="Primary button" desc="Default CTA — bg, pill, white text"
                  tags={['#C84B27', 'pill', 'medium']}>
          <button className="btn-primary">Upgrade to Pro</button>
        </CompCard>

        <CompCard name="Outline button" desc="Secondary action — 1px border, transparent"
                  tags={['border 1px', 'radius 8']}>
          <button className="btn-outline">Cancel</button>
        </CompCard>

        <CompCard name="Dark pill button" desc="Compact dark action — sm text"
                  tags={['#1A1610', 'sm']}>
          <button className="btn-dark"><Icon name="plus" size={12}/> New project</button>
        </CompCard>

        <CompCard name="Label pill" desc="Status / metadata tag — xs text"
                  tags={['#E5DDD3', 'xs']}>
          <div style={{ display: 'flex', gap: 8 }}>
            <span className="pill">Pro plan</span>
            <span className="pill">trial</span>
          </div>
        </CompCard>

        <CompCard name="Input field" desc="Focus ring uses orange · 8% alpha"
                  tags={['radius 6', 'focus ring']}>
          <input
            className="input"
            style={{ minWidth: 240, width: '100%' }}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com" />
        </CompCard>

        <CompCard name="Selection state" desc="Dashed border + 4 corner handles"
                  tags={['--noon-orange', 'dashed']}
                  selected={selectionDemo}>
          <div style={{
            width: 168,
            padding: '18px 20px',
            background: 'var(--noon-white)',
            border: '1px solid var(--noon-border)',
            borderRadius: 6,
            fontSize: 'var(--text-sm)',
            color: 'var(--noon-text)',
          }}>
            <div style={{ fontWeight: 500, marginBottom: 2 }}>Pro plan</div>
            <div style={{ color: 'var(--noon-text-2)', fontSize: 'var(--text-xs)' }}>$24 / mo</div>
          </div>
        </CompCard>
      </div>

      <Sub label="Anatomy · primary button" meta="full specification">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          <Frame label="button · primary" w={rulers ? '186' : null} h={rulers ? '40' : null} rulers={rulers} padding={56}>
            <button className="btn-primary">Subscribe <Icon name="arrow-right" size={14}/></button>
          </Frame>
          <div className="code-block">
{`.btn-primary {
  background:    var(--noon-orange);
  color:         var(--noon-white);
  padding:       10px 24px;
  border-radius: 999px;     `}<span className="com">{`/* pill */`}</span>{`
  font-weight:   500;
  font-size:     var(--text-base);
}`}
          </div>
        </div>
      </Sub>
    </Section>
  );
}

// ── BILLING STATES (semantic colors in practice) ─────────────────────────
function BillingStates({ state, setState }) {
  const states = [
    { id: 'healthy',  label: 'Healthy',  tone: 'success',  pct: 24,
      title: 'You\u2019re on track this month',
      body: '2,400 of 10,000 credits used · renews in 19 days' },
    { id: 'warning',  label: '70% warning', tone: 'warning', pct: 72,
      title: 'You\u2019ve used 72% of your credits',
      body: '7,200 of 10,000 credits used · 9 days until renewal' },
    { id: 'critical', label: '90% critical', tone: 'critical', pct: 94,
      title: 'You\u2019re about to run out of credits',
      body: '9,420 of 10,000 credits used · auto-upgrade at 100%?' },
    { id: 'fallback', label: 'Fallback active', tone: 'fallback', pct: 100,
      title: 'You\u2019re on the fallback model',
      body: 'Claude Haiku 4.5 routing in place since 14:22 today · ~40% slower' },
  ];
  const active = states.find(s => s.id === state) ?? states[0];

  return (
    <Section id="patterns" num="05" eyebrow="Patterns"
             title="Billing states in practice"
             lede="Each semantic color is reserved for a specific billing situation. Below is the credit-usage card across all four states — switch between them in the Tweaks panel to compare.">

      <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
        {states.map(s => (
          <button key={s.id}
                  onClick={() => setState(s.id)}
                  className={state === s.id ? 'btn-dark' : 'pill'}
                  style={{ cursor: 'default', border: 0 }}>
            <span className="state-dot" style={{ background: `var(--state-${s.tone})` }}/>
            {s.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 24 }}>
        {/* Live demo card */}
        <div style={{
          background: 'var(--noon-white)',
          border: '1px solid var(--noon-border)',
          borderRadius: 14,
          padding: 28,
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22 }}>
            <div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--noon-text-2)', marginBottom: 4 }}>Credit usage · May</div>
              <div style={{ fontSize: 'var(--text-h2)', fontWeight: 600, letterSpacing: '-0.01em', fontFeatureSettings: '"tnum"' }}>
                {Math.round(active.pct * 100)} <span style={{ color: 'var(--noon-text-3)', fontWeight: 400 }}>/ 10,000</span>
              </div>
            </div>
            <span className="pill" style={{
              background: `color-mix(in srgb, var(--state-${active.tone}) 12%, white)`,
              color: `var(--state-${active.tone})`,
            }}>
              <span className="state-dot" style={{ background: `var(--state-${active.tone})` }}/>
              {active.label}
            </span>
          </div>

          {/* Progress bar */}
          <div style={{
            height: 8,
            background: 'var(--noon-label-bg)',
            borderRadius: 999,
            overflow: 'hidden',
            position: 'relative',
            marginBottom: 18,
          }}>
            <div style={{
              width: `${active.pct}%`,
              height: '100%',
              background: `var(--state-${active.tone})`,
              borderRadius: 999,
              transition: 'width 480ms cubic-bezier(.3,.7,.4,1), background 240ms',
            }}/>
          </div>

          <Alert tone={active.tone} title={active.title} body={active.body}
                 action={active.tone === 'critical' ? 'Upgrade' : active.tone === 'warning' ? 'Add credits' : null} />
        </div>

        {/* All four side by side for reference */}
        <div className="col" style={{ gap: 10 }}>
          {states.map(s => (
            <Alert key={s.id} tone={s.tone} title={s.label} body={`--state-${s.tone}`}/>
          ))}
        </div>
      </div>
    </Section>
  );
}

// ── FOOTER ───────────────────────────────────────────────────────────────
function Footer() {
  return (
    <div className="footer">
      <span>Noon Design System · v0.1 · May 2026</span>
      <span style={{ display: 'flex', gap: 16 }}>
        <span>20 color tokens</span>
        <span>7 type roles</span>
        <span>6 components</span>
      </span>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
