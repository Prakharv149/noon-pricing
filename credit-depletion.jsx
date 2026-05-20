// credit-depletion.jsx — Credit Depletion Arc · 6 main states
// Designer (Nivedita @ Tesla) is iterating on a sign-in form. Noon AI is open
// as a floating popover. Credits deplete; the billing UI escalates from a
// quiet corner pill through banners, fallback, top-up drawer, restoration.
// ─────────────────────────────────────────────────────────────────────────

// ── State definitions ───────────────────────────────────────────────────
const STATES = [
  {
    id: 'healthy',
    label: 'Healthy',
    focusLabel: 'Credit indicator · ambient',
    dims: { w: 760, h: 560 },
    data: {
      tone: 'success',
      used: 263, total: 750,
      banner: null,
      bottomToast: null,
      drawer: false,
      fallback: false,
    },
    notes: [
      {
        title: 'Quiet by default',
        body: 'The credit indicator lives at the edge of the AI panel. Visible but not intrusive — designers shouldn\'t feel the meter running. At healthy levels the pill is monochrome with a small green dot. Nothing competes with the work.',
      },
      {
        title: 'No forecast, no banner',
        body: 'There\'s no smart forecast nudge at 35% used. Predicting "you might run out" with abundance still on the table would just be noise.',
      },
    ],
  },
  {
    id: 'warning',
    label: '70% Warning',
    focusLabel: 'Warning banner · informational',
    dims: { w: 760, h: 560 },
    data: {
      tone: 'warning',
      used: 525, total: 750,
      banner: 'warning',
      bottomToast: null,
      drawer: false,
      fallback: false,
    },
    notes: [
      {
        title: 'First touch is informational',
        body: 'Amber strip inside the AI panel — "you\'ve used 70%, 225 remaining". Two actions: Dismiss and Top up. Dismissing is the expected behaviour: most users will absorb the info and keep working. The amber is loud enough to register, quiet enough to ignore.',
      },
      {
        title: '70%, not 80%',
        body: 'At 80%, behaviour change is too late. At 70% the user can still switch heavier generations to Fast, defer non-urgent prompts, or top up calmly. Picking the threshold is a UX decision, not a math decision.',
      },
    ],
  },
  {
    id: 'critical',
    label: '90% Critical',
    focusLabel: 'Critical banner · persistent',
    dims: { w: 760, h: 560 },
    data: {
      tone: 'critical',
      used: 675, total: 750,
      banner: 'critical',
      bottomToast: null,
      drawer: false,
      fallback: false,
    },
    notes: [
      {
        title: 'Persistent — but not blocking',
        body: 'Red strip cannot be dismissed. Still doesn\'t block the panel. The reset date is added — "12 days" reframes the situation from "running out" to "survivable". This changes the emotional calculus and respects the user\'s judgement.',
      },
      {
        title: 'Single primary action',
        body: 'Only one CTA: Top up now. We dropped Dismiss because dismissing critical is the wrong default — and we dropped Upgrade because that\'s presumptuous mid-month. Top-up is the right amount of friction for "I need capacity, not a new plan".',
      },
    ],
  },
  {
    id: 'fallback',
    label: 'Fallback active',
    focusLabel: 'Fallback toast · continuity',
    dims: { w: 760, h: 560 },
    data: {
      tone: 'fallback',
      used: 750, total: 750,
      banner: null,
      bottomToast: 'fallback',
      drawer: false,
      fallback: true,
    },
    notes: [
      {
        title: 'Fallback, not hard stop',
        body: 'The premium budget is exhausted at 14:22. Balanced and Best drop to a smaller Fast variant. The toast is honest: "responses may be less precise". The AI panel still works — a generation still completes. Continuity over alarm.',
      },
      {
        title: 'CTA present, not screaming',
        body: 'The bottom toast offers Top up to restore as a quiet arrow link, not a red urgent button. We don\'t weaponise the moment — many users will reach the monthly reset just fine on Fallback.',
      },
    ],
  },
  {
    id: 'topup',
    label: 'Top-up drawer',
    focusLabel: 'Top-up drawer · capacity, not commitment',
    dims: { w: 760, h: 560 },
    data: {
      tone: 'fallback',
      used: 750, total: 750,
      banner: null,
      bottomToast: null,
      drawer: true,
      fallback: true,
    },
    notes: [
      {
        title: 'Top up, not upgrade',
        body: 'This user needs requests right now, not a different plan. Three packs, clear per-unit pricing. Buying more rewards you with a better rate — honest and transparent. The 500-pack carries a "Most picked" badge because that\'s the truth, not because we want you to buy it.',
      },
      {
        title: 'Saved card · one-click',
        body: 'Card on file is shown as a selectable chip above the CTA so the user can confirm before committing. The drawer slides in from the right of the project area — it\'s an in-product surface, not a Stripe popup. The work behind it stays put.',
      },
    ],
  },
  {
    id: 'restored',
    label: 'Restored',
    focusLabel: 'Success toast · back in flow',
    dims: { w: 760, h: 560 },
    data: {
      tone: 'success',
      used: 0, total: 500,
      banner: null,
      bottomToast: 'success',
      drawer: false,
      fallback: false,
    },
    notes: [
      {
        title: 'Instant restoration',
        body: 'Drawer closes, fallback badge disappears, the credit pill resets to 500/500 green. The success toast confirms what happened in one sentence. No page reload, no friction. The designer is back in flow within seconds of the decision.',
      },
      {
        title: 'New balance, fresh budget',
        body: 'We show 0 / 500 rather than rolling the new credits into the old depleted total. The top-up is its own bucket conceptually — clean accounting, and the count-up animation gives the user a moment of satisfaction.',
      },
    ],
  },
  {
    id: 'payment-failed',
    label: 'Payment failed',
    focusLabel: 'Workspace paused · AI features blocked',
    dims: { w: 760, h: 580 },
    data: {
      tone: 'critical',
      used: 412, total: 750,
      banner: null,
      bottomToast: null,
      drawer: false,
      fallback: false,
      paymentFailed: true,
      showNoticeStrip: true,
    },
    notes: [
      {
        title: 'AI paused, not the canvas',
        body: 'Renewal card was declined this morning. The canvas still loads, files still open, exports still work — because nothing about those depends on the card. AI features are the only thing that costs us money; AI is the only thing we pause. The notice strip at the top of the workspace explains this in one line; the X dismisses it for this session.',
      },
      {
        title: 'The prompt is where the message lives',
        body: 'The strip tells you the workspace is paused, but the AI panel is where the user actually meets it. The conversation is replaced with a calm explanation and one button (Update payment). No /-command works, no Send button fires — the failure mode is gentle but firm. Treating the prompt as a dumb disabled input would be worse than treating it as a teaching moment.',
      },
      {
        title: 'Why we don\'t auto-retry silently',
        body: 'A naive system retries the charge nightly and surprises the user with a successful charge two days later. We instead pause, notify, and require a human action to unblock. This costs us a little revenue and earns a lot of trust — the kind of decision a billing system has to make explicitly.',
      },
    ],
  },
];

// ── Layers tree per state — focused row shifts to match selection ───────
function layersFor(stateId) {
  const focusMap = {
    healthy:  'creditPill',
    warning:  'banner',
    critical: 'banner',
    fallback: 'toast',
    topup:    'drawer',
    restored: 'toast',
    'payment-failed': 'noticeStrip',
  };
  const focus = focusMap[stateId];
  const rows = [];
  if (stateId === 'payment-failed') {
    rows.push({ name: '<NoticeStrip />', depth: 0, kind: 'comp', focused: true });
  }
  rows.push(
    { name: '<DesignCanvas>',         depth: 0, kind: 'comp', children: true },
    { name: '<Frame "sign-in.tsx">',  depth: 1, kind: 'comp', children: true },
    { name: '<SignInForm />',         depth: 2, kind: 'comp' },
    { name: '<NoonAI>',               depth: 1, kind: 'comp', children: true },
    { name: '<Header>',               depth: 2, kind: 'el',   children: true },
    { name: '<CreditPill />',         depth: 3, kind: 'comp', focused: focus === 'creditPill' },
  );
  if (stateId === 'warning' || stateId === 'critical') {
    rows.push({ name: '<Banner />', depth: 2, kind: 'comp', focused: focus === 'banner' });
  }
  rows.push(
    { name: '<Conversation />', depth: 2, kind: 'comp' },
    { name: '<PromptInput />',  depth: 2, kind: 'comp' },
  );
  if (stateId === 'fallback' || stateId === 'restored') {
    rows.push({ name: '<Toast />', depth: 1, kind: 'comp', focused: focus === 'toast' });
  }
  if (stateId === 'topup') {
    rows.push({ name: '<TopUpDrawer />', depth: 1, kind: 'comp', focused: focus === 'drawer', children: true });
    rows.push({ name: '<CreditPacks />', depth: 2, kind: 'comp' });
    rows.push({ name: '<PaymentChip />', depth: 2, kind: 'comp' });
  }
  if (stateId === 'payment-failed') {
    rows.push({ name: '<AIPausedMessage />', depth: 2, kind: 'comp' });
  }
  return rows;
}

// ── SignInForm — the user's project ─────────────────────────────────────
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

      {/* The OAuth button is selected — that's what the user asked AI about */}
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
    </div>
  );
}

// ── Credit pill — varies by tone ────────────────────────────────────────
function CreditPill({ tone, used, total, fallback }) {
  const remaining = total - used;
  const labels = {
    success:  fallback ? 'Restored' : `${remaining} / ${total}`,
    warning:  `${remaining} remaining`,
    critical: `${remaining} remaining`,
    fallback: 'Fallback',
  };
  return (
    <div className={'credit-pill credit-pill-' + tone}>
      <span className={'cp-dot ' + (tone === 'critical' ? 'pulse' : '')}></span>
      <span className="cp-text">{labels[tone]}</span>
    </div>
  );
}

// ── Warning Banner inside the AI panel (states 2,3) ─────────────────────
function WarningBanner({ tone, title, body, primaryCta, secondaryCta, onPrimary, onSecondary }) {
  return (
    <div className={'ai-banner ai-banner-' + tone}>
      <span className="ai-banner-glyph">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.3"/>
          <path d="M7 4v3.5M7 9.5v0.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
        </svg>
      </span>
      <div className="ai-banner-body">
        <span className="ai-banner-h">{title}</span>
        <span className="ai-banner-sep"> · </span>
        <span className="ai-banner-p">{body}</span>
      </div>
      <div className="ai-banner-actions">
        {secondaryCta && <button className="ai-banner-secondary" onClick={onSecondary}>{secondaryCta}</button>}
        {primaryCta && <button className="ai-banner-primary" onClick={onPrimary}>{primaryCta}</button>}
      </div>
    </div>
  );
}

// ── AI Popover (the floating Noon AI panel anchored to the OAuth button) ─
function AIPopover({ state, setStateIdx }) {
  const { tone, used, total, banner, fallback, paymentFailed } = state.data;
  const popoverRef = React.useRef(null);

  return (
    <div ref={popoverRef} className="ai-popover" data-fallback={fallback ? '1' : '0'} data-paused={paymentFailed ? '1' : '0'}>
      {/* Connector triangle pointing toward the anchored element */}
      <span className="ai-anchor"></span>

      {/* Header */}
      <div className="ai-head">
        <span className="ai-mark">
          <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
            <path d="M7 1L8.5 5.5L13 7L8.5 8.5L7 13L5.5 8.5L1 7L5.5 5.5z" fill="currentColor"/>
          </svg>
        </span>
        <span className="ai-name">Noon AI</span>
        {fallback && (
          <span className="ai-fallback-badge">
            <span className="cp-dot"></span> Fallback mode
          </span>
        )}
        {paymentFailed && (
          <span className="ai-paused-badge">
            <span className="cp-dot"></span> Paused
          </span>
        )}
        <span className="ai-head-sp"></span>
        {(state.id !== 'healthy') && !paymentFailed && (
          <CreditPill tone={tone} used={used} total={total} fallback={fallback}/>
        )}
      </div>

      {/* Banner if any */}
      {banner === 'warning' && (
        <WarningBanner
          tone="warning"
          title="You've used 70% of your monthly AI credits"
          body="225 remaining · resets in 12 days"
          primaryCta="Top up"
          secondaryCta="Dismiss"
          onPrimary={() => setStateIdx(4)}
        />
      )}
      {banner === 'critical' && (
        <WarningBanner
          tone="critical"
          title="75 credits remaining"
          body="Your allocation resets in 12 days."
          primaryCta="Top up now →"
          onPrimary={() => setStateIdx(4)}
        />
      )}

      {paymentFailed ? (
        <div className="ai-paused-body">
          <div className="ai-paused-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <rect x="6" y="5" width="3.5" height="14" rx="1" fill="currentColor"/>
              <rect x="14.5" y="5" width="3.5" height="14" rx="1" fill="currentColor"/>
            </svg>
          </div>
          <div className="ai-paused-h">AI is paused</div>
          <div className="ai-paused-p">
            Your renewal charge was declined. Balanced, Best and Fast are all unavailable until payment is restored.
          </div>
          <a className="ai-paused-cta" href="topup.html">Update payment →</a>
          <div className="ai-paused-foot">
            The rest of your workspace works as normal — files, exports, edits.
          </div>
        </div>
      ) : (
        <>
          {/* Conversation */}
          <div className="ai-conv">
        <div className="ai-msg ai-msg-user">
          <span className="ai-msg-glyph">N</span>
          <div className="ai-msg-body">Add a "Continue with Google" button below the divider — use the brand mark.</div>
        </div>
        <div className="ai-msg ai-msg-bot">
          <span className="ai-msg-glyph ai-msg-glyph-bot">
            <svg width="9" height="9" viewBox="0 0 14 14" fill="none">
              <path d="M7 1L8.5 5.5L13 7L8.5 8.5L7 13L5.5 8.5L1 7L5.5 5.5z" fill="currentColor"/>
            </svg>
          </span>
          <div className="ai-msg-body">
            {fallback ? (
              <>
                Added <code>OAuthButton.tsx</code> with the brand mark. <span className="ai-msg-quality">⓵ Fallback model — minor styling differences from Best.</span>
              </>
            ) : (
              <>Added <code>OAuthButton.tsx</code> with the brand mark, brand-colored ring on focus, and shadow token <code>shadow-sm</code>.</>
            )}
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
          </div>
        </>
      )}

      {/* Prompt input */}
      <div className={'ai-prompt' + (paymentFailed ? ' ai-prompt-blocked' : '')}>
        <span className="ai-prompt-slash">/</span>
        <input type="text"
               placeholder={paymentFailed ? 'AI paused — update payment to resume' : 'Ask Noon to refine, redesign, generate…'}
               disabled={paymentFailed}
               readOnly />
        <button className="ai-prompt-send" disabled={fallback || paymentFailed}>
          <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
            <path d="M2 7l10-5-3 12-2-5-5-2z" fill="currentColor"/>
          </svg>
        </button>
      </div>
    </div>
  );
}

// ── Bottom Toast — Fallback ─────────────────────────────────────────────
function FallbackToast({ onTopUp }) {
  return (
    <div className="bottom-toast bottom-toast-fallback">
      <span className="bt-glyph">
        <span className="cp-dot"></span>
      </span>
      <div className="bt-body">
        <div className="bt-title">Premium credits exhausted · Fallback active</div>
        <div className="bt-p">Responses may be less precise. Your credits reset in 12 days.</div>
      </div>
      <button className="bt-cta" onClick={onTopUp}>
        Top up to restore
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
          <path d="M3 6h6M7 4l2 2-2 2" stroke="currentColor" strokeWidth="1.4"
                strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
    </div>
  );
}

// ── Bottom Toast — Success after top-up ─────────────────────────────────
function SuccessToast() {
  return (
    <div className="bottom-toast bottom-toast-success">
      <span className="bt-glyph">
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
          <path d="M3 6.4l2.4 2.4L9.5 3.6" stroke="currentColor"
                strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </span>
      <div className="bt-body">
        <div className="bt-title">500 credits added · Fallback deactivated</div>
        <div className="bt-p">Balanced and Best are back online.</div>
      </div>
    </div>
  );
}

// ── Top-up Drawer (state 5) ─────────────────────────────────────────────
const PACKS = [
  { credits: 250,  price: 12, perUnit: 0.048 },
  { credits: 500,  price: 20, perUnit: 0.040, popular: true },
  { credits: 1000, price: 35, perUnit: 0.035 },
];

function TopUpDrawer({ onCancel, onAdd }) {
  const [picked, setPicked] = React.useState(500);
  const [custom, setCustom] = React.useState(750);
  const isCustom = picked === 'custom';
  const customCredits = Math.max(100, Math.min(5000, +custom || 100));
  const customPrice = +(customCredits * 0.048).toFixed(2);
  const chosen = isCustom
    ? { credits: customCredits, price: customPrice, perUnit: 0.048, custom: true }
    : PACKS.find(p => p.credits === picked);

  return (
    <div className="drawer">
      <div className="drawer-head">
        <div className="drawer-h">Top up AI credits</div>
        <button className="drawer-x" onClick={onCancel}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      </div>
      <div className="drawer-sub">Credits added immediately. Unused credits expire at the end of the billing cycle.</div>

      <div className="packs">
        {PACKS.map(p => (
          <button key={p.credits}
                  className={'pack ' + (p.credits === picked ? 'pack-on' : '')}
                  onClick={() => setPicked(p.credits)}>
            <div className="pack-l">
              <span className="pack-radio">
                <span className="pack-radio-dot"></span>
              </span>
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
        ))}

        {/* Custom amount */}
        <button className={'pack pack-custom ' + (isCustom ? 'pack-on' : '')}
                onClick={() => setPicked('custom')}>
          <div className="pack-l">
            <span className="pack-radio">
              <span className="pack-radio-dot"></span>
            </span>
            <div className="pack-custom-body">
              {isCustom ? (
                <div className="pack-custom-row">
                  <input type="number"
                         min="100" max="5000" step="50"
                         value={custom}
                         onChange={(e) => setCustom(e.target.value)}
                         onClick={(e) => e.stopPropagation()}
                         className="pack-custom-input" />
                  <span className="pack-custom-suffix">credits</span>
                </div>
              ) : (
                <div className="pack-credits">Custom amount</div>
              )}
              <div className="pack-per">$0.048 / credit · min 100, max 5,000</div>
            </div>
          </div>
          <div className="pack-r">
            <div className="pack-price">{isCustom ? `$${customPrice}` : '—'}</div>
          </div>
        </button>
      </div>

      <div className="drawer-section">
        <div className="drawer-section-h">Payment</div>
        <div className="payment-chip">
          <span className="payment-radio">
            <span className="payment-radio-dot"></span>
          </span>
          <span className="card-glyph">
            <svg width="22" height="14" viewBox="0 0 22 14" fill="none">
              <rect x="0.5" y="0.5" width="21" height="13" rx="2" fill="#1A1F71"/>
              <path d="M7 9.5l1.5-5h1.5l-1.5 5z M11 4.5h1.4l1.6 3.5.6-3.5h1.4l-1.4 5h-1.4l-1.6-3.6-.6 3.6h-1.4z" fill="#FFD700"/>
            </svg>
          </span>
          <div className="payment-body">
            <div className="payment-line">Visa <b>•••• 4242</b></div>
            <div className="payment-sub">Default · expires 09/27</div>
          </div>
          <button className="payment-change">Change</button>
        </div>
      </div>

      <div className="drawer-tax">
        Sales tax calculated at checkout based on your billing address.
      </div>

      <div className="drawer-foot">
        <button className="drawer-cancel" onClick={onCancel}>Cancel</button>
        <button className="drawer-confirm" onClick={() => onAdd(chosen)}>
          Add {chosen.credits.toLocaleString()} credits — ${chosen.price}
        </button>
      </div>
    </div>
  );
}

// ── Project Stage — composes everything per state ───────────────────────
// ── Notice strip (sits at top of canvas, dismissible) ──────────────────
function NoticeStrip({ onDismiss }) {
  return (
    <div className="notice-strip">
      <span className="notice-strip-glyph">
        <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
          <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.3"/>
          <path d="M7 4v3.5M7 9.5v0.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
        </svg>
      </span>
      <div className="notice-strip-body">
        <b>AI is paused.</b> Your renewal charge was declined — Balanced, Best and Fast are unavailable until payment is restored. The rest of the workspace works normally.
      </div>
      <a className="notice-strip-cta" href="topup.html">Update payment →</a>
      <button className="notice-strip-x" onClick={onDismiss} title="Dismiss">
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
          <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      </button>
    </div>
  );
}

function ProjectStage({ state, setStateIdx }) {
  const showDrawer = state.data.drawer;
  const [stripDismissed, setStripDismissed] = React.useState(false);
  React.useEffect(() => { setStripDismissed(false); }, [state.id]);
  const showStrip = state.data.showNoticeStrip && !stripDismissed;
  return (
    <div className="stage-wrap">
      {showStrip && <NoticeStrip onDismiss={() => setStripDismissed(true)}/>}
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
        {!showDrawer ? (
          <AIPopover state={state} setStateIdx={setStateIdx} />
        ) : (
          <TopUpDrawer
            onCancel={() => setStateIdx(3)}
            onAdd={() => setStateIdx(5)}
          />
        )}
      </div>
      {state.data.bottomToast === 'fallback' && (
        <FallbackToast onTopUp={() => setStateIdx(4)} />
      )}
      {state.data.bottomToast === 'success' && <SuccessToast />}
    </div>
  );
}

// ── App ─────────────────────────────────────────────────────────────────
function App() {
  const [stateIdx, setStateIdx] = React.useState(0);
  const state = STATES[stateIdx];

  return (
    <>
      <style>{FLOW_CSS}</style>
      <CanvasShell
        flowName="Credit Depletion"
        workspace="Tesla · Nivedita"
        layers={layersFor(state.id)}
        states={STATES}
        stateIdx={stateIdx}
        setStateIdx={setStateIdx}
        framed={false}
      >
        <ProjectStage state={state} setStateIdx={setStateIdx} />
      </CanvasShell>
    </>
  );
}

const FLOW_CSS = `
  /* ── Stage layout ──────────────────────────────────────────────── */
  .stage-wrap { position: relative; }

  /* ── Notice strip (top of canvas when payment failed) ──────────── */
  .notice-strip {
    display: flex; align-items: center; gap: 12px;
    padding: 10px 14px;
    margin: -16px -16px 28px;
    background: color-mix(in srgb, var(--state-critical) 9%, white);
    border: 1px solid color-mix(in srgb, var(--state-critical) 30%, transparent);
    border-radius: 8px;
    font-size: 12.5px;
    color: var(--noon-text);
    line-height: 1.45;
    box-shadow: 0 4px 14px rgba(220, 38, 38, 0.06);
  }
  .notice-strip-glyph {
    color: var(--state-critical);
    flex-shrink: 0;
    display: inline-flex;
  }
  .notice-strip-body { flex: 1; min-width: 0; }
  .notice-strip-body b { font-weight: 600; }
  .notice-strip-cta {
    appearance: none; border: 0;
    background: var(--state-critical); color: white;
    font: inherit; font-size: 11.5px; font-weight: 600;
    padding: 5px 12px; border-radius: 5px;
    text-decoration: none;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .notice-strip-cta:hover { filter: brightness(0.92); }
  .notice-strip-x {
    appearance: none; border: 0; background: transparent;
    color: var(--noon-text-2); cursor: default;
    width: 22px; height: 22px; border-radius: 5px;
    display: inline-flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .notice-strip-x:hover { background: rgba(0,0,0,0.06); color: var(--noon-text); }

  /* ── AI paused body (replaces conversation when payment failed) ── */
  .ai-paused-badge {
    display: inline-flex; align-items: center; gap: 5px;
    font-family: var(--mono); font-size: 10.5px;
    color: var(--state-critical);
    background: color-mix(in srgb, var(--state-critical) 12%, white);
    padding: 3px 8px; border-radius: 999px;
  }
  .ai-paused-badge .cp-dot { background: var(--state-critical); }
  .ai-paused-body {
    padding: 24px 20px 22px;
    display: flex; flex-direction: column; align-items: center;
    text-align: center;
    gap: 6px;
    background: color-mix(in srgb, var(--state-critical) 4%, white);
  }
  .ai-paused-icon {
    width: 38px; height: 38px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--state-critical) 14%, white);
    color: var(--state-critical);
    display: inline-flex; align-items: center; justify-content: center;
    margin-bottom: 4px;
  }
  .ai-paused-h {
    font-size: 14px; font-weight: 600;
    color: var(--noon-text);
    letter-spacing: -0.005em;
  }
  .ai-paused-p {
    font-size: 12px; line-height: 1.5;
    color: var(--noon-text-2);
    max-width: 32ch;
    text-wrap: pretty;
  }
  .ai-paused-cta {
    margin-top: 6px;
    background: var(--state-critical); color: white;
    font-size: 12px; font-weight: 600;
    padding: 7px 14px; border-radius: 6px;
    text-decoration: none;
  }
  .ai-paused-cta:hover { filter: brightness(0.92); }
  .ai-paused-foot {
    font-family: var(--mono); font-size: 10px;
    color: var(--noon-text-3);
    margin-top: 6px;
  }
  .ai-prompt-blocked input,
  .ai-prompt-blocked .ai-prompt-slash { opacity: 0.55; }
  .ai-prompt-blocked input::placeholder { color: var(--noon-text-3); }
  .stage-row {
    display: flex; align-items: stretch; gap: 56px;
  }

  /* Project selection wrapper (orange dashed around form only) */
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
  .project-glyph {
    width: 8px; height: 8px; background: white; border-radius: 1.5px;
    opacity: 0.85;
  }
  .project-dims {
    position: absolute; bottom: -32px; right: -14px;
    display: inline-flex; align-items: center; gap: 4px;
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-orange);
    background: var(--noon-canvas);
    padding: 2px 6px;
    border-radius: 3px;
    font-variant-numeric: tabular-nums;
  }
  .project-dims-x { color: var(--noon-text-3); }
  .ps-h {
    position: absolute; width: 8px; height: 8px;
    background: var(--noon-orange);
    border: 1.5px solid white;
    box-shadow: 0 0 0 0.5px rgba(0,0,0,0.12);
    border-radius: 2px;
    z-index: 4;
  }
  .ps-h-tl { top: -18px; left: -18px; }
  .ps-h-tr { top: -18px; right: -18px; }
  .ps-h-bl { bottom: -18px; left: -18px; }
  .ps-h-br { bottom: -18px; right: -18px; }

  /* ── Sign-in form (the user's project) ─────────────────────────── */
  .form-card {
    width: 320px;
    background: #0E0E0F;
    color: white;
    border: 1px solid #232325;
    border-radius: 4px;
    padding: 30px 28px 24px;
    display: flex; flex-direction: column; gap: 18px;
    box-shadow: 0 12px 36px rgba(0,0,0,0.45);
    font-family: 'Inter', system-ui, sans-serif;
  }
  .form-eyebrow {
    font-family: var(--mono); font-size: 10px;
    color: rgba(255,255,255,0.4);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    margin-bottom: -8px;
  }
  .form-h {
    font-size: 22px; font-weight: 500;
    letter-spacing: -0.01em; line-height: 1.1;
    color: white;
  }
  .form-p {
    font-size: 13px;
    color: rgba(255,255,255,0.6);
    margin-top: -10px;
    line-height: 1.5;
  }
  .form-p b { color: white; font-weight: 500; }
  .form-field { display: flex; flex-direction: column; gap: 6px; }
  .form-field label {
    font-size: 10.5px;
    color: rgba(255,255,255,0.55);
    font-weight: 500;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .form-input {
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.10);
    border-radius: 3px;
    padding: 10px 12px;
    font-family: var(--mono); font-size: 12px;
    color: white;
  }
  .form-input-secret {
    letter-spacing: 0.2em;
    color: rgba(255,255,255,0.7);
  }
  .form-cta {
    appearance: none; border: 0;
    background: #E82127;
    color: white;
    font: inherit;
    font-weight: 500; font-size: 12px;
    padding: 12px 18px;
    border-radius: 3px;
    cursor: default;
    margin-top: 2px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .form-or {
    display: flex; align-items: center; gap: 10px;
    font-size: 10.5px; color: rgba(255,255,255,0.4);
    margin: 2px 0;
  }
  .form-or-rule { flex: 1; height: 1px; background: rgba(255,255,255,0.12); }
  .form-or-text { font-family: var(--mono); }
  .form-oauth-wrap { position: relative; }
  .form-oauth {
    appearance: none;
    background: white;
    border: 0;
    border-radius: 3px;
    padding: 10px 14px;
    width: 100%;
    font: inherit; font-size: 12.5px; font-weight: 500;
    color: #0E0E0F;
    cursor: default;
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    outline: 1.5px dashed var(--noon-orange);
    outline-offset: 4px;
  }
  .g-glyph {
    display: inline-flex; align-items: center; justify-content: center;
    width: 16px; height: 16px;
    background: white; color: #4285F4;
    border-radius: 999px;
    font-weight: 700; font-size: 11px;
    border: 1.5px solid #4285F4;
  }
  .oauth-handle {
    position: absolute; width: 6px; height: 6px;
    background: var(--noon-orange);
    border: 1px solid white;
    box-shadow: 0 0 0 0.5px rgba(0,0,0,0.12);
    border-radius: 1px;
    z-index: 5;
  }
  .oauth-handle-tl { top: -7px; left: -7px; }
  .oauth-handle-tr { top: -7px; right: -7px; }
  .oauth-handle-bl { bottom: -7px; left: -7px; }
  .oauth-handle-br { bottom: -7px; right: -7px; }
  .form-foot {
    font-size: 11.5px;
    color: rgba(255,255,255,0.55);
    text-align: center;
    margin-top: 2px;
  }
  .form-foot a { color: white; text-decoration: underline; text-underline-offset: 2px; }

  /* ── AI Popover ───────────────────────────────────────────────── */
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
    margin-top: 220px;  /* visually anchored to the OAuth button row */
  }
  /* Connector arrow pointing to the OAuth button */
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
  .ai-name {
    font-size: 13px; font-weight: 600;
    letter-spacing: -0.005em;
  }
  .ai-head-sp { flex: 1; }
  .ai-fallback-badge {
    display: inline-flex; align-items: center; gap: 5px;
    font-family: var(--mono); font-size: 10.5px;
    color: var(--state-fallback);
    background: color-mix(in srgb, var(--state-fallback) 12%, white);
    padding: 3px 8px; border-radius: 999px;
  }
  .ai-fallback-badge .cp-dot { background: var(--state-fallback); }

  /* Credit pill */
  .credit-pill {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 3px 9px; border-radius: 999px;
    font-family: var(--mono); font-size: 10.5px; font-weight: 500;
    background: var(--noon-label-bg);
    color: var(--noon-text-2);
    letter-spacing: 0.01em;
  }
  .credit-pill .cp-dot {
    width: 6px; height: 6px; border-radius: 999px;
    background: var(--state-success);
  }
  .credit-pill-success { background: color-mix(in srgb, var(--state-success) 10%, white); color: var(--state-success); }
  .credit-pill-success .cp-dot { background: var(--state-success); }
  .credit-pill-warning { background: color-mix(in srgb, var(--state-warning) 14%, white); color: var(--state-warning); }
  .credit-pill-warning .cp-dot { background: var(--state-warning); }
  .credit-pill-critical { background: color-mix(in srgb, var(--state-critical) 12%, white); color: var(--state-critical); }
  .credit-pill-critical .cp-dot { background: var(--state-critical); }
  .credit-pill-fallback { background: color-mix(in srgb, var(--state-fallback) 12%, white); color: var(--state-fallback); }
  .credit-pill-fallback .cp-dot { background: var(--state-fallback); }
  .cp-dot.pulse {
    animation: cp-pulse 1.2s cubic-bezier(.4,0,.2,1) infinite;
    box-shadow: 0 0 0 0 currentColor;
  }
  @keyframes cp-pulse {
    0% { box-shadow: 0 0 0 0 currentColor; }
    100% { box-shadow: 0 0 0 6px transparent; }
  }

  /* AI Banner inside the popover — single-line, compact */
  .ai-banner {
    display: flex; align-items: center; gap: 8px;
    padding: 8px 12px;
    border-bottom: 1px solid var(--noon-border);
  }
  .ai-banner-warning { background: color-mix(in srgb, var(--state-warning) 8%, white); }
  .ai-banner-critical { background: color-mix(in srgb, var(--state-critical) 7%, white); }
  .ai-banner-warning .ai-banner-glyph { color: var(--state-warning); }
  .ai-banner-critical .ai-banner-glyph { color: var(--state-critical); }
  .ai-banner-glyph { display: inline-flex; flex-shrink: 0; }
  .ai-banner-body { flex: 1; min-width: 0; font-size: 11.5px; line-height: 1.4; }
  .ai-banner-h { font-weight: 600; letter-spacing: -0.005em; }
  .ai-banner-sep { color: var(--noon-text-3); }
  .ai-banner-p { color: var(--noon-text-2); }
  .ai-banner-actions { display: flex; gap: 4px; flex-shrink: 0; align-self: center; }
  .ai-banner-secondary {
    appearance: none; border: 0; background: transparent;
    font: inherit; font-size: 11.5px; font-weight: 500;
    color: var(--noon-text-2);
    padding: 5px 9px; border-radius: 5px; cursor: default;
  }
  .ai-banner-secondary:hover { background: rgba(0,0,0,0.04); color: var(--noon-text); }
  .ai-banner-primary {
    appearance: none; border: 0;
    background: var(--noon-text);
    color: white;
    font: inherit; font-size: 11.5px; font-weight: 500;
    padding: 5px 12px; border-radius: 999px;
    cursor: default; white-space: nowrap;
  }
  .ai-banner-warning .ai-banner-primary { background: var(--state-warning); }
  .ai-banner-critical .ai-banner-primary { background: var(--state-critical); }

  /* Conversation */
  .ai-conv {
    padding: 14px 14px 4px;
    display: flex; flex-direction: column; gap: 12px;
    flex: 1;
    overflow-y: auto;
    max-height: 280px;
  }
  .ai-msg {
    display: flex; gap: 9px; align-items: flex-start;
    font-size: 12.5px; line-height: 1.45;
  }
  .ai-msg-glyph {
    width: 18px; height: 18px;
    display: inline-flex; align-items: center; justify-content: center;
    flex-shrink: 0;
    background: var(--noon-label-bg); color: var(--noon-text-2);
    font-family: var(--mono); font-weight: 500; font-size: 10px;
    border-radius: 999px;
  }
  .ai-msg-glyph-bot {
    background: var(--noon-orange-10);
    color: var(--noon-orange);
  }
  .ai-msg-body { flex: 1; color: var(--noon-text); min-width: 0; }
  .ai-msg-body code {
    font-family: var(--mono); font-size: 11.5px;
    background: var(--noon-label-bg);
    padding: 1px 5px; border-radius: 3px;
  }
  .ai-msg-quality {
    display: block; margin-top: 4px;
    font-size: 11px; color: var(--state-fallback);
    font-family: var(--mono);
  }

  /* Code snippet preview */
  .ai-snippet {
    margin-top: 10px;
    background: var(--noon-canvas);
    border: 1px solid var(--noon-border);
    border-radius: 8px;
    overflow: hidden;
  }
  .ai-snippet-h {
    display: flex; align-items: center; gap: 8px;
    padding: 7px 10px;
    background: rgba(26,22,16,0.04);
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-2);
    border-bottom: 1px solid var(--noon-border);
  }
  .ai-snippet-tag {
    background: var(--noon-orange-10);
    color: var(--noon-orange);
    padding: 1px 6px; border-radius: 3px;
    text-transform: uppercase; font-weight: 500;
  }
  .ai-snippet-body {
    padding: 8px 10px;
    font-family: var(--mono); font-size: 10.5px;
    line-height: 1.55;
    color: var(--noon-text-2);
  }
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
  .ai-prompt-slash {
    font-family: var(--mono); font-size: 12px;
    color: var(--noon-orange);
    background: var(--noon-orange-10);
    padding: 1px 6px; border-radius: 4px;
  }
  .ai-prompt input {
    flex: 1; appearance: none; border: 0; background: transparent;
    font: inherit; font-size: 12px;
    color: var(--noon-text); outline: none;
  }
  .ai-prompt input::placeholder { color: var(--noon-text-3); }
  .ai-prompt-send {
    appearance: none; border: 0;
    width: 26px; height: 26px;
    background: var(--noon-orange); color: white;
    border-radius: 6px; cursor: default;
    display: inline-flex; align-items: center; justify-content: center;
  }
  .ai-prompt-send:disabled { background: var(--noon-text-3); }

  /* ── Bottom toast (fallback / success) ──────────────────────────── */
  .bottom-toast {
    position: absolute; left: 50%; bottom: -64px;
    transform: translateX(-50%);
    display: flex; align-items: center; gap: 12px;
    background: var(--noon-text);
    color: white;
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
  .bottom-toast-fallback .bt-glyph { background: rgba(234, 88, 12, 0.18); color: var(--state-fallback); }
  .bottom-toast-fallback .bt-glyph .cp-dot { background: var(--state-fallback); width: 8px; height: 8px; border-radius: 999px; }
  .bottom-toast-success { background: var(--state-success); }
  .bottom-toast-success .bt-glyph { background: rgba(255,255,255,0.22); color: white; }
  .bt-body { flex: 1; min-width: 0; }
  .bt-title { font-size: 13px; font-weight: 600; letter-spacing: -0.005em; }
  .bt-p { font-size: 12px; opacity: 0.78; margin-top: 1px; }
  .bt-cta {
    appearance: none; border: 0;
    background: white; color: var(--noon-text);
    font: inherit; font-size: 12px; font-weight: 500;
    padding: 7px 14px; border-radius: 999px;
    cursor: default;
    display: inline-flex; align-items: center; gap: 6px; white-space: nowrap;
    flex-shrink: 0;
  }

  /* ── Top-up drawer ──────────────────────────────────────────────── */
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
  .drawer-head {
    display: flex; align-items: center; justify-content: space-between;
    padding: 16px 18px 6px;
  }
  .drawer-h { font-size: 16px; font-weight: 600; letter-spacing: -0.01em; }
  .drawer-x {
    appearance: none; border: 0; background: transparent;
    width: 26px; height: 26px; border-radius: 6px;
    color: var(--noon-text-2);
    display: inline-flex; align-items: center; justify-content: center;
    cursor: default;
  }
  .drawer-x:hover { background: rgba(0,0,0,0.04); color: var(--noon-text); }
  .drawer-sub {
    font-size: 12.5px; color: var(--noon-text-2);
    padding: 0 18px 14px;
    border-bottom: 1px dashed var(--noon-border);
  }
  .packs {
    display: flex; flex-direction: column; gap: 8px;
    padding: 14px 18px 4px;
  }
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
  .pack-on {
    border-color: var(--noon-orange);
    background: var(--noon-orange-10);
  }
  .pack-l { display: flex; align-items: center; gap: 12px; }
  .pack-radio {
    width: 16px; height: 16px;
    border-radius: 999px;
    border: 1.5px solid var(--noon-border);
    display: inline-flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .pack-on .pack-radio { border-color: var(--noon-orange); }
  .pack-radio-dot {
    width: 7px; height: 7px;
    border-radius: 999px;
    background: var(--noon-orange);
    transform: scale(0);
    transition: transform 140ms cubic-bezier(.3,.7,.4,1);
  }
  .pack-on .pack-radio-dot { transform: scale(1); }
  .pack-credits {
    font-size: 13.5px; font-weight: 500;
    letter-spacing: -0.005em;
    text-align: left;
  }
  .pack-per {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-3);
    margin-top: 2px;
    text-align: left;
  }
  .pack-r { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
  .pack-price {
    font-size: 16px; font-weight: 600;
    letter-spacing: -0.01em;
    font-feature-settings: "tnum";
  }
  .pack-badge {
    font-family: var(--mono); font-size: 9.5px;
    background: var(--noon-orange);
    color: white;
    padding: 1px 6px; border-radius: 3px;
    font-weight: 500;
    white-space: nowrap;
  }

  /* Custom amount option */
  .pack-custom-body { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  .pack-custom-row {
    display: inline-flex; align-items: center; gap: 6px;
  }
  .pack-custom-input {
    appearance: none;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 5px;
    padding: 5px 8px;
    font: inherit;
    font-size: 13px;
    font-weight: 500;
    color: var(--noon-text);
    width: 80px;
    text-align: left;
    font-variant-numeric: tabular-nums;
    outline: none;
  }
  .pack-on .pack-custom-input { border-color: var(--noon-orange); }
  .pack-custom-input::-webkit-inner-spin-button,
  .pack-custom-input::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
  .pack-custom-suffix {
    font-size: 12.5px; color: var(--noon-text-2);
    font-family: 'Inter', sans-serif;
  }

  .drawer-section { padding: 12px 18px 4px; }
  .drawer-section-h {
    font-family: var(--mono); font-size: 10px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.06em;
    margin-bottom: 8px;
  }
  .payment-chip {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 12px;
    background: var(--noon-canvas);
    border: 1px solid var(--noon-border);
    border-radius: 8px;
  }
  .payment-radio {
    width: 14px; height: 14px; border-radius: 999px;
    border: 1.5px solid var(--noon-orange);
    display: inline-flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .payment-radio-dot {
    width: 6px; height: 6px; background: var(--noon-orange); border-radius: 999px;
  }
  .card-glyph { display: inline-flex; flex-shrink: 0; }
  .payment-body { flex: 1; min-width: 0; }
  .payment-line { font-size: 12.5px; font-feature-settings: "tnum"; }
  .payment-line b { font-weight: 600; }
  .payment-sub { font-size: 10.5px; color: var(--noon-text-3); margin-top: 1px; font-family: var(--mono); }
  .payment-change {
    appearance: none; border: 0; background: transparent;
    font: inherit; font-size: 11.5px; font-weight: 500;
    color: var(--noon-text-2);
    padding: 4px 8px; border-radius: 5px;
    cursor: default;
  }
  .payment-change:hover { color: var(--noon-text); background: rgba(0,0,0,0.04); }

  .drawer-tax {
    font-size: 11px; color: var(--noon-text-3);
    padding: 6px 18px 12px;
    line-height: 1.4;
  }

  .drawer-foot {
    display: flex; gap: 8px; justify-content: flex-end;
    padding: 12px 16px 16px;
    border-top: 1px solid var(--noon-border);
    background: var(--noon-canvas);
  }
  .drawer-cancel {
    appearance: none; border: 1px solid var(--noon-border);
    background: transparent;
    color: var(--noon-text);
    font: inherit; font-size: 12.5px; font-weight: 500;
    padding: 8px 16px; border-radius: 8px;
    cursor: default;
  }
  .drawer-cancel:hover { background: var(--noon-white); }
  .drawer-confirm {
    appearance: none; border: 0;
    background: var(--noon-orange);
    color: white;
    font: inherit; font-size: 12.5px; font-weight: 500;
    padding: 8px 16px; border-radius: 8px;
    cursor: default; white-space: nowrap;
  }
  .drawer-confirm:hover { background: #B53E1E; }
`;

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
