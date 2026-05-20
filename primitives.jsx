// primitives.jsx — small reusable bits for the design-system page.

// ── Inline icons (Lucide-style strokes, kept minimal so we don't ship a lib) ──
function Icon({ name, size = 16, stroke = 1.5, ...rest }) {
  const paths = {
    'copy':       <><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></>,
    'check':      <path d="M4 12l4 4 12-12"/>,
    'arrow-right':<><path d="M5 12h14"/><path d="M13 5l7 7-7 7"/></>,
    'plus':       <><path d="M12 5v14"/><path d="M5 12h14"/></>,
    'search':     <><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></>,
    'sparkles':   <><path d="M12 3l1.7 4.3L18 9l-4.3 1.7L12 15l-1.7-4.3L6 9l4.3-1.7z"/><path d="M18 16l.7 1.6L20.5 18l-1.8.7L18 21l-.7-2.3L15.5 18l1.8-.4z"/></>,
    'zap':        <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>,
    'shield':     <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>,
    'wallet':     <><rect x="3" y="6" width="18" height="14" rx="2"/><path d="M16 13h2"/><path d="M3 10h18"/></>,
    'chevron-r':  <path d="M9 6l6 6-6 6"/>,
    'cmd':        <path d="M9 5a3 3 0 1 0 0 6h6a3 3 0 1 0 0-6 3 3 0 0 0-3 3v8a3 3 0 1 1-3 3 3 3 0 0 1 3-3h6a3 3 0 1 1-3 3"/>,
    'cursor':     <><path d="M5 3l5.5 16 3-7 7-3z"/></>,
    'layers':     <><path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/></>,
    'circle':     <circle cx="12" cy="12" r="9"/>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth={stroke}
         strokeLinecap="round" strokeLinejoin="round" {...rest}>
      {paths[name] ?? <circle cx="12" cy="12" r="9"/>}
    </svg>
  );
}

// ── Section header with eyebrow + title + lede ───────────────────────────
function Section({ id, num, eyebrow, title, lede, children }) {
  return (
    <section id={id} className="section">
      <div className="section-eyebrow">
        <span className="tick"/>
        <span style={{ color: 'var(--noon-text-3)' }}>{num}</span>
        <span>{eyebrow}</span>
      </div>
      <h2 className="section-title">{title}</h2>
      {lede && <p className="section-lede">{lede}</p>}
      {children}
    </section>
  );
}

function Sub({ label, meta, children }) {
  return (
    <div className="sub">
      <div className="sub-h">
        <h3>{label}</h3>
        {meta && <span className="meta">{meta}</span>}
      </div>
      {children}
    </div>
  );
}

// ── Frame — a sub-canvas with optional ruler annotations ─────────────────
// Wraps a component sample. Shows dimension labels along top + right edges
// when rulers are on. Pure presentational — annotation numbers are passed in
// (we don't measure the real DOM; the spec calls it out).
function Frame({ label, w, h, rulers, children, padding = 32 }) {
  return (
    <div className="frame" style={{ padding }}>
      {label && <span className="frame-label">{label}</span>}
      {rulers && w && (
        <div className="ruler ruler-h top">
          <span className="cap-l"/>
          <span className="line"/>
          <span className="cap-r"/>
          <span className="label">{w}</span>
        </div>
      )}
      {rulers && h && (
        <div className="ruler ruler-v right">
          <span className="cap-t"/>
          <span className="line"/>
          <span className="cap-b"/>
          <span className="label">{h}</span>
        </div>
      )}
      {children}
    </div>
  );
}

// ── Color swatch (click-to-copy) ─────────────────────────────────────────
function Swatch({ name, hex, role, light }) {
  const [copied, setCopied] = React.useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(hex);
    setCopied(true);
    setTimeout(() => setCopied(false), 1100);
  };
  // Determine if we should show a contrasting border (for light values)
  return (
    <button type="button" className="swatch" onClick={copy}>
      <div className="swatch-fill" style={{ background: hex }}>
        <div className="corner-cue" style={{
          borderColor: light ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.45)'
        }}/>
      </div>
      <div className="swatch-body">
        <div className="swatch-name">
          <span>{name}</span>
          <span className="copy-state" data-on={copied ? '1' : '0'}>copied</span>
        </div>
        <div className="swatch-hex">{hex}</div>
        {role && <div className="swatch-role">{role}</div>}
      </div>
    </button>
  );
}

// ── Component spec card — sample on a mini dot-grid stage + meta beneath ──
function CompCard({ name, desc, tags, selected, children }) {
  return (
    <div className="comp-card">
      <div className="comp-stage">
        {selected ? (
          <div className="selection" style={{ padding: '4px' }}>
            <span className="h-tl"/><span className="h-tr"/>
            <span className="h-bl"/><span className="h-br"/>
            {children}
          </div>
        ) : children}
      </div>
      <div className="comp-meta">
        <div>
          <div className="name">{name}</div>
          <div className="desc">{desc}</div>
        </div>
        <div className="tags">
          {(tags || []).map((t, i) => <span key={i} className="code">{t}</span>)}
        </div>
      </div>
    </div>
  );
}

// ── Mini alert card (used in billing-state previews) ─────────────────────
function Alert({ tone, title, body, action }) {
  const colors = {
    success:  'var(--state-success)',
    warning:  'var(--state-warning)',
    critical: 'var(--state-critical)',
    fallback: 'var(--state-fallback)',
  };
  return (
    <div className="alert">
      <div className="alert-bar" style={{ background: colors[tone] }}/>
      <div style={{ flex: 1 }}>
        <div className="alert-title">{title}</div>
        <div className="alert-body">{body}</div>
      </div>
      {action && (
        <button className="btn-outline" style={{ padding: '4px 12px', fontSize: 'var(--text-xs)' }}>
          {action}
        </button>
      )}
    </div>
  );
}

Object.assign(window, { Icon, Section, Sub, Frame, Swatch, CompCard, Alert });
