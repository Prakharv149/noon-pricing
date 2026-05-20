// free-depletion.jsx — Credit Depletion Arc · FREE plan variant
// Nivedita @ Tesla, now on the Free plan with only 50 credits.
// 6 states: Healthy → Warning → Critical → Exhausted → Topped-up · Upgraded
// Two branches off Exhausted: top up (stay Free) or upgrade to Pro.
// No fallback — premium models stop hard. Top-up drawer has NO saved card
// (first-time payer flow). Upgrade routes to plan-switch.html.
// ─────────────────────────────────────────────────────────────────────────

const STATES = [
{
  id: 'healthy', label: 'Healthy',
  focusLabel: 'Credit indicator · ambient',
  dims: { w: 320, h: 480 },
  data: { tone: 'success', used: 17, total: 50, banner: null, exhausted: false, bottomToast: null },
  notes: [
  {
    title: 'Quiet by default — even on Free',
    body: 'Free has just 50 credits, but we still don\'t front-load the meter. At 17/50 the user is in flow on their Tesla sign-in mock; nothing should suggest scarcity yet. The pill is hidden, just like on Pro.'
  },
  {
    title: 'Free is an acquisition funnel',
    body: 'A 50-credit cap is intentionally small — enough for one successful generation and a sense of the product, not enough for sustained work. The escalation cadence is the same as Pro, just compressed.'
  }]

},
{
  id: 'warning', label: '70% Warning',
  focusLabel: 'Warning banner · upgrade nudge',
  dims: { w: 320, h: 480 },
  data: { tone: 'warning', used: 35, total: 50, banner: 'warning', exhausted: false, bottomToast: null },
  notes: [
  {
    title: 'Upgrade first, top-up second',
    body: 'On Free, the primary CTA is Upgrade to Pro. The economics work in the user\'s favor: $24/month for Pro buys 30× the credits that a 50-pack top-up gives. Top-up stays available as a secondary action — we respect the user who isn\'t ready to commit.'
  },
  {
    title: 'Same threshold, different stakes',
    body: 'We still warn at 70% on Free, but with 50 credits that means just 15 left. The math gets brittle fast. The banner is honest about that without being dramatic.'
  }]

},
{
  id: 'critical', label: '90% Critical',
  focusLabel: 'Critical banner · last 5 credits',
  dims: { w: 320, h: 480 },
  data: { tone: 'critical', used: 45, total: 50, banner: 'critical', exhausted: false, bottomToast: null },
  notes: [
  {
    title: '5 credits left',
    body: 'Red banner, persistent. Free has no reset-date softener — at 50 credits, the user already knew the budget was tight when they signed up. We don\'t pretend 5 remaining is fine.'
  },
  {
    title: 'Upgrade still primary',
    body: 'A 250-credit top-up costs $12 on Free. Pro is $24 for 1,500. We don\'t shout the comparison, but the primary CTA points where the math points.'
  }]

},
{
  id: 'exhausted', label: 'Exhausted',
  focusLabel: 'Premium paused · Free can\'t fallback',
  dims: { w: 320, h: 480 },
  data: { tone: 'fallback', used: 50, total: 50, banner: 'exhausted', exhausted: true, bottomToast: null },
  notes: [
  {
    title: 'Hard stop — no fallback for Free',
    body: 'Pro users drop to a Fallback model when premium runs out; Free users don\'t. Balanced and Best stop entirely. Fast keeps working (autocomplete, layout suggestions). The promise is clear: paid plans get a soft landing, Free gets a hard one.'
  },
  {
    title: 'Two paths out, ranked',
    body: 'Upgrade to Pro is the primary path — it\'s why Free exists. Top up is the secondary path for users who want to stay on Free without committing. Both lead somewhere productive within seconds.'
  }]

},
{
  id: 'toppedup', label: 'Topped-up',
  focusLabel: 'Success · 250 credits added',
  dims: { w: 320, h: 480 },
  data: { tone: 'success', used: 0, total: 250, banner: null, exhausted: false, bottomToast: 'toppedup' },
  notes: [
  {
    title: 'Stayed on Free, bought capacity',
    body: 'The user added 250 credits at $12. Their plan is still Free, their balance is now 0/250 in the top-up bucket (premium models work again). The toast confirms what happened in one line.'
  },
  {
    title: 'First-card flow handled',
    body: 'This Free user didn\'t have a card on file. The drawer included an inline "Add payment method" step before the Add credits CTA enabled — captured the card, charged, dismissed, all in one surface. No Stripe popup detour.'
  }]

},
{
  id: 'upgraded', label: 'Upgraded · Pro',
  focusLabel: 'Success · graduated to Pro',
  dims: { w: 320, h: 480 },
  data: { tone: 'success', used: 0, total: 1500, banner: null, exhausted: false, bottomToast: 'upgraded', isPro: true },
  notes: [
  {
    title: 'Free → Pro, the graduation moment',
    body: 'The user clicked Upgrade to Pro, picked monthly billing on pricing.html, confirmed, and landed back here. The credit pill flips to Pro: 0/1,500 monthly. Welcome toast acknowledges what happened without celebrating too hard.'
  },
  {
    title: 'Same canvas, same work',
    body: 'Critically: the upgrade returns the user to exactly where they were. Same project, same selected element, same conversation history with Noon AI. The financial decision doesn\'t cost them context. This is what makes upgrade feel like a tool, not a sales gauntlet.'
  }]

}];


function layersFor(stateId) {
  const focusMap = {
    healthy: 'creditPill',
    warning: 'banner',
    critical: 'banner',
    exhausted: 'banner',
    toppedup: 'toast',
    upgraded: 'toast'
  };
  const focus = focusMap[stateId];
  const rows = [
  { name: '<DesignCanvas>', depth: 0, kind: 'comp', children: true },
  { name: '<Frame "sign-in.tsx">', depth: 1, kind: 'comp', children: true },
  { name: '<SignInForm />', depth: 2, kind: 'comp' },
  { name: '<NoonAI>', depth: 1, kind: 'comp', children: true },
  { name: '<Header>', depth: 2, kind: 'el', children: true },
  { name: '<CreditPill />', depth: 3, kind: 'comp', focused: focus === 'creditPill' }];

  if (stateId === 'warning' || stateId === 'critical' || stateId === 'exhausted') {
    rows.push({ name: '<UpgradeNudge />', depth: 2, kind: 'comp', focused: focus === 'banner' });
  }
  rows.push(
    { name: '<Conversation />', depth: 2, kind: 'comp' },
    { name: '<PromptInput />', depth: 2, kind: 'comp' }
  );
  if (stateId === 'toppedup' || stateId === 'upgraded') {
    rows.push({ name: '<Toast />', depth: 1, kind: 'comp', focused: focus === 'toast' });
  }
  return rows;
}

// ── Sign-in form (Tesla design language — same as Pro arc) ──────────────
function SignInForm() {
  return (
    <div className="form-card">
      <div className="form-eyebrow">sign-in.tsx</div>
      <div className="form-h">Welcome back</div>
      <div className="form-p">Sign in to continue to <b>Tesla Cloud</b>.</div>
      <div className="form-field">
        <label>Email</label>
        <div className="form-input">nivedita@tesla.com</div>
      </div>
      <div className="form-field">
        <label>Password</label>
        <div className="form-input form-input-secret">••••••••••••</div>
      </div>
      <button className="form-cta">Sign in</button>
      <div className="form-or">
        <span className="form-or-rule"></span>
        <span className="form-or-text">or</span>
        <span className="form-or-rule"></span>
      </div>
      <div className="form-oauth-wrap">
        <button className="form-oauth">
          <span className="g-glyph">G</span>
          Continue with Google
        </button>
        <span className="oauth-handle oauth-handle-tl"></span>
        <span className="oauth-handle oauth-handle-tr"></span>
        <span className="oauth-handle oauth-handle-bl"></span>
        <span className="oauth-handle oauth-handle-br"></span>
      </div>
      <div className="form-foot">
        Don't have an account? <a>Sign up</a>
      </div>
    </div>);

}

// ── Credit pill (different copy for Free) ───────────────────────────────
function CreditPill({ tone, used, total, isPro, isTopup }) {
  const remaining = total - used;
  let label;
  if (isPro) label = `${total.toLocaleString()} on Pro`;else
  if (isTopup) label = `${total} top-up`;else
  if (tone === 'fallback') label = 'Paused';else
  label = `${remaining} / ${total}`;

  return (
    <div className={'credit-pill credit-pill-' + tone}>
      <span className={'cp-dot ' + (tone === 'critical' ? 'pulse' : '')}></span>
      <span className="cp-text">{label}</span>
    </div>);

}

// ── Banner inside AI popover — UPGRADE first, top-up second ─────────────
function UpgradeNudge({ tone, title, body, onUpgrade, onTopUp, secondary = 'Top up' }) {
  return (
    <div className={'ai-banner ai-banner-' + tone}>
      <span className="ai-banner-glyph">
        <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
          <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.3" />
          <path d="M7 4v3.5M7 9.5v0.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      </span>
      <div className="ai-banner-body" style={{ width: "170px" }}>
        <span className="ai-banner-h">{title}</span>
        {body && <span className="ai-banner-p">{body}</span>}
      </div>
      <div className="ai-banner-actions">
        <button className="ai-banner-secondary" onClick={onTopUp}>{secondary}</button>
        <button className="ai-banner-primary" onClick={onUpgrade}>Upgrade</button>
      </div>
    </div>);

}

// ── AI Popover with exhausted variant ──────────────────────────────────
function AIPopover({ state, openDrawer, onUpgrade }) {
  const { tone, used, total, banner, exhausted } = state.data;
  const isPro = state.data.isPro;
  const isTopup = state.id === 'toppedup';

  return (
    <div className="ai-popover" data-exhausted={exhausted ? '1' : '0'}>
      <span className="ai-anchor"></span>
      <div className="ai-head">
        <span className="ai-mark">
          <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
            <path d="M7 1L8.5 5.5L13 7L8.5 8.5L7 13L5.5 8.5L1 7L5.5 5.5z" fill="currentColor" />
          </svg>
        </span>
        <span className="ai-name">Noon</span>
        {!isPro && !exhausted && state.id !== 'healthy' &&
        <span className="ai-plan-badge ai-plan-free">Free</span>
        }
        {isPro && <span className="ai-plan-badge ai-plan-pro">Pro</span>}
        <span className="ai-head-sp"></span>
        {state.id !== 'healthy' &&
        <CreditPill tone={tone} used={used} total={total} isPro={isPro} isTopup={isTopup} />
        }
      </div>

      {banner === 'warning' &&
      <UpgradeNudge
        tone="warning"
        title="15 credits left"
        body="Resets in 12 days"
        onUpgrade={onUpgrade}
        onTopUp={openDrawer} />

      }
      {banner === 'critical' &&
      <UpgradeNudge
        tone="critical"
        title="5 credits remaining"
        body="Resets in 12 days"
        onUpgrade={onUpgrade}
        onTopUp={openDrawer} />

      }
      {banner === 'exhausted' &&
      <UpgradeNudge
        tone="critical"
        title="AI credits exhausted"
        body="Resets in 12 days"
        onUpgrade={onUpgrade}
        onTopUp={openDrawer} />

      }

      <div className="ai-conv">
        <div className="ai-msg ai-msg-user">
          <span className="ai-msg-glyph">N</span>
          <div className="ai-msg-body">Add a "Continue with Google" button below the divider — use the brand mark.</div>
        </div>
        <div className="ai-msg ai-msg-bot">
          <span className="ai-msg-glyph ai-msg-glyph-bot">
            <svg width="9" height="9" viewBox="0 0 14 14" fill="none">
              <path d="M7 1L8.5 5.5L13 7L8.5 8.5L7 13L5.5 8.5L1 7L5.5 5.5z" fill="currentColor" />
            </svg>
          </span>
          <div className="ai-msg-body">
            Added <code>OAuthButton.tsx</code> with the brand mark and shadow tokens.
            <div className="ai-snippet">
              <span className="ai-snippet-h">
                <span className="ai-snippet-tag">tsx</span>
                OAuthButton.tsx · 62 lines
              </span>
              <div className="ai-snippet-body">
                <div><span className="tk-kw">export</span> <span className="tk-kw">const</span> <span className="tk-name">OAuthButton</span> = () =&gt; (</div>
                <div className="ai-snippet-indent">&lt;<span className="tk-tag">button</span> <span className="tk-attr">className</span>=<span className="tk-str">"oauth"</span>&gt;…&lt;/<span className="tk-tag">button</span>&gt;</div>
                <div>);</div>
              </div>
            </div>
          </div>
        </div>
        {exhausted &&
        <div className="ai-msg ai-msg-locked">
            <span className="ai-msg-glyph ai-msg-glyph-locked">
              <svg width="9" height="9" viewBox="0 0 12 12" fill="none">
                <rect x="3" y="5" width="6" height="5" rx="0.5" stroke="currentColor" strokeWidth="1.2" />
                <path d="M4.5 5V3.5a1.5 1.5 0 0 1 3 0V5" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </span>
            <div className="ai-msg-body">
              <b>AI features unavailable</b> Upgrade to Pro for 1,500 monthly credits, or top up to keep generating on Free.
            </div>
          </div>
        }
      </div>

      <div className={'ai-prompt ' + (exhausted ? 'ai-prompt-locked' : '')}>
        <span className="ai-prompt-slash">/</span>
        <input type="text"
        placeholder={exhausted ? 'Upgrade to use Balanced or Best' : 'Ask Noon to refine, redesign, generate…'}
        disabled={exhausted}
        readOnly />
        <button className="ai-prompt-send" disabled={exhausted}>
          <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
            <path d="M2 7l10-5-3 12-2-5-5-2z" fill="currentColor" />
          </svg>
        </button>
      </div>
    </div>);

}

// ── Top-up Drawer · NO saved card (first-time payer) ────────────────────
const PACKS = [
{ credits: 250, price: 12, perUnit: 0.048 },
{ credits: 500, price: 20, perUnit: 0.040, popular: true },
{ credits: 1000, price: 35, perUnit: 0.035 }];


function TopUpDrawer({ onCancel, onAdd }) {
  const [picked, setPicked] = React.useState(500);
  const [custom, setCustom] = React.useState(150);

  const isCustom = picked === 'custom';
  const customCredits = Math.max(50, Math.min(2000, +custom || 50));
  const customPrice = +(customCredits * 0.048).toFixed(2);
  const chosen = isCustom ?
  { credits: customCredits, price: customPrice, perUnit: 0.048, custom: true } :
  PACKS.find((p) => p.credits === picked);

  // Build a checkout URL with the right item code. Custom amounts route through
  // a generic topup-custom that the checkout can map by query (kept simple).
  const checkoutHref = isCustom ?
  `checkout.html?item=topup-custom&credits=${customCredits}&price=${customPrice}` :
  `checkout.html?item=topup-${picked}`;

  return (
    <div className="drawer">
      <div className="drawer-head">
        <div className="drawer-h">Top up AI credits</div>
        <button className="drawer-x" onClick={onCancel}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className="drawer-sub">
        Pick a pack. Payment, billing address and tax happen at checkout — credits land immediately after.
      </div>

      <div className="packs">
        {PACKS.map((p) =>
        <button key={p.credits}
        className={'pack ' + (p.credits === picked ? 'pack-on' : '')}
        onClick={() => setPicked(p.credits)}>
            <div className="pack-l">
              <span className="pack-radio"><span className="pack-radio-dot"></span></span>
              <div>
                <div className="pack-credits">{p.credits.toLocaleString()} credits</div>
                <div className="pack-per">~${p.perUnit.toFixed(3)} / credit</div>
              </div>
            </div>
            <div className="pack-r">
              <div className="pack-price">${p.price}</div>
              {p.popular && <div className="pack-badge">Most picked</div>}
            </div>
          </button>
        )}

        <button className={'pack pack-custom ' + (isCustom ? 'pack-on' : '')}
        onClick={() => setPicked('custom')}>
          <div className="pack-l">
            <span className="pack-radio"><span className="pack-radio-dot"></span></span>
            <div className="pack-custom-body">
              {isCustom ?
              <div className="pack-custom-row">
                  <input type="number"
                min="50" max="2000" step="50"
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                className="pack-custom-input" />
                  <span className="pack-custom-suffix">credits</span>
                </div> :

              <div className="pack-credits">Custom amount</div>
              }
              <div className="pack-per">$0.048 / credit · min 50, max 2,000</div>
            </div>
          </div>
          <div className="pack-r">
            <div className="pack-price">{isCustom ? `$${customPrice}` : '—'}</div>
          </div>
        </button>
      </div>

      <div className="drawer-tax">
        Sales tax calculated at checkout based on your billing address.
      </div>

      <div className="drawer-foot">
        <button className="drawer-cancel" onClick={onCancel}>Cancel</button>
        <a
          className="drawer-confirm"
          href={checkoutHref}
          style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, textDecoration: 'none' }}>
          Continue to checkout — ${chosen.price}
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
            <path d="M3 6h6M7 4l2 2-2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </div>
    </div>);

}

// ── Bottom toasts ───────────────────────────────────────────────────────
function ToppedUpToast({ credits }) {
  return (
    <div className="bottom-toast bottom-toast-success">
      <span className="bt-glyph">
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
          <path d="M3 6.4l2.4 2.4L9.5 3.6" stroke="currentColor"
          strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <div className="bt-body">
        <div className="bt-title">{credits || 250} credits added · still on Free</div>
        <div className="bt-p">Premium models work again. Your next monthly reset is unchanged.</div>
      </div>
    </div>);

}

function UpgradedToast() {
  return (
    <div className="bottom-toast bottom-toast-pro">
      <span className="bt-glyph">
        <svg width="11" height="11" viewBox="0 0 14 14" fill="none">
          <path d="M7 1L8.5 5.5L13 7L8.5 8.5L7 13L5.5 8.5L1 7L5.5 5.5z" fill="currentColor" />
        </svg>
      </span>
      <div className="bt-body">
        <div className="bt-title">Welcome to Pro · 1,500 credits / month unlocked</div>
        <div className="bt-p">Billed monthly. Manage your plan from billing settings.</div>
      </div>
    </div>);

}

// ── Project Stage ───────────────────────────────────────────────────────
function ProjectStage({ state, setStateIdx, drawerOpen, setDrawerOpen }) {
  const onUpgrade = () => {
    window.location.href = 'plan-switch.html?from=free&to=pro-monthly';
  };

  return (
    <div className="stage-wrap">
      <div className="stage-row">
        <div className="project-selection">
          <div className="project-label">
            <span className="project-glyph"></span>
            sign-in.tsx
          </div>
          <SignInForm />
          <div className="project-dims">
            <span>W 320</span><span className="project-dims-x">×</span><span>H 480</span>
          </div>
          <span className="ps-h ps-h-tl"></span>
          <span className="ps-h ps-h-tr"></span>
          <span className="ps-h ps-h-bl"></span>
          <span className="ps-h ps-h-br"></span>
        </div>

        {!drawerOpen ?
        <AIPopover state={state}
        openDrawer={() => setDrawerOpen(true)}
        onUpgrade={onUpgrade} /> :

        <TopUpDrawer
          onCancel={() => setDrawerOpen(false)}
          onAdd={(pack) => {
            setDrawerOpen(false);
            // Advance to Topped-up state (index 4)
            setStateIdx(4);
          }} />

        }
      </div>
      {state.data.bottomToast === 'toppedup' && <ToppedUpToast />}
      {state.data.bottomToast === 'upgraded' && <UpgradedToast />}
    </div>);

}

// ── App ─────────────────────────────────────────────────────────────────
function App() {
  // Allow ?state=<id> in URL to set initial state. Used after checkout success
  // routes back here with ?state=toppedup or ?state=upgraded.
  const initialIdx = React.useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    const stateName = params.get('state');
    if (stateName) {
      const idx = STATES.findIndex((s) => s.id === stateName);
      if (idx >= 0) return idx;
    }
    return 0;
  }, []);

  const [stateIdx, setStateIdx] = React.useState(initialIdx);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const state = STATES[stateIdx];

  // Close drawer if user jumps states via bottom nav
  React.useEffect(() => {
    setDrawerOpen(false);
  }, [stateIdx]);

  return (
    <>
      <style>{FLOW_CSS}</style>
      <CanvasShell
        flowName="Credit Depletion · Free"
        workspace="Tesla · Nivedita · Free"
        layers={layersFor(state.id)}
        states={STATES}
        stateIdx={stateIdx}
        setStateIdx={setStateIdx}
        framed={false}>
        
        <ProjectStage state={state} setStateIdx={setStateIdx}
        drawerOpen={drawerOpen} setDrawerOpen={setDrawerOpen} />
      </CanvasShell>
    </>);

}

const FLOW_CSS = `
  .stage-wrap { position: relative; }
  .stage-row { display: flex; align-items: stretch; gap: 56px; }

  /* Project selection */
  .project-selection {
    position: relative;
    outline: 1.5px dashed var(--noon-orange);
    outline-offset: 14px;
    border-radius: 4px;
    align-self: flex-start;
  }
  .project-label {
    position: absolute; top: -36px; left: -14px;
    display: inline-flex; align-items: center; gap: 6px;
    background: var(--noon-orange); color: white;
    font-size: 11px; font-weight: 500;
    padding: 3px 9px;
    border-radius: 4px 4px 4px 0;
    font-family: var(--mono);
    white-space: nowrap;
  }
  .project-glyph { width: 8px; height: 8px; background: white; border-radius: 1.5px; opacity: 0.85; }
  .project-dims {
    position: absolute; bottom: -32px; right: -14px;
    display: inline-flex; align-items: center; gap: 4px;
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-orange);
    background: var(--noon-canvas);
    padding: 2px 6px; border-radius: 3px;
    font-variant-numeric: tabular-nums;
  }
  .project-dims-x { color: var(--noon-text-3); }
  .ps-h {
    position: absolute; width: 8px; height: 8px;
    background: var(--noon-orange);
    border: 1.5px solid white;
    box-shadow: 0 0 0 0.5px rgba(0,0,0,0.12);
    border-radius: 2px; z-index: 4;
  }
  .ps-h-tl { top: -18px; left: -18px; }
  .ps-h-tr { top: -18px; right: -18px; }
  .ps-h-bl { bottom: -18px; left: -18px; }
  .ps-h-br { bottom: -18px; right: -18px; }

  /* Sign-in form (Tesla theme) */
  .form-card {
    width: 320px;
    background: #0E0E0F; color: white;
    border: 1px solid #232325;
    border-radius: 4px;
    padding: 30px 28px 24px;
    display: flex; flex-direction: column; gap: 18px;
    box-shadow: 0 12px 36px rgba(0,0,0,0.45);
    font-family: 'Inter', system-ui, sans-serif;
  }
  .form-eyebrow { font-family: var(--mono); font-size: 10px; color: rgba(255,255,255,0.4); letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: -8px; }
  .form-h { font-size: 22px; font-weight: 500; letter-spacing: -0.01em; line-height: 1.1; color: white; }
  .form-p { font-size: 13px; color: rgba(255,255,255,0.6); margin-top: -10px; line-height: 1.5; }
  .form-p b { color: white; font-weight: 500; }
  .form-field { display: flex; flex-direction: column; gap: 6px; }
  .form-field label { font-size: 10.5px; color: rgba(255,255,255,0.55); font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; }
  .form-input { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.10); border-radius: 3px; padding: 10px 12px; font-family: var(--mono); font-size: 12px; color: white; }
  .form-input-secret { letter-spacing: 0.2em; color: rgba(255,255,255,0.7); }
  .form-cta { appearance: none; border: 0; background: #E82127; color: white; font: inherit; font-weight: 500; font-size: 12px; padding: 12px 18px; border-radius: 3px; cursor: default; margin-top: 2px; letter-spacing: 0.08em; text-transform: uppercase; }
  .form-or { display: flex; align-items: center; gap: 10px; font-size: 10.5px; color: rgba(255,255,255,0.4); margin: 2px 0; }
  .form-or-rule { flex: 1; height: 1px; background: rgba(255,255,255,0.12); }
  .form-or-text { font-family: var(--mono); }
  .form-oauth-wrap { position: relative; }
  .form-oauth { appearance: none; background: white; border: 0; border-radius: 3px; padding: 10px 14px; width: 100%; font: inherit; font-size: 12.5px; font-weight: 500; color: #0E0E0F; cursor: default; display: inline-flex; align-items: center; justify-content: center; gap: 8px; outline: 1.5px dashed var(--noon-orange); outline-offset: 4px; }
  .g-glyph { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; background: white; color: #4285F4; border-radius: 999px; font-weight: 700; font-size: 11px; border: 1.5px solid #4285F4; }
  .oauth-handle { position: absolute; width: 6px; height: 6px; background: var(--noon-orange); border: 1px solid white; box-shadow: 0 0 0 0.5px rgba(0,0,0,0.12); border-radius: 1px; z-index: 5; }
  .oauth-handle-tl { top: -7px; left: -7px; }
  .oauth-handle-tr { top: -7px; right: -7px; }
  .oauth-handle-bl { bottom: -7px; left: -7px; }
  .oauth-handle-br { bottom: -7px; right: -7px; }
  .form-foot { font-size: 11.5px; color: rgba(255,255,255,0.55); text-align: center; margin-top: 2px; }
  .form-foot a { color: white; text-decoration: underline; text-underline-offset: 2px; }

  /* AI Popover */
  .ai-popover {
    width: 360px;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 14px;
    display: flex; flex-direction: column;
    box-shadow: 0 16px 44px rgba(26,22,16,0.10);
    position: relative;
    overflow: hidden;
    align-self: flex-start;
    margin-top: 220px;
  }
  .ai-anchor {
    position: absolute; left: -8px; top: 24px;
    width: 14px; height: 14px;
    background: var(--noon-white);
    border-left: 1px solid var(--noon-border);
    border-bottom: 1px solid var(--noon-border);
    transform: rotate(45deg);
  }
  .ai-head {
    display: flex; align-items: center; gap: 8px;
    padding: 11px 12px;
    border-bottom: 1px solid var(--noon-border);
    background: linear-gradient(180deg, rgba(245,240,232,0.5), rgba(245,240,232,0));
  }
  .ai-mark { color: var(--noon-orange); display: inline-flex; }
  .ai-name { font-size: 13px; font-weight: 600; letter-spacing: -0.005em; }
  .ai-plan-badge {
    font-family: var(--mono); font-size: 10px;
    padding: 2px 7px; border-radius: 999px;
    letter-spacing: 0.04em;
  }
  .ai-plan-free { background: var(--noon-label-bg); color: var(--noon-text-2); }
  .ai-plan-pro { background: var(--noon-orange); color: white; }
  .ai-head-sp { flex: 1; }

  /* Credit pill */
  .credit-pill {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 3px 9px; border-radius: 999px;
    font-family: var(--mono); font-size: 10.5px; font-weight: 500;
    background: var(--noon-label-bg);
    color: var(--noon-text-2);
    letter-spacing: 0.01em;
  }
  .credit-pill .cp-dot { width: 6px; height: 6px; border-radius: 999px; background: var(--state-success); }
  .credit-pill-success { background: color-mix(in srgb, var(--state-success) 10%, white); color: var(--state-success); }
  .credit-pill-success .cp-dot { background: var(--state-success); }
  .credit-pill-warning { background: color-mix(in srgb, var(--state-warning) 14%, white); color: var(--state-warning); }
  .credit-pill-warning .cp-dot { background: var(--state-warning); }
  .credit-pill-critical { background: color-mix(in srgb, var(--state-critical) 12%, white); color: var(--state-critical); }
  .credit-pill-critical .cp-dot { background: var(--state-critical); }
  .credit-pill-fallback { background: color-mix(in srgb, var(--state-fallback) 12%, white); color: var(--state-fallback); }
  .credit-pill-fallback .cp-dot { background: var(--state-fallback); }
  .cp-dot.pulse { animation: cp-pulse 1.2s cubic-bezier(.4,0,.2,1) infinite; box-shadow: 0 0 0 0 currentColor; }
  @keyframes cp-pulse {
    0% { box-shadow: 0 0 0 0 currentColor; }
    100% { box-shadow: 0 0 0 6px transparent; }
  }

  /* AI Banner */
  .ai-banner {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 12px;
    border-bottom: 1px solid var(--noon-border);
  }
  .ai-banner-warning { background: color-mix(in srgb, var(--state-warning) 8%, white); }
  .ai-banner-critical { background: color-mix(in srgb, var(--state-critical) 7%, white); }
  .ai-banner-warning .ai-banner-glyph { color: var(--state-warning); }
  .ai-banner-critical .ai-banner-glyph { color: var(--state-critical); }
  .ai-banner-glyph { display: inline-flex; flex-shrink: 0; align-self: center; }
  .ai-banner-body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; line-height: 1.35; }
  .ai-banner-h { font-weight: 600; letter-spacing: -0.005em; font-size: 12px; color: var(--noon-text); }
  .ai-banner-p { color: var(--noon-text-2); font-size: 10.5px; font-family: var(--mono); }
  .ai-banner-actions { display: flex; gap: 4px; flex-shrink: 0; align-self: center; }
  .ai-banner-secondary {
    appearance: none; border: 0; background: transparent;
    font: inherit; font-size: 11px; font-weight: 500;
    color: var(--noon-text-2);
    padding: 4px 8px; border-radius: 5px; cursor: default;
  }
  .ai-banner-secondary:hover { background: rgba(0,0,0,0.04); color: var(--noon-text); }
  .ai-banner-primary {
    appearance: none; border: 0;
    background: var(--noon-text); color: white;
    font: inherit; font-size: 11px; font-weight: 500;
    padding: 4px 10px; border-radius: 999px;
    cursor: default; white-space: nowrap;
  }
  .ai-banner-warning .ai-banner-primary { background: var(--state-warning); }
  .ai-banner-critical .ai-banner-primary { background: var(--state-critical); }

  /* Conversation */
  .ai-conv {
    padding: 14px 14px 4px;
    display: flex; flex-direction: column; gap: 12px;
    flex: 1; overflow-y: auto; max-height: 260px;
  }
  .ai-msg { display: flex; gap: 9px; align-items: flex-start; font-size: 12.5px; line-height: 1.45; }
  .ai-msg-glyph {
    width: 18px; height: 18px;
    display: inline-flex; align-items: center; justify-content: center;
    flex-shrink: 0;
    background: var(--noon-label-bg); color: var(--noon-text-2);
    font-family: var(--mono); font-weight: 500; font-size: 10px;
    border-radius: 999px;
  }
  .ai-msg-glyph-bot { background: var(--noon-orange-10); color: var(--noon-orange); }
  .ai-msg-glyph-locked { background: color-mix(in srgb, var(--state-fallback) 14%, white); color: var(--state-fallback); }
  .ai-msg-body { flex: 1; color: var(--noon-text); min-width: 0; }
  .ai-msg-body code { font-family: var(--mono); font-size: 11.5px; background: var(--noon-label-bg); padding: 1px 5px; border-radius: 3px; }
  .ai-msg-locked .ai-msg-body {
    background: color-mix(in srgb, var(--state-fallback) 7%, white);
    border: 1px solid color-mix(in srgb, var(--state-fallback) 22%, transparent);
    padding: 8px 10px;
    border-radius: 6px;
    font-size: 12px;
  }
  .ai-msg-locked .ai-msg-body b { color: var(--state-fallback); font-weight: 600; }

  .ai-snippet { margin-top: 10px; background: var(--noon-canvas); border: 1px solid var(--noon-border); border-radius: 8px; overflow: hidden; }
  .ai-snippet-h { display: flex; align-items: center; gap: 8px; padding: 7px 10px; background: rgba(26,22,16,0.04); font-family: var(--mono); font-size: 10.5px; color: var(--noon-text-2); border-bottom: 1px solid var(--noon-border); }
  .ai-snippet-tag { background: var(--noon-orange-10); color: var(--noon-orange); padding: 1px 6px; border-radius: 3px; text-transform: uppercase; font-weight: 500; }
  .ai-snippet-body { padding: 8px 10px; font-family: var(--mono); font-size: 10.5px; line-height: 1.55; color: var(--noon-text-2); }
  .ai-snippet-indent { padding-left: 14px; }
  .tk-kw { color: var(--noon-orange); }
  .tk-name { color: var(--noon-text); }
  .tk-tag { color: var(--noon-orange); }
  .tk-attr { color: #7A6E50; }
  .tk-str { color: #6B8E5A; }

  /* Prompt input */
  .ai-prompt {
    display: flex; align-items: center; gap: 8px;
    padding: 9px 12px;
    border-top: 1px solid var(--noon-border);
    background: var(--noon-canvas);
  }
  .ai-prompt-locked { background: color-mix(in srgb, var(--noon-text-3) 8%, var(--noon-canvas)); opacity: 0.85; }
  .ai-prompt-slash {
    font-family: var(--mono); font-size: 12px;
    color: var(--noon-orange);
    background: var(--noon-orange-10);
    padding: 1px 6px; border-radius: 4px;
  }
  .ai-prompt-locked .ai-prompt-slash { color: var(--noon-text-3); background: var(--noon-label-bg); }
  .ai-prompt input { flex: 1; appearance: none; border: 0; background: transparent; font: inherit; font-size: 12px; color: var(--noon-text); outline: none; }
  .ai-prompt input::placeholder { color: var(--noon-text-3); }
  .ai-prompt-send { appearance: none; border: 0; width: 26px; height: 26px; background: var(--noon-orange); color: white; border-radius: 6px; cursor: default; display: inline-flex; align-items: center; justify-content: center; }
  .ai-prompt-send:disabled { background: var(--noon-text-3); cursor: not-allowed; }

  /* Bottom toast */
  .bottom-toast {
    position: absolute; left: 50%; bottom: -64px;
    transform: translateX(-50%);
    display: flex; align-items: center; gap: 12px;
    background: var(--noon-text); color: white;
    border-radius: 12px;
    padding: 12px 16px;
    box-shadow: 0 16px 44px rgba(26,22,16,0.22);
    max-width: 720px;
    z-index: 20;
  }
  .bt-glyph {
    width: 22px; height: 22px;
    border-radius: 999px;
    display: inline-flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .bottom-toast-success { background: var(--state-success); }
  .bottom-toast-success .bt-glyph { background: rgba(255,255,255,0.22); color: white; }
  .bottom-toast-pro { background: linear-gradient(135deg, #C84B27, #8E3417); }
  .bottom-toast-pro .bt-glyph { background: rgba(255,255,255,0.22); color: white; }
  .bt-body { flex: 1; min-width: 0; }
  .bt-title { font-size: 13px; font-weight: 600; letter-spacing: -0.005em; }
  .bt-p { font-size: 12px; opacity: 0.78; margin-top: 1px; }

  /* Drawer */
  .drawer {
    width: 360px;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 14px;
    display: flex; flex-direction: column;
    box-shadow: 0 24px 56px rgba(26,22,16,0.14);
    overflow: hidden;
    align-self: flex-start;
    margin-top: 60px;
    animation: drawer-in 280ms cubic-bezier(.3,.7,.4,1);
  }
  @keyframes drawer-in {
    from { transform: translateX(40px); opacity: 0; }
    to   { transform: translateX(0); opacity: 1; }
  }
  .drawer-head { display: flex; align-items: center; justify-content: space-between; padding: 16px 18px 6px; }
  .drawer-h { font-size: 16px; font-weight: 600; letter-spacing: -0.01em; }
  .drawer-x { appearance: none; border: 0; background: transparent; width: 26px; height: 26px; border-radius: 6px; color: var(--noon-text-2); display: inline-flex; align-items: center; justify-content: center; cursor: default; }
  .drawer-x:hover { background: rgba(0,0,0,0.04); color: var(--noon-text); }
  .drawer-sub { font-size: 12.5px; color: var(--noon-text-2); padding: 0 18px 14px; border-bottom: 1px dashed var(--noon-border); }
  .packs { display: flex; flex-direction: column; gap: 8px; padding: 14px 18px 4px; }
  .pack {
    appearance: none;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 10px;
    padding: 11px 14px;
    font: inherit;
    cursor: default;
    display: flex; align-items: center; justify-content: space-between;
    gap: 12px;
    transition: border-color 120ms, background 120ms;
  }
  .pack:hover { border-color: var(--noon-text-3); }
  .pack-on { border-color: var(--noon-orange); background: var(--noon-orange-10); }
  .pack-l { display: flex; align-items: center; gap: 12px; }
  .pack-radio { width: 16px; height: 16px; border-radius: 999px; border: 1.5px solid var(--noon-border); display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .pack-on .pack-radio { border-color: var(--noon-orange); }
  .pack-radio-dot { width: 7px; height: 7px; border-radius: 999px; background: var(--noon-orange); transform: scale(0); transition: transform 140ms cubic-bezier(.3,.7,.4,1); }
  .pack-on .pack-radio-dot { transform: scale(1); }
  .pack-credits { font-size: 13.5px; font-weight: 500; letter-spacing: -0.005em; text-align: left; }
  .pack-per { font-family: var(--mono); font-size: 10.5px; color: var(--noon-text-3); margin-top: 2px; text-align: left; }
  .pack-r { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
  .pack-price { font-size: 16px; font-weight: 600; letter-spacing: -0.01em; font-feature-settings: "tnum"; }
  .pack-badge { font-family: var(--mono); font-size: 9.5px; background: var(--noon-orange); color: white; padding: 1px 6px; border-radius: 3px; font-weight: 500; white-space: nowrap; }
  .pack-custom-body { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  .pack-custom-row { display: inline-flex; align-items: center; gap: 6px; }
  .pack-custom-input { appearance: none; background: var(--noon-white); border: 1px solid var(--noon-border); border-radius: 5px; padding: 5px 8px; font: inherit; font-size: 13px; font-weight: 500; color: var(--noon-text); width: 80px; text-align: left; font-variant-numeric: tabular-nums; outline: none; }
  .pack-on .pack-custom-input { border-color: var(--noon-orange); }
  .pack-custom-input::-webkit-inner-spin-button,
  .pack-custom-input::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
  .pack-custom-suffix { font-size: 12.5px; color: var(--noon-text-2); font-family: 'Inter', sans-serif; }

  .drawer-section { padding: 12px 18px 4px; }
  .drawer-section-h { font-family: var(--mono); font-size: 10px; color: var(--noon-text-2); text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 8px; }

  /* No-card "Add payment" state */
  .payment-add {
    appearance: none;
    background: var(--noon-canvas);
    border: 1.5px dashed var(--noon-border);
    border-radius: 8px;
    padding: 14px 14px;
    width: 100%;
    font: inherit;
    cursor: default;
    display: flex; align-items: center; gap: 12px;
    text-align: left;
    color: var(--noon-text);
    transition: border-color 120ms, background 120ms;
  }
  .payment-add:hover { border-color: var(--noon-orange); background: var(--noon-orange-10); }
  .payment-add-glyph {
    width: 28px; height: 28px; flex-shrink: 0;
    background: var(--noon-orange); color: white;
    border-radius: 999px;
    display: inline-flex; align-items: center; justify-content: center;
    font-size: 18px; font-weight: 400;
    line-height: 1;
  }
  .payment-add-h { font-size: 13px; font-weight: 500; color: var(--noon-text); }
  .payment-add-sub { font-size: 11.5px; color: var(--noon-text-2); margin-top: 2px; }

  /* Card form (inline, after Add payment clicked) */
  .card-form {
    background: var(--noon-canvas);
    border: 1px solid var(--noon-border);
    border-radius: 8px;
    padding: 12px;
    display: flex; flex-direction: column; gap: 10px;
    animation: drawer-in 200ms ease-out;
  }
  .card-field { display: flex; flex-direction: column; gap: 4px; }
  .card-field label { font-family: var(--mono); font-size: 10px; color: var(--noon-text-2); text-transform: uppercase; letter-spacing: 0.06em; }
  .card-field input {
    appearance: none;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 6px;
    padding: 7px 10px;
    font: inherit; font-size: 12px;
    color: var(--noon-text);
    font-family: var(--mono);
    outline: none;
    font-variant-numeric: tabular-nums;
  }
  .card-field input:focus { border-color: var(--noon-orange); }
  .card-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .card-form-foot { display: flex; gap: 8px; justify-content: flex-end; padding-top: 4px; }
  .card-form-cancel {
    appearance: none; border: 0; background: transparent;
    font: inherit; font-size: 12px; font-weight: 500;
    color: var(--noon-text-2);
    padding: 6px 12px; border-radius: 6px; cursor: default;
  }
  .card-form-cancel:hover { color: var(--noon-text); background: rgba(0,0,0,0.04); }
  .card-form-save {
    appearance: none; border: 0;
    background: var(--noon-orange); color: white;
    font: inherit; font-size: 12px; font-weight: 500;
    padding: 7px 14px; border-radius: 6px; cursor: default;
  }
  .card-form-save:disabled { background: var(--noon-text-3); cursor: not-allowed; }

  /* Saved card chip (after card added) */
  .payment-chip { display: flex; align-items: center; gap: 10px; padding: 10px 12px; background: var(--noon-canvas); border: 1px solid var(--noon-border); border-radius: 8px; }
  .payment-radio { width: 14px; height: 14px; border-radius: 999px; border: 1.5px solid var(--noon-orange); display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .payment-radio-dot { width: 6px; height: 6px; background: var(--noon-orange); border-radius: 999px; }
  .card-glyph { display: inline-flex; flex-shrink: 0; }
  .payment-body { flex: 1; min-width: 0; }
  .payment-line { font-size: 12.5px; font-feature-settings: "tnum"; }
  .payment-line b { font-weight: 600; }
  .payment-sub { font-size: 10.5px; color: var(--noon-text-3); margin-top: 1px; font-family: var(--mono); }
  .payment-change { appearance: none; border: 0; background: transparent; font: inherit; font-size: 11.5px; font-weight: 500; color: var(--noon-text-2); padding: 4px 8px; border-radius: 5px; cursor: default; }
  .payment-change:hover { color: var(--noon-text); background: rgba(0,0,0,0.04); }

  .drawer-tax { font-size: 11px; color: var(--noon-text-3); padding: 6px 18px 12px; line-height: 1.4; }
  .drawer-foot { display: flex; gap: 8px; justify-content: flex-end; padding: 12px 16px 16px; border-top: 1px solid var(--noon-border); background: var(--noon-canvas); }
  .drawer-cancel { appearance: none; border: 1px solid var(--noon-border); background: transparent; color: var(--noon-text); font: inherit; font-size: 12.5px; font-weight: 500; padding: 8px 16px; border-radius: 8px; cursor: default; }
  .drawer-cancel:hover { background: var(--noon-white); }
  .drawer-confirm { appearance: none; border: 0; background: var(--noon-orange); color: white; font: inherit; font-size: 12.5px; font-weight: 500; padding: 8px 16px; border-radius: 8px; cursor: default; white-space: nowrap; }
  .drawer-confirm:hover { background: #B53E1E; }
  .drawer-confirm-disabled { background: var(--noon-text-3); cursor: not-allowed; }
  .drawer-confirm-disabled:hover { background: var(--noon-text-3); }
`;

ReactDOM.createRoot(document.getElementById('root')).render(<App />);