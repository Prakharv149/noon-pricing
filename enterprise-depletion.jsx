// enterprise-depletion.jsx — Credit depletion · ENTERPRISE plan variant
// Nivedita @ Tesla on the Enterprise plan. Same 6-state arc as Pro, plus the
// novel resolution: request approval from a lead instead of paying personally.
// Multiple approvers · auto-escalation · escape hatch · Slack glimpse.
// ─────────────────────────────────────────────────────────────────────────

// ── Approvers — diverse availability is the whole point ─────────────────
const APPROVERS = [
  {
    id: 'arjun',  name: 'Arjun Mehta',  initial: 'AM',
    role: 'Design Lead',
    availability: 'available',   // available | away | ooo
    detail: 'Responds in ~5 min',
    recommended: true, recommendedReason: 'Your design lead',
    color: '#C84B27',
  },
  {
    id: 'riya',   name: 'Riya Park',    initial: 'RP',
    role: 'Engineering Lead',
    availability: 'away',
    detail: 'Last seen 2h ago',
    color: '#4A90D9',
  },
  {
    id: 'sam',    name: 'Sam Kim',      initial: 'SK',
    role: 'Sr. Design Manager',
    availability: 'ooo',
    detail: 'Out · back Monday',
    color: '#7A6E50',
  },
];

const PACKS = [
  { credits: 250,  perUnit: 'standard', desc: '~2 days at current speed' },
  { credits: 500,  perUnit: 'standard', popular: true, desc: 'most picked' },
  { credits: 1000, perUnit: 'standard', desc: 'full sprint' },
];

// ── State definitions ───────────────────────────────────────────────────
const STATES = [
  {
    id: 'healthy', label: 'Healthy',
    focusLabel: 'Credit indicator · ambient',
    dims: { w: 760, h: 560 },
    data: { tone: 'success', used: 1840, total: 5000, banner: null, fallback: false, request: null, bottomToast: null },
    notes: [
      {
        title: 'Quiet by default — Enterprise edition',
        body: 'Enterprise seats get 5,000 credits/month. At 37% used we don\'t front-load the meter. The pill is hidden in the AI panel header; Nivedita is mid-iteration on the sign-in form and shouldn\'t feel the meter ticking.',
      },
      {
        title: 'Same baseline as Pro, different resolution path',
        body: 'The escalation cadence (70% → 90% → fallback) is identical to the Pro flow. What changes is what happens at the end: a Request-approval flow that routes spend through an internal approver instead of the designer\'s personal card.',
      },
    ],
  },
  {
    id: 'warning', label: '70% Warning',
    focusLabel: 'Warning banner · request available',
    dims: { w: 760, h: 560 },
    data: { tone: 'warning', used: 3500, total: 5000, banner: 'warning', fallback: false, request: null, bottomToast: null },
    notes: [
      {
        title: 'First mention of the approval route',
        body: 'Amber banner. Primary CTA reads "Request credits" — not "Top up". The wording matters: an enterprise designer thinking "top up" reaches for a personal card; "request" routes them to the approver picker. Secondary is Dismiss; we expect most users to absorb the info and keep going.',
      },
      {
        title: 'Pay personally is buried, not hidden',
        body: 'A small footer link in the request flow says "Need it now? Pay personally → expense later". It\'s present because it has to be (PTO, after-hours), but it\'s never the suggested path. Suggesting personal-pay-and-expense by default destroys the case for enterprise software.',
      },
    ],
  },
  {
    id: 'critical', label: '90% Critical',
    focusLabel: 'Critical banner · persistent',
    dims: { w: 760, h: 560 },
    data: { tone: 'critical', used: 4500, total: 5000, banner: 'critical', fallback: false, request: null, bottomToast: null },
    notes: [
      {
        title: 'Now the request is the only primary action',
        body: 'Red, persistent, no dismiss. Primary CTA: "Request credits". We dropped the secondary because the designer needs to decide one thing — request now, or burn the remaining 500 and ride fallback. Both choices are reasonable; both are one click away.',
      },
      {
        title: 'No reset-date softener like Pro',
        body: 'Pro gets "resets in 12 days" because their monthly allocation is automatic. Enterprise contracts often have org-level resets that don\'t map cleanly to seat resets — saying "resets in N days" creates a false promise. We omit it and let the request flow do the talking.',
      },
    ],
  },
  {
    id: 'fallback', label: 'Fallback active',
    focusLabel: 'Fallback toast · request available',
    dims: { w: 760, h: 560 },
    data: { tone: 'fallback', used: 5000, total: 5000, banner: null, fallback: true, request: null, bottomToast: 'fallback' },
    notes: [
      {
        title: 'Continuity first, request second',
        body: 'Premium models drop to fallback at 14:22; the designer is still working. The bottom toast offers "Request credits to restore" as a quiet arrow link — the same restraint as Pro\'s fallback toast. We don\'t weaponise the moment.',
      },
      {
        title: 'Fallback on Enterprise, like Pro',
        body: 'Enterprise gets the same soft landing as Pro. The hard stop is Free-only. Paid seats — Pro or Enterprise — keep generating, even if at lower fidelity. The promise: you paid us, your work doesn\'t stop.',
      },
    ],
  },
  {
    id: 'request', label: 'Request panel',
    focusLabel: 'Request panel · multiple approvers',
    dims: { w: 760, h: 560 },
    data: { tone: 'fallback', used: 5000, total: 5000, banner: null, fallback: true, request: 'open', bottomToast: null },
    notes: [
      {
        title: 'One pack, one approver, one paragraph',
        body: 'Three fields. Pack (250/500/1000), justification (pre-filled with the current project name — the designer can edit), approver (pick one). The pre-fill matters: a blank "why?" field is a friction point most designers route around by giving up and paying personally. Pre-fill says "we already know what you\'re working on".',
      },
      {
        title: 'Multiple approvers + auto-escalation',
        body: 'Three leads listed; designer picks the most likely yes (recommended row is bolded — your reporting line). A checkbox below: "Also notify others if no response in 5 min". Default on. This kills the single-point-of-failure without nagging multiple people upfront.',
      },
    ],
  },
  {
    id: 'pending', label: 'Pending',
    focusLabel: 'Pending approval · Slack glimpse',
    dims: { w: 760, h: 560 },
    data: { tone: 'fallback', used: 5000, total: 5000, banner: null, fallback: true, request: 'pending', bottomToast: null, requestedAt: '14:38', approver: 'arjun' },
    notes: [
      {
        title: 'What the approver sees — visible to the requester',
        body: 'The Slack message that just landed in Arjun\'s DMs is shown alongside the pending panel. This isn\'t for the designer to act on; it\'s for them to understand the request went somewhere real, with the right context, and a 1-click approve. Designers who can see the loop close trust it.',
      },
      {
        title: 'No app-switch for the approver',
        body: 'The Slack message has [Approve 500 credits] [Decline] [Open in Noon] buttons. 90% of approvals happen inline in Slack — no app context-switch, no login wall. The 10% that need more context (security review, big request, unknown requester) click "Open in Noon" and see the full request page.',
      },
    ],
  },
  {
    id: 'approved', label: 'Approved',
    focusLabel: 'Credits restored · audit trail',
    dims: { w: 760, h: 560 },
    data: { tone: 'success', used: 0, total: 500, banner: null, fallback: false, request: 'approved', bottomToast: 'approved', approver: 'arjun' },
    notes: [
      {
        title: 'Restored from one click in Slack',
        body: 'Arjun clicked Approve. The credit pill flipped to 0/500 (top-up bucket on top of the depleted seat allocation), fallback badge cleared, the prompt input came back online. End-to-end: ~90 seconds from request to back-at-work.',
      },
      {
        title: 'Provenance, automatically',
        body: 'The approved request becomes an audit-log entry: who requested, who approved, when, what justification, what project. Finance can pull a per-quarter report without a forensic Slack search. The org gets accountability for free; the designer gets credits with zero spreadsheet involvement.',
      },
    ],
  },
];

// ── Layers tree per state ───────────────────────────────────────────────
function layersFor(stateId) {
  const focusMap = {
    healthy:  'creditPill',
    warning:  'banner',
    critical: 'banner',
    fallback: 'toast',
    request:  'requestPanel',
    pending:  'slackMock',
    approved: 'toast',
  };
  const focus = focusMap[stateId];
  const rows = [
    { name: '<DesignCanvas>',        depth: 0, kind: 'comp', children: true },
    { name: '<Frame "sign-in.tsx">', depth: 1, kind: 'comp', children: true },
    { name: '<SignInForm />',        depth: 2, kind: 'comp' },
    { name: '<NoonAI>',              depth: 1, kind: 'comp', children: true },
    { name: '<Header>',              depth: 2, kind: 'el',   children: true },
    { name: '<CreditPill />',        depth: 3, kind: 'comp', focused: focus === 'creditPill' },
  ];
  if (stateId === 'warning' || stateId === 'critical') {
    rows.push({ name: '<RequestBanner />', depth: 2, kind: 'comp', focused: focus === 'banner' });
  }
  rows.push(
    { name: '<Conversation />', depth: 2, kind: 'comp' },
    { name: '<PromptInput />',  depth: 2, kind: 'comp' },
  );
  if (stateId === 'fallback' || stateId === 'approved') {
    rows.push({ name: '<Toast />', depth: 1, kind: 'comp', focused: focus === 'toast' });
  }
  if (stateId === 'request') {
    rows.push(
      { name: '<RequestPanel />',  depth: 1, kind: 'comp', focused: true, children: true },
      { name: '<PackPicker />',    depth: 2, kind: 'comp' },
      { name: '<Justification />', depth: 2, kind: 'comp' },
      { name: '<ApproverList />',  depth: 2, kind: 'comp' },
    );
  }
  if (stateId === 'pending') {
    rows.push(
      { name: '<PendingPanel />', depth: 1, kind: 'comp' },
      { name: '<SlackMock />',    depth: 0, kind: 'comp', focused: true, children: true },
      { name: '<SlackMessage />', depth: 1, kind: 'comp' },
      { name: '<SlackActions />', depth: 1, kind: 'comp' },
    );
  }
  return rows;
}

// ── Sign-in form (Tesla dark theme — identical to Pro/Free arcs) ────────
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
    </div>
  );
}

// ── Credit pill — Enterprise variant ────────────────────────────────────
function CreditPill({ tone, used, total, fallback, topUp }) {
  const remaining = total - used;
  let label;
  if (topUp)              label = `+${total} top-up`;
  else if (fallback)      label = 'Fallback';
  else if (tone === 'warning' || tone === 'critical') label = `${remaining} remaining`;
  else                    label = `${remaining.toLocaleString()} / ${total.toLocaleString()}`;

  return (
    <div className={'credit-pill credit-pill-' + tone}>
      <span className={'cp-dot ' + (tone === 'critical' ? 'pulse' : '')}></span>
      <span className="cp-text">{label}</span>
    </div>
  );
}

// ── Request banner inside AI popover ────────────────────────────────────
function RequestBanner({ tone, title, body, onRequest, onDismiss }) {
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
        {body && <span className="ai-banner-p">{body}</span>}
      </div>
      <div className="ai-banner-actions">
        {onDismiss && <button className="ai-banner-secondary" onClick={onDismiss}>Dismiss</button>}
        <button className="ai-banner-primary" onClick={onRequest}>Request credits</button>
      </div>
    </div>
  );
}

// ── AI Popover ──────────────────────────────────────────────────────────
function AIPopover({ state, setStateIdx }) {
  const { tone, used, total, banner, fallback } = state.data;

  return (
    <div className="ai-popover" data-fallback={fallback ? '1' : '0'}>
      <span className="ai-anchor"></span>
      <div className="ai-head">
        <span className="ai-mark">
          <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
            <path d="M7 1L8.5 5.5L13 7L8.5 8.5L7 13L5.5 8.5L1 7L5.5 5.5z" fill="currentColor"/>
          </svg>
        </span>
        <span className="ai-name">Noon AI</span>
        {fallback && (
          <span className="ai-fallback-badge">
            <span className="cp-dot"></span> Fallback
          </span>
        )}
        <span className="ai-head-sp"></span>
        {state.id !== 'healthy' && (
          <CreditPill tone={tone} used={used} total={total} fallback={fallback}
                      topUp={state.id === 'approved'}/>
        )}
      </div>

      {banner === 'warning' && (
        <RequestBanner
          tone="warning"
          title="500 credits remaining this month"
          body="Request more from a lead — keeps you on Best-quality output"
          onRequest={() => setStateIdx(4)}
          onDismiss={() => {}}/>
      )}
      {banner === 'critical' && (
        <RequestBanner
          tone="critical"
          title="500 credits remaining"
          body="Premium pauses when you hit zero"
          onRequest={() => setStateIdx(4)}/>
      )}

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
              <>Added <code>OAuthButton.tsx</code>. <span className="ai-msg-quality">⓵ Fallback model.</span></>
            ) : (
              <>Added <code>OAuthButton.tsx</code> with the brand mark, brand-colored ring on focus, and shadow token <code>shadow-sm</code>.</>
            )}
          </div>
        </div>
      </div>

      <div className={'ai-prompt ' + (fallback ? 'ai-prompt-faded' : '')}>
        <span className="ai-prompt-slash">/</span>
        <input type="text" placeholder="Ask Noon to refine, redesign, generate…" readOnly/>
        <button className="ai-prompt-send" disabled={fallback}>
          <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
            <path d="M2 7l10-5-3 12-2-5-5-2z" fill="currentColor"/>
          </svg>
        </button>
      </div>
    </div>
  );
}

// ── Request Panel (state 5) ─────────────────────────────────────────────
function RequestPanel({ onCancel, onSubmit }) {
  const [picked, setPicked] = React.useState(500);
  const [approverId, setApproverId] = React.useState('arjun');
  const [escalate, setEscalate] = React.useState(true);
  const [justification, setJustification] = React.useState('Iterating on sign-in for Tesla Cloud account opening');

  return (
    <div className="req-panel">
      <div className="req-head">
        <div>
          <div className="req-eyebrow">Spend goes through your org</div>
          <div className="req-h">Request AI credits</div>
        </div>
        <button className="req-x" onClick={onCancel}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

      <div className="req-section">
        <div className="req-section-h">Pack</div>
        <div className="req-packs">
          {PACKS.map(p => (
            <button key={p.credits}
                    className={'req-pack ' + (p.credits === picked ? 'on' : '')}
                    onClick={() => setPicked(p.credits)}>
              <span className="req-pack-radio"><span className="req-pack-radio-dot"></span></span>
              <div className="req-pack-body">
                <div className="req-pack-credits">{p.credits.toLocaleString()} credits</div>
                <div className="req-pack-desc">{p.desc}</div>
              </div>
              {p.popular && <span className="req-pack-badge">Most picked</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="req-section">
        <div className="req-section-h">Why? <span className="req-section-tail">Helps the approver decide quickly</span></div>
        <textarea
          className="req-textarea"
          value={justification}
          onChange={(e) => setJustification(e.target.value)}
          rows={2}/>
      </div>

      <div className="req-section">
        <div className="req-section-h">Send to</div>
        <div className="req-approvers">
          {APPROVERS.map(a => (
            <button key={a.id}
                    className={'req-approver ' + (a.id === approverId ? 'on' : '') + ' avail-' + a.availability}
                    onClick={() => setApproverId(a.id)}>
              <span className="req-pack-radio"><span className="req-pack-radio-dot"></span></span>
              <span className="req-approver-avatar" style={{ background: a.color }}>{a.initial}</span>
              <div className="req-approver-body">
                <div className="req-approver-name">
                  {a.name}
                  {a.recommended && <span className="req-rec-chip">{a.recommendedReason}</span>}
                </div>
                <div className="req-approver-meta">
                  <span className={'req-avail-dot avail-' + a.availability}></span>
                  <span>{a.role} · {a.detail}</span>
                </div>
              </div>
            </button>
          ))}
        </div>

        <label className="req-escalate">
          <input type="checkbox"
                 checked={escalate}
                 onChange={(e) => setEscalate(e.target.checked)}/>
          <span>Also notify others if no response in <b>5 min</b></span>
        </label>
      </div>

      <div className="req-foot">
        <button className="req-cancel" onClick={onCancel}>Cancel</button>
        <button className="req-confirm" onClick={() => onSubmit({ picked, approverId, escalate })}>
          Send request →
        </button>
      </div>

      <div className="req-escape">
        Need credits right now?
        <a href="checkout.html?item=topup-500">Pay personally — expense later →</a>
      </div>
    </div>
  );
}

// ── Pending status panel (replaces AI popover in pending state) ─────────
function PendingPanel({ approverId, requestedAt, onCancel }) {
  const approver = APPROVERS.find(a => a.id === approverId) || APPROVERS[0];
  return (
    <div className="pend-panel">
      <span className="ai-anchor"></span>
      <div className="pend-head">
        <span className="pend-clock">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.3"/>
            <path d="M7 4v3.2l2.2 1.2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
          </svg>
        </span>
        <div>
          <div className="pend-h">Request pending</div>
          <div className="pend-sub">Sent {requestedAt} · {Math.floor(Math.random() * 30 + 15)}s ago</div>
        </div>
      </div>

      <div className="pend-row">
        <span className="pend-row-l">Pack</span>
        <span className="pend-row-r" style={{ whiteSpace: 'nowrap' }}><b>500 credits</b></span>
      </div>
      <div className="pend-row">
        <span className="pend-row-l">Approver</span>
        <span className="pend-row-r">
          <span className="pend-avatar" style={{ background: approver.color }}>{approver.initial}</span>
          <b>{approver.name}</b>
          <span className="pend-role" style={{ whiteSpace: 'nowrap' }}>· {approver.role}</span>
        </span>
      </div>
      <div className="pend-row">
        <span className="pend-row-l">ETA</span>
        <span className="pend-row-r" style={{ whiteSpace: 'nowrap' }}><b>~5 min</b></span>
      </div>
      <div className="pend-row">
        <span className="pend-row-l">If no reply</span>
        <span className="pend-row-r">Auto-notify R. Park & S. Kim in 5 min</span>
      </div>

      <div className="pend-foot">
        <button className="pend-cancel" onClick={onCancel}>Cancel request</button>
        <a className="pend-escape" href="checkout.html?item=topup-500">Pay personally instead →</a>
      </div>
    </div>
  );
}

// ── Slack mock — what the approver sees ────────────────────────────────
function SlackMock({ approverId, approved, onApprove }) {
  const approver = APPROVERS.find(a => a.id === approverId) || APPROVERS[0];
  return (
    <div className={'slack-mock' + (approved ? ' slack-approved' : '')}>
      <div className="slack-label">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
          <path d="M5 14a2 2 0 1 1 4 0v4a2 2 0 1 1-4 0v-4z" fill="#4A154B"/>
          <path d="M14 19a2 2 0 1 1 0-4h4a2 2 0 1 1 0 4h-4z" fill="#4A154B"/>
          <path d="M19 10a2 2 0 1 1-4 0V6a2 2 0 1 1 4 0v4z" fill="#4A154B"/>
          <path d="M10 5a2 2 0 1 1 0 4H6a2 2 0 1 1 0-4h4z" fill="#4A154B"/>
        </svg>
        Approver's Slack — what <b>{approver.name}</b> sees
      </div>

      <div className="slack-window">
        <div className="slack-tb">
          <div className="slack-tb-l">
            <span className="slack-ws">Tesla Design Org</span>
            <span className="slack-tb-sep">›</span>
            <span className="slack-channel">Noon AI</span>
          </div>
          <div className="slack-tb-r">
            <span className="slack-bell"></span>
          </div>
        </div>

        <div className="slack-msg">
          <div className="slack-msg-l">
            <span className="slack-bot-av">
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                <path d="M7 1L8.5 5.5L13 7L8.5 8.5L7 13L5.5 8.5L1 7L5.5 5.5z" fill="#C84B27"/>
              </svg>
            </span>
          </div>
          <div className="slack-msg-r">
            <div className="slack-msg-h">
              <b>Noon AI</b>
              <span className="slack-app-chip">APP</span>
              <span className="slack-time">2:38 PM</span>
            </div>
            <div className="slack-msg-text">
              <b>Nivedita Rao</b> is requesting <b>500 AI credits</b>.
            </div>

            <div className="slack-card">
              <div className="slack-card-row">
                <span className="slack-card-k">Project</span>
                <span className="slack-card-v">sign-in.tsx · Tesla Cloud</span>
              </div>
              <div className="slack-card-row">
                <span className="slack-card-k">Justification</span>
                <span className="slack-card-v">Iterating on sign-in for Tesla Cloud account opening</span>
              </div>
              <div className="slack-card-row">
                <span className="slack-card-k">Current usage</span>
                <span className="slack-card-v">5,000 / 5,000 this month · on fallback</span>
              </div>
              <div className="slack-card-row">
                <span className="slack-card-k">Cost to org</span>
                <span className="slack-card-v">$20 · billed to next invoice</span>
              </div>
            </div>

            {!approved ? (
              <div className="slack-actions">
                <button className="slack-approve" onClick={onApprove}>
                  ✓ Approve 500 credits
                </button>
                <button className="slack-decline">Decline</button>
                <button className="slack-open">Open in Noon ↗</button>
              </div>
            ) : (
              <div className="slack-approved-row">
                <span className="slack-check">✓</span>
                You approved this · added to Nivedita's seat
                <span className="slack-approved-time">· just now</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Bottom toasts ──────────────────────────────────────────────────────
function FallbackToast({ onRequest }) {
  return (
    <div className="bottom-toast bottom-toast-fallback">
      <span className="bt-glyph"><span className="cp-dot"></span></span>
      <div className="bt-body">
        <div className="bt-title">Premium credits exhausted · Fallback active</div>
        <div className="bt-p">Responses may be less precise. Request more from a lead to restore.</div>
      </div>
      <button className="bt-cta" onClick={onRequest}>
        Request credits
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
          <path d="M3 6h6M7 4l2 2-2 2" stroke="currentColor" strokeWidth="1.4"
                strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
    </div>
  );
}

function ApprovedToast({ approverId }) {
  const approver = APPROVERS.find(a => a.id === approverId) || APPROVERS[0];
  return (
    <div className="bottom-toast bottom-toast-success">
      <span className="bt-glyph">
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
          <path d="M3 6.4l2.4 2.4L9.5 3.6" stroke="currentColor"
                strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </span>
      <div className="bt-body">
        <div className="bt-title">{approver.name} approved 500 credits</div>
        <div className="bt-p">Added to your seat · billed to your next org invoice · Balanced &amp; Best are back online.</div>
      </div>
    </div>
  );
}

// ── Project stage — composes everything per state ──────────────────────
function ProjectStage({ state, setStateIdx }) {
  const showRequestPanel = state.data.request === 'open';
  const showPending      = state.data.request === 'pending';
  const showApproved     = state.data.request === 'approved';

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

        {showRequestPanel ? (
          <RequestPanel
            onCancel={() => setStateIdx(3)}
            onSubmit={() => setStateIdx(5)}/>
        ) : showPending || showApproved ? (
          <PendingPanel
            approverId={state.data.approver}
            requestedAt={state.data.requestedAt || '14:38'}
            onCancel={() => setStateIdx(3)}/>
        ) : (
          <AIPopover state={state} setStateIdx={setStateIdx}/>
        )}

        {(showPending || showApproved) && (
          <SlackMock
            approverId={state.data.approver}
            approved={showApproved}
            onApprove={() => setStateIdx(6)}/>
        )}
      </div>

      {state.data.bottomToast === 'fallback' && (
        <FallbackToast onRequest={() => setStateIdx(4)}/>
      )}
      {state.data.bottomToast === 'approved' && (
        <ApprovedToast approverId={state.data.approver}/>
      )}
    </div>
  );
}

// ── App ────────────────────────────────────────────────────────────────
function App() {
  const [stateIdx, setStateIdx] = React.useState(0);
  const state = STATES[stateIdx];

  return (
    <>
      <style>{FLOW_CSS}</style>
      <CanvasShell
        flowName="Credit Depletion · Enterprise"
        workspace="Tesla Enterprise · Nivedita"
        layers={layersFor(state.id)}
        states={STATES}
        stateIdx={stateIdx}
        setStateIdx={setStateIdx}
        framed={false}>
        <ProjectStage state={state} setStateIdx={setStateIdx}/>
      </CanvasShell>
    </>
  );
}

const FLOW_CSS = `
  .stage-wrap { position: relative; }
  .stage-row { display: flex; align-items: flex-start; gap: 32px; }

  /* Project selection (sign-in dashed frame) — same as Pro/Free */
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
    border-radius: 2px; z-index: 4;
  }
  .ps-h-tl { top: -18px; left: -18px; }
  .ps-h-tr { top: -18px; right: -18px; }
  .ps-h-bl { bottom: -18px; left: -18px; }
  .ps-h-br { bottom: -18px; right: -18px; }

  /* Sign-in form (Tesla dark theme) */
  .form-card {
    width: 320px;
    background: #0E0E0F; color: white;
    border: 1px solid #232325;
    border-radius: 4px;
    padding: 30px 28px 24px;
    display: flex; flex-direction: column; gap: 18px;
    box-shadow: 0 12px 36px rgba(0,0,0,0.45);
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
    letter-spacing: 0.04em; font-weight: 500;
  }
  .ai-plan-ent { background: rgba(74,144,217,0.16); color: var(--noon-ruler); }
  .ai-fallback-badge {
    display: inline-flex; align-items: center; gap: 5px;
    font-family: var(--mono); font-size: 10px;
    color: var(--state-fallback);
    background: color-mix(in srgb, var(--state-fallback) 12%, white);
    padding: 2px 7px; border-radius: 999px;
  }
  .ai-fallback-badge .cp-dot { background: var(--state-fallback); }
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
  @keyframes cp-pulse { 0% { box-shadow: 0 0 0 0 currentColor; } 100% { box-shadow: 0 0 0 6px transparent; } }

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
  .ai-banner-h { font-weight: 600; font-size: 12px; color: var(--noon-text); }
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
    flex: 1; overflow-y: auto; max-height: 220px;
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
  .ai-msg-body { flex: 1; color: var(--noon-text); min-width: 0; }
  .ai-msg-body code { font-family: var(--mono); font-size: 11.5px; background: var(--noon-label-bg); padding: 1px 5px; border-radius: 3px; }
  .ai-msg-quality { display: block; margin-top: 4px; font-size: 11px; color: var(--state-fallback); font-family: var(--mono); }

  /* Prompt */
  .ai-prompt {
    display: flex; align-items: center; gap: 8px;
    padding: 9px 12px;
    border-top: 1px solid var(--noon-border);
    background: var(--noon-canvas);
  }
  .ai-prompt-faded { opacity: 0.7; }
  .ai-prompt-slash { font-family: var(--mono); font-size: 12px; color: var(--noon-orange); background: var(--noon-orange-10); padding: 1px 6px; border-radius: 4px; }
  .ai-prompt input { flex: 1; appearance: none; border: 0; background: transparent; font: inherit; font-size: 12px; color: var(--noon-text); outline: none; }
  .ai-prompt input::placeholder { color: var(--noon-text-3); }
  .ai-prompt-send { appearance: none; border: 0; width: 26px; height: 26px; background: var(--noon-orange); color: white; border-radius: 6px; cursor: default; display: inline-flex; align-items: center; justify-content: center; }
  .ai-prompt-send:disabled { background: var(--noon-text-3); }

  /* Bottom toast */
  .bottom-toast {
    position: absolute; left: 50%; bottom: -64px;
    transform: translateX(-50%);
    display: flex; align-items: center; gap: 12px;
    background: var(--noon-text); color: white;
    border-radius: 12px;
    padding: 12px 16px;
    box-shadow: 0 16px 44px rgba(26,22,16,0.22);
    max-width: 720px; z-index: 20;
  }
  .bt-glyph {
    width: 22px; height: 22px; border-radius: 999px;
    display: inline-flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .bottom-toast-fallback .bt-glyph { background: rgba(234, 88, 12, 0.18); color: var(--state-fallback); }
  .bottom-toast-fallback .bt-glyph .cp-dot { background: var(--state-fallback); width: 8px; height: 8px; border-radius: 999px; }
  .bottom-toast-success { background: var(--state-success); }
  .bottom-toast-success .bt-glyph { background: rgba(255,255,255,0.22); color: white; }
  .bt-body { flex: 1; min-width: 0; }
  .bt-title { font-size: 13px; font-weight: 600; }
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

  /* ── REQUEST PANEL ───────────────────────────────────────────── */
  .req-panel {
    width: 380px;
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
  .req-head {
    display: flex; align-items: flex-start; justify-content: space-between;
    padding: 16px 18px 12px;
  }
  .req-eyebrow {
    font-family: var(--mono); font-size: 10px;
    color: var(--noon-ruler);
    text-transform: uppercase; letter-spacing: 0.06em;
    font-weight: 500;
    margin-bottom: 4px;
  }
  .req-h { font-size: 16px; font-weight: 600; letter-spacing: -0.01em; }
  .req-x {
    appearance: none; border: 0; background: transparent;
    width: 26px; height: 26px; border-radius: 6px;
    color: var(--noon-text-2);
    display: inline-flex; align-items: center; justify-content: center;
    cursor: default;
  }
  .req-x:hover { background: rgba(0,0,0,0.04); color: var(--noon-text); }
  .req-section { padding: 4px 18px 14px; }
  .req-section-h {
    font-family: var(--mono); font-size: 10px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.06em;
    margin-bottom: 8px;
    display: flex; align-items: baseline; gap: 6px;
  }
  .req-section-tail {
    color: var(--noon-text-3);
    text-transform: none; letter-spacing: 0;
    font-size: 10px; font-weight: 400;
  }

  /* Packs */
  .req-packs { display: flex; flex-direction: column; gap: 6px; }
  .req-pack {
    appearance: none;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 8px;
    padding: 9px 12px;
    font: inherit; cursor: default;
    display: flex; align-items: center; gap: 10px;
    transition: border-color 120ms, background 120ms;
  }
  .req-pack:hover { border-color: var(--noon-text-3); }
  .req-pack.on { border-color: var(--noon-orange); background: var(--noon-orange-10); }
  .req-pack-radio {
    width: 14px; height: 14px; border-radius: 999px;
    border: 1.5px solid var(--noon-border);
    display: inline-flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .req-pack.on .req-pack-radio,
  .req-approver.on .req-pack-radio { border-color: var(--noon-orange); }
  .req-pack-radio-dot {
    width: 6px; height: 6px; border-radius: 999px;
    background: var(--noon-orange);
    transform: scale(0);
    transition: transform 140ms cubic-bezier(.3,.7,.4,1);
  }
  .req-pack.on .req-pack-radio-dot,
  .req-approver.on .req-pack-radio-dot { transform: scale(1); }
  .req-pack-body { flex: 1; display: flex; flex-direction: column; gap: 1px; min-width: 0; }
  .req-pack-credits { font-size: 13px; font-weight: 500; text-align: left; }
  .req-pack-desc { font-family: var(--mono); font-size: 10px; color: var(--noon-text-3); text-align: left; }
  .req-pack-badge {
    font-family: var(--mono); font-size: 9.5px;
    background: var(--noon-orange); color: white;
    padding: 1px 6px; border-radius: 3px;
    font-weight: 500; white-space: nowrap;
  }

  /* Textarea */
  .req-textarea {
    appearance: none;
    background: var(--noon-canvas);
    border: 1px solid var(--noon-border);
    border-radius: 6px;
    padding: 8px 10px;
    width: 100%;
    font-family: 'Inter', sans-serif;
    font-size: 12px; line-height: 1.4;
    color: var(--noon-text);
    resize: none; outline: none;
    transition: border-color 120ms, background 120ms;
  }
  .req-textarea:focus { border-color: var(--noon-orange); background: var(--noon-white); }

  /* Approvers */
  .req-approvers { display: flex; flex-direction: column; gap: 4px; }
  .req-approver {
    appearance: none;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 8px;
    padding: 8px 10px;
    font: inherit; cursor: default;
    display: flex; align-items: center; gap: 10px;
    transition: border-color 120ms, background 120ms;
  }
  .req-approver:hover { border-color: var(--noon-text-3); }
  .req-approver.on { border-color: var(--noon-orange); background: var(--noon-orange-10); }
  .req-approver.avail-ooo { opacity: 0.62; }
  .req-approver-avatar {
    width: 24px; height: 24px; border-radius: 999px;
    color: white; font-family: var(--mono); font-size: 9.5px; font-weight: 600;
    display: inline-flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .req-approver-body { flex: 1; display: flex; flex-direction: column; gap: 1px; min-width: 0; text-align: left; }
  .req-approver-name {
    font-size: 12.5px; font-weight: 500;
    display: inline-flex; align-items: center; gap: 6px;
  }
  .req-rec-chip {
    font-family: var(--mono); font-size: 9.5px;
    background: var(--noon-orange-10); color: var(--noon-orange);
    padding: 1px 6px; border-radius: 3px;
    text-transform: uppercase; letter-spacing: 0.04em; font-weight: 500;
  }
  .req-approver-meta {
    font-family: var(--mono); font-size: 10px;
    color: var(--noon-text-2);
    display: inline-flex; align-items: center; gap: 6px;
  }
  .req-avail-dot {
    width: 6px; height: 6px; border-radius: 999px;
    background: var(--state-success);
    flex-shrink: 0;
  }
  .req-avail-dot.avail-away { background: var(--state-warning); }
  .req-avail-dot.avail-ooo  { background: var(--noon-text-3); }

  /* Escalate checkbox */
  .req-escalate {
    display: flex; align-items: center; gap: 8px;
    margin: 10px 0 0;
    padding: 8px 10px;
    background: var(--noon-canvas);
    border-radius: 6px;
    font-size: 11.5px;
    color: var(--noon-text);
    cursor: default;
  }
  .req-escalate input { accent-color: var(--noon-orange); }
  .req-escalate b { font-weight: 600; }

  /* Foot */
  .req-foot {
    display: flex; gap: 8px; justify-content: flex-end;
    padding: 12px 16px 12px;
    border-top: 1px solid var(--noon-border);
    background: var(--noon-canvas);
  }
  .req-cancel {
    appearance: none; border: 1px solid var(--noon-border);
    background: transparent;
    color: var(--noon-text);
    font: inherit; font-size: 12.5px; font-weight: 500;
    padding: 7px 14px; border-radius: 8px;
    cursor: default;
  }
  .req-cancel:hover { background: var(--noon-white); }
  .req-confirm {
    appearance: none; border: 0;
    background: var(--noon-orange); color: white;
    font: inherit; font-size: 12.5px; font-weight: 500;
    padding: 7px 14px; border-radius: 8px;
    cursor: default;
  }
  .req-confirm:hover { background: #B53E1E; }

  /* Escape hatch */
  .req-escape {
    padding: 8px 16px 14px;
    font-size: 10.5px; color: var(--noon-text-3);
    background: var(--noon-canvas);
    text-align: center;
    line-height: 1.4;
  }
  .req-escape a {
    color: var(--noon-text-2);
    text-decoration: underline; text-underline-offset: 2px;
    margin-left: 4px;
  }
  .req-escape a:hover { color: var(--noon-orange); }

  /* ── PENDING PANEL ───────────────────────────────────────────── */
  .pend-panel {
    width: 320px;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 14px;
    box-shadow: 0 16px 44px rgba(26,22,16,0.10);
    align-self: flex-start;
    margin-top: 180px;
    position: relative;
    overflow: hidden;
  }
  .pend-head {
    display: flex; align-items: center; gap: 12px;
    padding: 16px 18px 14px;
    border-bottom: 1px solid var(--noon-border);
    background: color-mix(in srgb, var(--state-fallback) 6%, white);
  }
  .pend-clock {
    width: 32px; height: 32px; border-radius: 999px;
    background: color-mix(in srgb, var(--state-fallback) 14%, white);
    color: var(--state-fallback);
    display: inline-flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .pend-h { font-size: 14px; font-weight: 600; letter-spacing: -0.005em; }
  .pend-sub {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-2); margin-top: 2px;
  }
  .pend-row {
    display: flex; align-items: flex-start; justify-content: space-between;
    padding: 10px 16px;
    font-size: 11.5px;
    border-bottom: 1px solid var(--noon-border);
    gap: 10px;
  }
  .pend-row:last-of-type { border-bottom: 0; }
  .pend-row-l {
    font-family: var(--mono); font-size: 10px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.06em;
    flex-shrink: 0; white-space: nowrap;
  }
  .pend-row-r {
    color: var(--noon-text);
    display: inline-flex; align-items: center; gap: 5px;
    text-align: right;
    flex-wrap: wrap; justify-content: flex-end;
  }
  .pend-row-r b { font-weight: 600; }
  .pend-avatar {
    width: 18px; height: 18px; border-radius: 999px;
    color: white; font-family: var(--mono); font-size: 8.5px; font-weight: 600;
    display: inline-flex; align-items: center; justify-content: center;
  }
  .pend-role { color: var(--noon-text-2); }
  .pend-foot {
    padding: 12px 16px;
    background: var(--noon-canvas);
    display: flex; align-items: center; justify-content: space-between;
    gap: 8px;
    border-top: 1px solid var(--noon-border);
    flex-wrap: wrap;
  }
  .pend-cancel, .pend-escape { white-space: nowrap; }
  .pend-cancel {
    appearance: none; border: 1px solid var(--noon-border);
    background: transparent;
    color: var(--noon-text);
    font: inherit; font-size: 11.5px; font-weight: 500;
    padding: 6px 12px; border-radius: 6px;
    cursor: default;
  }
  .pend-escape {
    font-size: 11px; color: var(--noon-text-2);
    text-decoration: underline; text-underline-offset: 2px;
  }
  .pend-escape:hover { color: var(--noon-orange); }

  /* ── SLACK MOCK ──────────────────────────────────────────────── */
  .slack-mock {
    width: 300px;
    align-self: flex-start;
    margin-top: 120px;
    display: flex; flex-direction: column; gap: 8px;
    position: relative;
    animation: slack-in 360ms cubic-bezier(.3,.7,.4,1);
  }
  @keyframes slack-in {
    from { opacity: 0; transform: translateX(20px); }
    to   { opacity: 1; transform: translateX(0); }
  }
  .slack-label {
    display: inline-flex; align-items: center; gap: 6px;
    font-family: var(--mono); font-size: 10px;
    color: var(--noon-text-2);
    letter-spacing: 0.04em;
    background: var(--noon-canvas);
    padding: 4px 8px; border-radius: 4px;
    align-self: flex-start;
    border: 1px dashed var(--noon-border);
    white-space: nowrap;
  }
  .slack-label b { color: var(--noon-text); font-weight: 600; }

  .slack-window {
    background: white;
    border: 1px solid #DDD;
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 12px 36px rgba(0,0,0,0.08);
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  }
  .slack-tb {
    background: #350D36;
    color: white;
    padding: 8px 12px;
    display: flex; align-items: center; justify-content: space-between;
    font-size: 11.5px;
  }
  .slack-tb-l { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; min-width: 0; overflow: hidden; }
  .slack-ws { font-weight: 600; }
  .slack-tb-sep { color: rgba(255,255,255,0.5); }
  .slack-channel { color: rgba(255,255,255,0.82); }
  .slack-bell {
    width: 12px; height: 12px;
    border: 1.5px solid rgba(255,255,255,0.5);
    border-radius: 2px;
  }

  .slack-msg {
    padding: 12px 14px 14px;
    display: flex; gap: 10px; align-items: flex-start;
    font-size: 12px;
  }
  .slack-msg-l { flex-shrink: 0; }
  .slack-bot-av {
    width: 32px; height: 32px;
    border-radius: 5px;
    background: var(--noon-canvas);
    border: 1px solid var(--noon-border);
    display: inline-flex; align-items: center; justify-content: center;
  }
  .slack-msg-r { flex: 1; min-width: 0; }
  .slack-msg-h {
    display: inline-flex; align-items: baseline; gap: 6px;
    margin-bottom: 4px;
  }
  .slack-msg-h b { color: #1D1C1D; font-weight: 700; font-size: 13px; }
  .slack-app-chip {
    background: #E8E8E8; color: #696969;
    font-size: 9px; font-weight: 600;
    padding: 1px 4px; border-radius: 2px;
    letter-spacing: 0.02em;
  }
  .slack-time {
    font-size: 10.5px; color: #696969;
    white-space: nowrap;
  }
  .slack-msg-text {
    color: #1D1C1D; line-height: 1.45;
    margin-bottom: 8px;
  }
  .slack-msg-text b { font-weight: 700; }

  /* Slack card (the rich attachment) */
  .slack-card {
    border-left: 3px solid #C84B27;
    padding: 8px 10px;
    background: #FAFAFA;
    border-radius: 0 4px 4px 0;
    display: flex; flex-direction: column; gap: 4px;
    margin-bottom: 8px;
  }
  .slack-card-row {
    display: grid;
    grid-template-columns: 88px 1fr;
    gap: 8px;
    font-size: 11px;
    line-height: 1.4;
  }
  .slack-card-k { color: #696969; font-weight: 500; }
  .slack-card-v { color: #1D1C1D; text-wrap: pretty; }

  .slack-actions {
    display: flex; gap: 6px; flex-wrap: wrap;
  }
  .slack-approve {
    appearance: none; border: 1px solid #007a5a;
    background: #007a5a;
    color: white;
    font: inherit; font-size: 11px; font-weight: 600;
    padding: 6px 10px; border-radius: 4px;
    cursor: default;
    white-space: nowrap;
  }
  .slack-approve:hover { background: #148567; }
  .slack-decline,
  .slack-open {
    appearance: none; border: 1px solid #DDD;
    background: white;
    color: #1D1C1D;
    font: inherit; font-size: 11px; font-weight: 600;
    padding: 6px 10px; border-radius: 4px;
    cursor: default;
    white-space: nowrap;
  }
  .slack-decline:hover,
  .slack-open:hover { background: #F8F8F8; }

  .slack-approved-row {
    display: inline-flex; align-items: center; gap: 6px;
    font-size: 11.5px;
    color: #007a5a;
    background: rgba(0,122,90,0.08);
    padding: 6px 10px; border-radius: 4px;
    font-weight: 500;
  }
  .slack-check {
    width: 14px; height: 14px;
    background: #007a5a; color: white;
    border-radius: 999px;
    display: inline-flex; align-items: center; justify-content: center;
    font-size: 9px; font-weight: 700;
  }
  .slack-approved-time { color: #696969; font-weight: 400; }
`;

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
