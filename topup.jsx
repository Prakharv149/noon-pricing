// topup.jsx — Credit Top-Up & Auto Top-Up
// Single component, 6 state variants. Used standalone here, and surfaced
// inline inside the depletion arcs' drawers.
// ─────────────────────────────────────────────────────────────────────────

// ── Package ladder ──────────────────────────────────────────────────────
const PACKAGES = [
  { id: 'starter',  name: 'Starter',  price: 10,  credits: 120  },
  { id: 'standard', name: 'Standard', price: 25,  credits: 350,  popular: true },
  { id: 'pro',      name: 'Pro',      price: 60,  credits: 900  },
  { id: 'studio',   name: 'Studio',   price: 100, credits: 1600, bestValue: true },
];

// Annual subscribers get 15% off
const ANNUAL_DISCOUNT = 0.15;

// Burn rate (credits / week) — used to compute "lasts ~Y weeks". Real product
// would compute from history; here we hard-code a plausible Pro rate.
const BURN_RATE_PER_WEEK = 175;

function weeksFor(credits) {
  return Math.max(1, Math.round(credits / BURN_RATE_PER_WEEK));
}

// ── States (canvas-shell timeline) ──────────────────────────────────────
const STATES = [
  {
    id: 'failed-card',
    label: 'Card failed',
    focusLabel: 'Card declined · inline error',
    dims: { w: 680, h: 740 },
    data: {
      annual: false,
      lowBalance: 42,
      preSelectedPkg: 'standard',
      autoExpanded: false,
      autoExisting: null,
      capReached: false,
      role: 'pro',
      title: 'Top up AI credits',
      paymentError: {
        message: 'Card ending 4242 was declined.',
        detail: 'Update your payment method to complete this top-up.',
      },
    },
    notes: [
      {
        title: 'Stay on the modal, keep the selection',
        body: 'The user tried to buy Standard. The charge failed. We do not close the modal, lose their pick, or send them somewhere else. The error is an inline banner above the package grid, calm copy, two actions: Update card / Try again. When they fix the card, the same Buy CTA at the bottom is ready to fire.',
      },
      {
        title: 'AI is paused, the canvas is not',
        body: 'Outside this modal, the failed payment puts the workspace into a paused state: a notice strip above the canvas + the AI prompt is blocked until payment is fixed. This is the moment the user comes back from that strip; the modal is their second attempt, not the first encounter.',
      },
    ],
  },
  {
    id: 'canvas-entry',
    label: 'From canvas',
    focusLabel: 'Top-up · triggered by low credits',
    dims: { w: 680, h: 720 },
    data: {
      annual: false,
      lowBalance: 42,
      preSelectedPkg: 'standard',
      autoExpanded: false,
      autoExisting: null,
      capReached: false,
      role: 'pro',
      title: 'Top up AI credits',
    },
    notes: [
      {
        title: 'Same flow, two doors',
        body: 'This is the modal triggered from the in-canvas low-credit warning. Standard is pre-selected because the system has chosen a sensible default — the designer hit this surface from a moment of urgency, and we don\'t make them think about which pack to pick. The "1,088 / 1,500" balance line at the top reminds them why they\'re here.',
      },
      {
        title: 'Auto top-up is a text link, not a button',
        body: 'Deliberately quiet. The primary action is the purchase that\'s on the user\'s mind. Setting up auto top-up is a side decision they can make right now or never — both are fine. A button-styled link would compete with the CTA and bias users into commitments they didn\'t come to make.',
      },
    ],
  },
  {
    id: 'settings-entry',
    label: 'From settings',
    focusLabel: 'Top-up · opened from billing',
    dims: { w: 680, h: 720 },
    data: {
      annual: false,
      lowBalance: null,
      preSelectedPkg: null,
      autoExpanded: false,
      autoExisting: null,
      capReached: false,
      role: 'pro',
      title: 'Top up AI credits',
    },
    notes: [
      {
        title: 'No pre-selection, no urgency banner',
        body: 'When the user opens this from Settings > Billing, they\'re browsing — not running out. Same modal, different priming. We don\'t pre-select a package because we don\'t know which one they\'re evaluating, and we don\'t show the low-balance warning because there isn\'t one. Restraint is the design.',
      },
      {
        title: 'Annual subscriber loyalty discount',
        body: 'This user is on the annual plan. Each card shows the 15% loyalty discount as a small badge with the discounted price replacing the original (struck through). It\'s a thank-you mechanism, not a sales mechanism — the discount stays whether they buy now or never.',
      },
    ],
  },
  {
    id: 'configured',
    label: 'Auto on',
    focusLabel: 'Auto top-up · already configured',
    dims: { w: 680, h: 740 },
    data: {
      annual: false,
      lowBalance: null,
      preSelectedPkg: null,
      autoExpanded: true,
      autoExisting: { threshold: 50, packageId: 'standard', monthlyCap: 50 },
      capReached: false,
      role: 'pro',
      title: 'Top up AI credits',
    },
    notes: [
      {
        title: 'Edit mode, not setup mode',
        body: 'If the user already has auto top-up on and opens this modal, the auto top-up section is expanded by default and reads their current settings. The Save CTA changes from "Enable" to "Update". Subtle but important: it tells the user "we know what you already have, we\'re not asking you to set it up again".',
      },
      {
        title: 'A plain-language summary, not a config form',
        body: 'The three controls (threshold, package, cap) are necessary but boring. The sentence underneath them ("When your credits fall below 50, we\'ll automatically buy 350 credits for $25…") translates the configuration into a promise. If the user can\'t parse the sentence, the configuration is wrong.',
      },
    ],
  },
  {
    id: 'cap-reached',
    label: 'Cap hit',
    focusLabel: 'Auto top-up · spend cap reached',
    dims: { w: 680, h: 740 },
    data: {
      annual: false,
      lowBalance: 12,
      preSelectedPkg: 'standard',
      autoExpanded: false,
      autoExisting: { threshold: 50, packageId: 'standard', monthlyCap: 50 },
      capReached: true,
      role: 'pro',
      title: 'Top up AI credits',
    },
    notes: [
      {
        title: 'Paused, not silently broken',
        body: 'Auto top-up has fired twice this month, hit the $50 cap, and paused itself. The modal shows the user exactly what happened with a calm explanation banner. Two paths: top up manually (handles the moment) or adjust the cap (handles the underlying constraint). The user is in control, not blindsided.',
      },
      {
        title: 'Why a cap is a feature, not a friction',
        body: 'Without a cap, an auto-top-up rule that fires once could fire ten times in a runaway month. The cap is the safety belt — it caught the runaway. We show the cap being hit as a success, not a failure: "this is why you set the cap; here\'s what to do next".',
      },
    ],
  },
  {
    id: 'teams-member',
    label: 'Teams · member',
    focusLabel: 'Locked view · manager notified',
    dims: { w: 460, h: 480 },
    data: {
      annual: false,
      lowBalance: 8,
      preSelectedPkg: null,
      autoExpanded: false,
      autoExisting: null,
      capReached: false,
      role: 'teams-member',
      title: 'Your credits are low',
    },
    notes: [
      {
        title: 'No pricing, no purchase option, no apology',
        body: 'Members on Teams don\'t see the modal because they\'re not the decision-maker. The locked view doesn\'t treat this as a denial — it just tells them what already happened. The manager has been notified; the designer can keep working on fallback. We respect their time by not asking them to read a paywall they have no power over.',
      },
      {
        title: 'Why the Slack glimpse here too',
        body: 'Same pattern as the enterprise approval flow: showing the message that just landed in the manager\'s Slack closes the loop. The designer sees their request went somewhere real, with context, and a one-click resolution path. No ambiguity about whether anything is happening.',
      },
    ],
  },
  {
    id: 'teams-admin',
    label: 'Teams · admin',
    focusLabel: 'Top-up · with reserve-pool toggle',
    dims: { w: 680, h: 760 },
    data: {
      annual: false,
      lowBalance: null,
      preSelectedPkg: 'pro',
      autoExpanded: false,
      autoExisting: null,
      capReached: false,
      role: 'teams-admin',
      title: 'Top up AI credits',
    },
    notes: [
      {
        title: 'Same modal, one new control',
        body: 'Admin view inherits the whole modal as-is. The only addition is the toggle above the CTA: "Add to org reserve pool instead of a specific seat". One control, on by default for admins (because reserve is the safer default), with a one-line explanation. We resist adding admin-only sections elsewhere — the modal stays one shape, the difference is one toggle.',
      },
      {
        title: 'Auto top-up for admins behaves the same',
        body: 'When an admin sets up auto top-up, it can be applied to the org reserve (default) or to a seat. The handoff didn\'t spec this but it falls out naturally — the auto top-up section reuses the toggle we already render above. Consistency over special cases.',
      },
    ],
  },
];

function layersFor(stateId) {
  const focus = {
    'canvas-entry': 'packages',
    'settings-entry': 'packages',
    'configured': 'autoSection',
    'cap-reached': 'capBanner',
    'teams-member': 'lockedView',
    'teams-admin': 'reserveToggle',
  }[stateId];

  if (stateId === 'teams-member') {
    return [
      { name: '<TopUpModal>',     depth: 0, kind: 'comp', children: true },
      { name: '<MemberLocked />', depth: 1, kind: 'comp', focused: true },
      { name: '<SlackGlimpse />', depth: 1, kind: 'comp' },
    ];
  }

  return [
    { name: '<TopUpModal>',         depth: 0, kind: 'comp', children: true },
    { name: '<ModalHeader />',      depth: 1, kind: 'comp' },
    ...(stateId === 'cap-reached' ? [{ name: '<CapBanner />', depth: 1, kind: 'comp', focused: true }] : []),
    ...(stateId === 'canvas-entry' || stateId === 'cap-reached' ? [{ name: '<LowBalance />', depth: 1, kind: 'comp' }] : []),
    { name: '<PackageGrid />',      depth: 1, kind: 'comp', focused: focus === 'packages', children: true },
    { name: '<PackageCard />',      depth: 2, kind: 'comp' },
    { name: '<ConsumptionLine />',  depth: 1, kind: 'comp' },
    ...(stateId === 'teams-admin' ? [{ name: '<ReserveToggle />', depth: 1, kind: 'comp', focused: true }] : []),
    { name: '<AutoTopUpLink />',    depth: 1, kind: 'comp' },
    ...(focus === 'autoSection' || stateId === 'configured' ? [
      { name: '<AutoTopUpSection />', depth: 1, kind: 'comp', focused: true, children: true },
      { name: '<ThresholdInput />',   depth: 2, kind: 'comp' },
      { name: '<PackagePicker />',    depth: 2, kind: 'comp' },
      { name: '<SpendCap />',         depth: 2, kind: 'comp' },
      { name: '<PlainSummary />',     depth: 2, kind: 'comp' },
    ] : []),
    { name: '<PrimaryCTA />',       depth: 1, kind: 'comp' },
  ];
}

// ── Helpers ─────────────────────────────────────────────────────────────
function priceOf(pkg, annual) {
  return annual ? Math.round(pkg.price * (1 - ANNUAL_DISCOUNT)) : pkg.price;
}

// ── Package card ────────────────────────────────────────────────────────
function PackageCard({ pkg, selected, annual, onSelect, compact }) {
  const finalPrice = priceOf(pkg, annual);
  return (
    <button
      type="button"
      className={'tu-card' + (selected ? ' on' : '') + (compact ? ' compact' : '') + (pkg.bestValue ? ' best' : '') + (pkg.popular ? ' popular' : '')}
      onClick={() => onSelect(pkg.id)}>
      {pkg.bestValue && !compact && (
        <span className="tu-card-badge tu-card-badge-best">Best value</span>
      )}
      {pkg.popular && !compact && (
        <span className="tu-card-badge tu-card-badge-popular">Most popular</span>
      )}
      <div className="tu-card-name">{pkg.name}</div>
      <div className="tu-card-price">
        {annual && (
          <span className="tu-card-strike">${pkg.price}</span>
        )}
        <span className="tu-card-price-num">${finalPrice}</span>
      </div>
      <div className="tu-card-credits">
        {pkg.credits.toLocaleString()} credits
      </div>
      {annual && !compact && (
        <div className="tu-card-loyalty">15% off · annual</div>
      )}
      <span className="tu-card-radio">
        <span className="tu-card-radio-dot"></span>
      </span>
    </button>
  );
}

// ── Auto top-up section (inline-editable sentence) ──────────────────────
// One sentence with three inline-editable values. The form IS the summary.
function AutoTopUpSection({ existing, annual, onClose }) {
  const editing = !!existing;
  const [threshold, setThreshold] = React.useState(existing?.threshold ?? 50);
  const [pkgId, setPkgId] = React.useState(existing?.packageId ?? 'standard');
  const pkg = PACKAGES.find(p => p.id === pkgId) || PACKAGES[1];
  const pkgPrice = priceOf(pkg, annual);
  const [cap, setCap] = React.useState(existing?.monthlyCap ?? pkgPrice * 2);
  const [pkgPickerOpen, setPkgPickerOpen] = React.useState(false);

  return (
    <div className="tu-auto">
      <div className="tu-auto-h">
        <span className={'tu-auto-eyebrow' + (editing ? ' tu-auto-eyebrow-on' : '')}>
          {editing && <span className="tu-auto-dot"></span>}
          {editing ? 'Auto top-up is on' : 'Set up auto top-up'}
        </span>
        <button className="tu-auto-x" onClick={onClose} title="Close">
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
            <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

      {/* The configuration is one sentence with three inline-editable values. */}
      <p className="tu-rule">
        When my balance drops below{' '}
        <span className="tu-edit">
          <input type="text" inputMode="numeric"
                 value={threshold}
                 onChange={(e) => setThreshold(+e.target.value.replace(/\D/g, '') || 0)}
                 style={{ width: `${Math.max(2, String(threshold).length)}ch` }}/>
          <span className="tu-edit-suffix">credits</span>
        </span>
        , buy:{' '}
        <button type="button" className="tu-edit tu-edit-pkg" onClick={() => setPkgPickerOpen(o => !o)}>
          {pkg.name} ({pkg.credits.toLocaleString()} for ${pkgPrice})
          <svg width="9" height="9" viewBox="0 0 10 10" fill="none">
            <path d="M2 4l3 3 3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        Max auto-spend:{' '}
        <span className="tu-edit">
          <span className="tu-edit-prefix">$</span>
          <input type="text" inputMode="numeric"
                 value={cap}
                 onChange={(e) => setCap(+e.target.value.replace(/\D/g, '') || 0)}
                 style={{ width: `${Math.max(2, String(cap).length)}ch` }}/>
          <span className="tu-edit-suffix">/month</span>
        </span>
        .
      </p>

      {pkgPickerOpen && (
        <div className="tu-pkg-picker">
          {PACKAGES.map(p => (
            <button key={p.id}
                    type="button"
                    className={'tu-pkg-pick ' + (p.id === pkgId ? 'on' : '')}
                    onClick={() => { setPkgId(p.id); setPkgPickerOpen(false); }}>
              <span className="tu-pkg-pick-name">{p.name}</span>
              <span className="tu-pkg-pick-detail">
                {p.credits.toLocaleString()} credits · ${priceOf(p, annual)}
              </span>
            </button>
          ))}
        </div>
      )}

      <div className="tu-auto-meta">
        Current balance · <b>1,088 credits</b>
      </div>

      <div className="tu-auto-foot">
        <button className="tu-auto-cancel" onClick={onClose}>Cancel</button>
        <button className="tu-auto-save">
          {editing ? 'Update auto top-up' : 'Enable auto top-up'}
        </button>
      </div>
    </div>
  );
}

// ── Slack glimpse for Teams member ─────────────────────────────────────
function SlackGlimpse() {
  return (
    <div className="tu-slack">
      <div className="tu-slack-label">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
          <path d="M5 14a2 2 0 1 1 4 0v4a2 2 0 1 1-4 0v-4z" fill="#4A154B"/>
          <path d="M14 19a2 2 0 1 1 0-4h4a2 2 0 1 1 0 4h-4z" fill="#4A154B"/>
          <path d="M19 10a2 2 0 1 1-4 0V6a2 2 0 1 1 4 0v4z" fill="#4A154B"/>
          <path d="M10 5a2 2 0 1 1 0 4H6a2 2 0 1 1 0-4h4z" fill="#4A154B"/>
        </svg>
        <span>Your manager's Slack</span>
      </div>
      <div className="tu-slack-window">
        <div className="tu-slack-tb">
          <span className="tu-slack-ws">Tesla Design Org</span>
          <span className="tu-slack-sep">›</span>
          <span className="tu-slack-ch">Noon AI</span>
        </div>
        <div className="tu-slack-msg">
          <span className="tu-slack-av">
            <svg width="11" height="11" viewBox="0 0 14 14" fill="none">
              <path d="M7 1L8.5 5.5L13 7L8.5 8.5L7 13L5.5 8.5L1 7L5.5 5.5z" fill="#C84B27"/>
            </svg>
          </span>
          <div className="tu-slack-body">
            <div className="tu-slack-h">
              <b>Noon AI</b>
              <span className="tu-slack-app">APP</span>
              <span className="tu-slack-t">2:38 PM</span>
            </div>
            <div className="tu-slack-text">
              <b>Nivedita Rao</b> is low on AI credits (8 remaining).
            </div>
            <div className="tu-slack-card">
              <div className="tu-slack-row">
                <span className="tu-slack-k">Suggested</span>
                <span className="tu-slack-v">Standard pack · 350 credits · $25</span>
              </div>
              <div className="tu-slack-row">
                <span className="tu-slack-k">Lasts</span>
                <span className="tu-slack-v">~2 weeks at her current rate</span>
              </div>
            </div>
            <div className="tu-slack-actions">
              <button className="tu-slack-approve">Top up for Nivedita</button>
              <button className="tu-slack-decline">Decline</button>
              <button className="tu-slack-open">Open in Noon ↗</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Member locked view ──────────────────────────────────────────────────
function MemberLocked({ remaining }) {
  return (
    <div className="tu-modal tu-modal-member">
      <div className="tu-member-icon">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M12 2v6m0 13a9 9 0 1 0 0-18m0 0L9 5m3-3l3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
      <div className="tu-member-title">Your credits are low</div>
      <div className="tu-member-sub">
        <b>{remaining}</b> credits remaining. Your manager has been notified — they can approve a top-up for your seat or the org reserve.
      </div>
      <div className="tu-member-status">
        <span className="tu-member-dot"></span>
        Request sent to <b>Arjun Mehta</b> · ~5 min response
      </div>
      <div className="tu-member-foot">
        Keep working — Fast model is unlimited. Balanced and Best are paused until restored.
      </div>
    </div>
  );
}

// ── Cap-reached banner inside modal ────────────────────────────────────
function CapBanner({ existing, onAdjust }) {
  return (
    <div className="tu-cap-banner">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.3"/>
        <path d="M7 4v4M7 10v0.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
      </svg>
      <div className="tu-cap-body">
        <div className="tu-cap-h">Auto top-up paused this month</div>
        <div className="tu-cap-p">
          Your <b>${existing.monthlyCap}/month</b> cap was reached. Top up manually below, or adjust the cap.
        </div>
      </div>
      <button className="tu-cap-adjust" onClick={onAdjust}>Adjust cap</button>
    </div>
  );
}

// ── Reserve toggle (Teams admin) ───────────────────────────────────────
function ReserveToggle({ value, onChange }) {
  return (
    <div className="tu-reserve">
      <div className="tu-reserve-l">
        <div className="tu-reserve-title">Add to org reserve pool</div>
        <div className="tu-reserve-sub">
          Otherwise, credits land on the seat you select.
          {value && ' · Reserve is the safer default for admin purchases.'}
        </div>
      </div>
      <button
        type="button"
        className={'tu-toggle' + (value ? ' on' : '')}
        onClick={() => onChange(!value)}>
        <span className="tu-toggle-thumb"></span>
      </button>
    </div>
  );
}

// ── Modal — full assembly ───────────────────────────────────────────────
function TopUpModal({ state, setStateIdx }) {
  const d = state.data;
  const isMember = d.role === 'teams-member';
  const isAdmin  = d.role === 'teams-admin';

  if (isMember) {
    return (
      <div className="tu-stack">
        <MemberLocked remaining={d.lowBalance}/>
        <SlackGlimpse/>
      </div>
    );
  }

  const [picked, setPicked] = React.useState(d.preSelectedPkg);
  const [expanded, setExpanded] = React.useState(d.autoExpanded);
  const [toReserve, setToReserve] = React.useState(isAdmin);

  React.useEffect(() => {
    setPicked(d.preSelectedPkg);
    setExpanded(d.autoExpanded);
  }, [state.id]);

  const pickedPkg = picked ? PACKAGES.find(p => p.id === picked) : null;
  const pickedPrice = pickedPkg ? priceOf(pickedPkg, d.annual) : 0;

  return (
    <div className="tu-modal">
      {/* Header */}
      <div className="tu-modal-h">
        <div>
          <div className="tu-modal-eyebrow">
            {d.role === 'teams-admin' ? 'Workspace top-up' : 'Top-up'}
          </div>
          <div className="tu-modal-title">{d.title}</div>
        </div>
        <button className="tu-modal-x">
          <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
            <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

      {/* Cap-reached banner (only in cap-reached state) */}
      {d.capReached && (
        <CapBanner existing={d.autoExisting} onAdjust={() => setExpanded(true)}/>
      )}

      {/* Payment failed banner (only in failed-card state) */}
      {d.paymentError && (
        <div className="tu-fail-banner">
          <span className="tu-fail-glyph">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.3"/>
              <path d="M8 4.5v4M8 10.5v0.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
            </svg>
          </span>
          <div className="tu-fail-body">
            <div className="tu-fail-h">{d.paymentError.message}</div>
            <div className="tu-fail-p">{d.paymentError.detail}</div>
          </div>
          <div className="tu-fail-actions">
            <button className="tu-fail-secondary">Try again</button>
            <button className="tu-fail-primary">Update card →</button>
          </div>
        </div>
      )}

      {/* Low-balance pill (canvas entry / cap-reached) */}
      {d.lowBalance != null && (
        <div className="tu-low">
          You have <b>{d.lowBalance.toLocaleString()}</b> credits remaining.
        </div>
      )}

      {/* Packages */}
      <div className="tu-packages">
        {PACKAGES.map(p => (
          <PackageCard key={p.id}
                       pkg={p}
                       selected={p.id === picked}
                       annual={d.annual}
                       onSelect={setPicked}/>
        ))}
      </div>

      {/* Consumption context */}
      <div className="tu-context">
        {picked ? (
          <>
            At your current rate, this lasts approximately{' '}
            <b>{weeksFor(pickedPkg.credits)} weeks</b>.
          </>
        ) : (
          <span className="tu-context-ghost">Pick a package to see how long it lasts at your current rate.</span>
        )}
      </div>

      {/* Reserve toggle (admin only) */}
      {isAdmin && (
        <ReserveToggle value={toReserve} onChange={setToReserve}/>
      )}

      {/* Auto top-up link or expansion */}
      {!expanded ? (
        <button
          className={'tu-auto-link' + (d.autoExisting ? ' tu-auto-link-on' : '')}
          onClick={() => setExpanded(true)}>
          {d.autoExisting ? (
            <>
              <span className="tu-auto-dot"></span>
              Auto top-up is <b>on</b> · {d.autoExisting.packageId === 'standard' ? '350 credits' : ''} at &lt; {d.autoExisting.threshold} · edit →
            </>
          ) : (
            <>Want to never run out? <b>Set up auto top-up</b> →</>
          )}
        </button>
      ) : (
        <AutoTopUpSection
          existing={d.autoExisting}
          annual={d.annual}
          onClose={() => setExpanded(false)}/>
      )}

      {/* Payment method — visible row, not fineprint */}
      <div className="tu-payment">
        <span className="tu-payment-l">
          <span className="tu-payment-card">
            <svg width="22" height="14" viewBox="0 0 22 14" fill="none">
              <rect x="0.5" y="0.5" width="21" height="13" rx="2" fill="#1A1F71"/>
              <path d="M7 9.5l1.5-5h1.5l-1.5 5z M11 4.5h1.4l1.6 3.5.6-3.5h1.4l-1.4 5h-1.4l-1.6-3.6-.6 3.6h-1.4z" fill="#FFD700"/>
            </svg>
          </span>
          <span className="tu-payment-text">
            <span className="tu-payment-lbl">{d.role === 'teams-admin' ? 'Charged to workspace' : 'Charged to'}</span>
            <span className="tu-payment-val">
              {d.role === 'teams-admin' ? (
                <>Studio invoice · <b>Net-30</b></>
              ) : (
                <>Visa <b>•••• 4242</b></>
              )}
            </span>
          </span>
        </span>
        <button className="tu-payment-change">Change</button>
      </div>

      {/* Primary CTA */}
      <button
        className={'tu-primary' + (picked ? '' : ' disabled')}
        disabled={!picked}>
        {picked ? (
          <>Buy {pickedPkg.credits.toLocaleString()} credits for ${pickedPrice}</>
        ) : (
          <>Select a package to continue</>
        )}
        {picked && (
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
            <path d="M3 6h6M7 4l2 2-2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </button>

      <div className="tu-fineprint">
        Receipt emailed to nivedita@tesla.com · Cancel auto top-up anytime in Billing
      </div>
    </div>
  );
}

// ── Background contexts ─────────────────────────────────────────────────
// Two backgrounds, one per entry point. They render *behind* the modal so the
// user feels grounded in where the modal came from. Both are visually simplified
// — the goal is recognition, not pixel-perfect re-render of the source page.

function CanvasBg() {
  return (
    <div className="tu-bg tu-bg-canvas">
      <div className="tu-bg-canvas-dots"></div>
      {/* Mini Tesla sign-in card */}
      <div className="tu-bg-signin">
        <div className="tu-bg-signin-eyebrow">sign-in.tsx</div>
        <div className="tu-bg-signin-h">Welcome back</div>
        <div className="tu-bg-signin-p">Sign in to continue to Tesla Cloud.</div>
        <div className="tu-bg-signin-row">
          <div className="tu-bg-signin-lbl">EMAIL</div>
          <div className="tu-bg-signin-field">nivedita@tesla.com</div>
        </div>
        <div className="tu-bg-signin-row">
          <div className="tu-bg-signin-lbl">PASSWORD</div>
          <div className="tu-bg-signin-field">••••••••••••</div>
        </div>
        <div className="tu-bg-signin-cta">SIGN IN</div>
        <div className="tu-bg-signin-or"><span></span>or<span></span></div>
        <div className="tu-bg-signin-oauth">
          <span className="tu-bg-g">G</span>Continue with Google
        </div>
      </div>
      {/* Mini AI popover */}
      <div className="tu-bg-ai">
        <div className="tu-bg-ai-head">
          <svg width="11" height="11" viewBox="0 0 14 14" fill="none">
            <path d="M7 1L8.5 5.5L13 7L8.5 8.5L7 13L5.5 8.5L1 7L5.5 5.5z" fill="#C84B27"/>
          </svg>
          <b>Noon AI</b>
          <span className="tu-bg-pill tu-bg-pill-warn">42 remaining</span>
        </div>
        <div className="tu-bg-ai-banner">
          <span className="tu-bg-warn-dot"></span>
          You're low on credits.
        </div>
        <div className="tu-bg-ai-msg">
          <div className="tu-bg-ai-line"></div>
          <div className="tu-bg-ai-line tu-bg-ai-line-sm"></div>
        </div>
      </div>
    </div>
  );
}

function SettingsBg() {
  return (
    <div className="tu-bg tu-bg-settings">
      <div className="tu-bg-set-page">
        <div className="tu-bg-set-h">
          <div className="tu-bg-set-eyebrow">Settings · Workspace</div>
          <div className="tu-bg-set-title">Billing &amp; usage</div>
          <div className="tu-bg-set-nav">
            <span className="on">Billing</span>
            <span>Members</span>
            <span>Integrations</span>
            <span>API keys</span>
          </div>
        </div>
        <div className="tu-bg-set-grid">
          <div className="tu-bg-set-card">
            <div className="tu-bg-set-lbl">CURRENT PLAN</div>
            <div className="tu-bg-set-big">Pro Plan</div>
            <div className="tu-bg-set-price">$19<span> / monthly · annual</span></div>
          </div>
          <div className="tu-bg-set-card">
            <div className="tu-bg-set-lbl">CREDITS USED</div>
            <div className="tu-bg-set-big">412 <span>/ 1,500</span></div>
            <div className="tu-bg-set-bar"><span></span></div>
          </div>
          <div className="tu-bg-set-card tu-bg-set-card-wide">
            <div className="tu-bg-set-lbl">SPEND CONTROLS</div>
            <div className="tu-bg-set-row"><span>Auto top-up</span><b>off</b></div>
            <div className="tu-bg-set-row"><span>Monthly cap</span><b>$50.00</b></div>
          </div>
          <div className="tu-bg-set-card tu-bg-set-card-wide">
            <div className="tu-bg-set-lbl">RECENT INVOICES</div>
            <div className="tu-bg-set-line"></div>
            <div className="tu-bg-set-line"></div>
            <div className="tu-bg-set-line tu-bg-set-line-short"></div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Contextual stage — picks background per state and overlays the modal ───
function ContextualStage({ state, setStateIdx }) {
  const role = state.data.role;
  // Pick background by entry point: canvas-entry shows the canvas, settings-
  // entry shows a billing page, others get no bg (the modal is the artefact).
  let bg = null;
  if (state.id === 'canvas-entry' || state.id === 'cap-reached' || state.id === 'failed-card') bg = <CanvasBg/>;
  else if (state.id === 'settings-entry' || state.id === 'configured') bg = <SettingsBg/>;
  else if (state.id === 'teams-admin' || state.id === 'teams-member') bg = <SettingsBg/>;

  return (
    <div className="tu-stage">
      {bg && <div className="tu-stage-bg">{bg}</div>}
      {bg && <div className="tu-stage-scrim"></div>}
      <div className="tu-stage-modal">
        <TopUpModal state={state} setStateIdx={setStateIdx}/>
      </div>
    </div>
  );
}

// ── App ─────────────────────────────────────────────────────────────────
function App() {
  const [stateIdx, setStateIdx] = React.useState(0);
  const state = STATES[stateIdx];

  React.useEffect(() => {
    const stage = document.querySelector('.cs-stage');
    if (stage) stage.scrollTop = 0;
  }, [stateIdx]);

  return (
    <>
      <style>{TU_CSS}</style>
      <CanvasShell
        flowName="Top-up · auto top-up"
        workspace={state.data.role === 'teams-admin' ? 'Tesla · Studio' :
                   state.data.role === 'teams-member' ? 'Tesla · Studio · Nivedita' :
                                                        'Tesla · Nivedita'}
        layers={layersFor(state.id)}
        states={STATES}
        stateIdx={stateIdx}
        setStateIdx={setStateIdx}
        framed={false}>
        <ContextualStage state={state} setStateIdx={setStateIdx}/>
      </CanvasShell>
    </>
  );
}

const TU_CSS = `
  .cs-focus-body { display: block; width: 100%; }
  .cs-stage { align-items: flex-start; padding: 24px; }

  /* ── Contextual stage ─────────────────────────────────────────── */
  .tu-stage {
    position: relative;
    width: 100%;
    min-height: 580px;
    border: 1px dashed var(--noon-border);
    border-radius: 10px;
    overflow: hidden;
    background: var(--noon-canvas);
    background-image: radial-gradient(circle, var(--noon-dot) 1px, transparent 1px);
    background-size: 16px 16px;
  }
  .tu-stage-bg {
    position: absolute; inset: 0;
    filter: blur(2px) saturate(0.85);
    pointer-events: none;
    opacity: 0.92;
  }
  .tu-stage-scrim {
    position: absolute; inset: 0;
    background: rgba(26,22,16,0.32);
    pointer-events: none;
  }
  .tu-stage-modal {
    position: relative;
    z-index: 2;
    display: flex; align-items: center; justify-content: center;
    padding: 28px 16px;
    min-height: 580px;
  }

  /* ── Canvas background ────────────────────────────────────────── */
  .tu-bg-canvas {
    position: absolute; inset: 0;
    display: flex; align-items: center; justify-content: center;
    gap: 36px;
  }
  .tu-bg-canvas-dots {
    position: absolute; inset: 0;
    background: var(--noon-canvas);
    background-image: radial-gradient(circle, var(--noon-dot) 1px, transparent 1px);
    background-size: 24px 24px;
  }
  .tu-bg-signin {
    position: relative;
    width: 220px;
    background: #0E0E0F; color: white;
    border-radius: 4px;
    padding: 18px 16px 14px;
    box-shadow: 0 12px 36px rgba(0,0,0,0.45);
    outline: 1.5px dashed var(--noon-orange);
    outline-offset: 10px;
    display: flex; flex-direction: column; gap: 8px;
  }
  .tu-bg-signin-eyebrow {
    font-family: var(--mono); font-size: 8px;
    color: rgba(255,255,255,0.4);
    letter-spacing: 0.08em; text-transform: uppercase;
  }
  .tu-bg-signin-h { font-size: 14px; font-weight: 500; letter-spacing: -0.01em; }
  .tu-bg-signin-p { font-size: 9px; color: rgba(255,255,255,0.6); line-height: 1.4; }
  .tu-bg-signin-row { display: flex; flex-direction: column; gap: 2px; }
  .tu-bg-signin-lbl { font-family: var(--mono); font-size: 7px; color: rgba(255,255,255,0.5); letter-spacing: 0.08em; }
  .tu-bg-signin-field {
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 2px;
    padding: 5px 7px;
    font-family: var(--mono); font-size: 8px;
    color: rgba(255,255,255,0.85);
  }
  .tu-bg-signin-cta {
    background: #E82127; color: white;
    padding: 7px; border-radius: 2px;
    font-size: 8px; font-weight: 500;
    letter-spacing: 0.08em; text-align: center;
    margin-top: 2px;
  }
  .tu-bg-signin-or {
    display: flex; align-items: center; gap: 6px;
    font-size: 8px; color: rgba(255,255,255,0.4);
    font-family: var(--mono);
  }
  .tu-bg-signin-or span { flex: 1; height: 1px; background: rgba(255,255,255,0.12); }
  .tu-bg-signin-oauth {
    background: white; color: #0E0E0F;
    padding: 6px 8px; border-radius: 2px;
    font-size: 8px; font-weight: 500;
    display: flex; align-items: center; justify-content: center; gap: 5px;
  }
  .tu-bg-g {
    width: 10px; height: 10px;
    border: 1px solid #4285F4;
    color: #4285F4; font-weight: 700; font-size: 7px;
    border-radius: 999px;
    display: inline-flex; align-items: center; justify-content: center;
  }
  .tu-bg-ai {
    position: relative;
    width: 200px;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 8px;
    padding: 8px;
    display: flex; flex-direction: column; gap: 7px;
    box-shadow: 0 12px 30px rgba(26,22,16,0.10);
  }
  .tu-bg-ai-head { display: flex; align-items: center; gap: 5px; font-size: 10px; }
  .tu-bg-ai-head b { font-weight: 600; }
  .tu-bg-pill {
    margin-left: auto;
    font-family: var(--mono); font-size: 8px;
    padding: 1px 5px; border-radius: 999px;
  }
  .tu-bg-pill-warn { background: color-mix(in srgb, var(--state-warning) 14%, white); color: var(--state-warning); }
  .tu-bg-ai-banner {
    background: color-mix(in srgb, var(--state-warning) 8%, white);
    border: 1px solid color-mix(in srgb, var(--state-warning) 26%, transparent);
    padding: 5px 7px;
    border-radius: 4px;
    font-size: 9px;
    color: var(--noon-text);
    display: flex; align-items: center; gap: 5px;
  }
  .tu-bg-warn-dot {
    width: 6px; height: 6px; border-radius: 999px;
    background: var(--state-warning);
  }
  .tu-bg-ai-msg { display: flex; flex-direction: column; gap: 4px; }
  .tu-bg-ai-line { height: 5px; border-radius: 3px; background: var(--noon-label-bg); width: 100%; }
  .tu-bg-ai-line-sm { width: 60%; }

  /* ── Settings background ──────────────────────────────────────── */
  .tu-bg-settings {
    position: absolute; inset: 0;
    display: flex; align-items: flex-start; justify-content: center;
    padding: 24px;
    background: var(--noon-canvas);
  }
  .tu-bg-set-page {
    width: 100%; max-width: 620px;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 10px;
    overflow: hidden;
  }
  .tu-bg-set-h {
    padding: 14px 18px 0;
    background: var(--noon-canvas);
    border-bottom: 1px solid var(--noon-border);
  }
  .tu-bg-set-eyebrow {
    font-family: var(--mono); font-size: 9px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.06em;
  }
  .tu-bg-set-title {
    font-size: 16px; font-weight: 600;
    letter-spacing: -0.015em;
    margin-top: 2px;
  }
  .tu-bg-set-nav {
    display: flex; gap: 4px;
    margin-top: 10px;
  }
  .tu-bg-set-nav span {
    font-size: 10px; padding: 6px 10px;
    color: var(--noon-text-2);
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
  }
  .tu-bg-set-nav .on {
    color: var(--noon-text);
    border-bottom-color: var(--noon-orange);
  }
  .tu-bg-set-grid {
    padding: 12px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .tu-bg-set-card {
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 6px;
    padding: 10px 12px;
    display: flex; flex-direction: column; gap: 4px;
  }
  .tu-bg-set-card-wide { grid-column: span 2; }
  .tu-bg-set-lbl {
    font-family: var(--mono); font-size: 8px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.06em;
  }
  .tu-bg-set-big {
    font-size: 14px; font-weight: 600;
    letter-spacing: -0.005em;
    font-variant-numeric: tabular-nums;
  }
  .tu-bg-set-big span { font-size: 10px; color: var(--noon-text-3); font-weight: 400; }
  .tu-bg-set-price {
    font-size: 18px; font-weight: 600;
    letter-spacing: -0.01em;
    font-variant-numeric: tabular-nums;
  }
  .tu-bg-set-price span { font-size: 10px; color: var(--noon-text-2); font-weight: 400; }
  .tu-bg-set-bar {
    height: 4px; background: var(--noon-label-bg);
    border-radius: 999px; overflow: hidden;
    margin-top: 4px;
  }
  .tu-bg-set-bar span {
    display: block; height: 100%;
    width: 27%; background: var(--state-success);
  }
  .tu-bg-set-row {
    display: flex; justify-content: space-between;
    font-size: 10px;
    color: var(--noon-text-2);
  }
  .tu-bg-set-row b { color: var(--noon-text); font-weight: 600; font-variant-numeric: tabular-nums; }
  .tu-bg-set-line {
    height: 6px; background: var(--noon-label-bg);
    border-radius: 3px;
  }
  .tu-bg-set-line-short { width: 60%; }


  /* ── Modal shell ───────────────────────────────────────────────── */
  .tu-modal {
    width: 600px;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 14px;
    box-shadow: 0 32px 80px rgba(26,22,16,0.16);
    overflow: hidden;
    font-family: 'Inter', system-ui, sans-serif;
  }
  .tu-modal-h {
    display: flex; align-items: flex-start; justify-content: space-between;
    padding: 20px 22px 14px;
    background: var(--noon-canvas);
    border-bottom: 1px solid var(--noon-border);
  }
  .tu-modal-eyebrow {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.06em;
    font-weight: 500;
    margin-bottom: 4px;
  }
  .tu-modal-title {
    font-size: 19px; font-weight: 600;
    letter-spacing: -0.015em;
  }
  .tu-modal-x {
    appearance: none; border: 0; background: transparent;
    width: 28px; height: 28px; border-radius: 6px;
    color: var(--noon-text-2); cursor: default;
    display: inline-flex; align-items: center; justify-content: center;
  }
  .tu-modal-x:hover { background: rgba(0,0,0,0.04); color: var(--noon-text); }

  /* ── Cap-reached banner ────────────────────────────────────────── */
  .tu-cap-banner {
    display: flex; align-items: flex-start; gap: 10px;
    padding: 11px 14px;
    background: color-mix(in srgb, var(--state-fallback) 10%, white);
    border-bottom: 1px solid color-mix(in srgb, var(--state-fallback) 26%, transparent);
    color: var(--state-fallback);
  }
  .tu-cap-banner svg { flex-shrink: 0; margin-top: 1px; }
  .tu-cap-body { flex: 1; min-width: 0; }
  .tu-cap-h { font-size: 12.5px; font-weight: 600; color: var(--noon-text); letter-spacing: -0.005em; }
  .tu-cap-p { font-size: 11.5px; color: var(--noon-text-2); margin-top: 1px; }
  .tu-cap-p b { color: var(--noon-text); font-weight: 600; }
  .tu-cap-adjust {
    appearance: none; border: 1px solid var(--state-fallback);
    background: transparent; color: var(--state-fallback);
    font: inherit; font-size: 11.5px; font-weight: 500;
    padding: 4px 10px; border-radius: 5px;
    cursor: default; white-space: nowrap;
    align-self: center;
  }
  .tu-cap-adjust:hover { background: var(--state-fallback); color: white; }

  /* ── Low balance pill ──────────────────────────────────────────── */
  .tu-low {
    padding: 10px 22px;
    font-size: 12px;
    color: var(--noon-text-2);
    background: color-mix(in srgb, var(--state-warning) 7%, white);
    border-bottom: 1px solid var(--noon-border);
  }
  .tu-low b { color: var(--state-warning); font-weight: 600; font-variant-numeric: tabular-nums; }

  /* ── Package grid ──────────────────────────────────────────────── */
  .tu-packages {
    display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px;
    padding: 16px 18px 4px;
  }
  .tu-card {
    appearance: none;
    background: var(--noon-white);
    border: 1.5px solid var(--noon-border);
    border-radius: 10px;
    padding: 12px 10px 14px;
    cursor: default; font: inherit;
    text-align: center;
    position: relative;
    transition: border-color 140ms, transform 140ms, background 140ms;
    display: flex; flex-direction: column; align-items: center; gap: 4px;
  }
  .tu-card:hover { border-color: var(--noon-text-3); }
  .tu-card.on {
    border-color: var(--noon-orange);
    background: var(--noon-orange-10);
  }
  .tu-card.best { border-color: color-mix(in srgb, var(--noon-orange) 50%, var(--noon-border)); }
  .tu-card.best.on { border-color: var(--noon-orange); }
  .tu-card-badge {
    position: absolute; top: -8px; left: 50%;
    transform: translateX(-50%);
    color: white;
    font-family: var(--mono); font-size: 9px; font-weight: 600;
    padding: 2px 7px; border-radius: 999px;
    text-transform: uppercase; letter-spacing: 0.06em;
    white-space: nowrap;
  }
  .tu-card-badge-best    { background: var(--noon-orange); }
  .tu-card-badge-popular { background: var(--noon-text); }
  .tu-card.popular { border-color: color-mix(in srgb, var(--noon-text) 30%, var(--noon-border)); }
  .tu-card.popular.on { border-color: var(--noon-orange); }
  .tu-card-name {
    font-family: var(--mono); font-size: 10px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.08em;
    font-weight: 500;
    margin-top: 2px;
  }
  .tu-card-price {
    display: inline-flex; align-items: baseline; gap: 4px;
    margin-top: 2px;
  }
  .tu-card-strike {
    font-size: 11.5px; color: var(--noon-text-3);
    text-decoration: line-through;
  }
  .tu-card-price-num {
    font-size: 24px; font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--noon-text);
    font-variant-numeric: tabular-nums;
  }
  .tu-card-credits {
    font-size: 12px;
    color: var(--noon-text-2);
    font-variant-numeric: tabular-nums;
  }
  .tu-card-loyalty {
    font-family: var(--mono); font-size: 9.5px;
    background: color-mix(in srgb, var(--state-success) 14%, white);
    color: var(--state-success);
    padding: 1px 7px; border-radius: 999px;
    margin-top: 4px;
    font-weight: 500;
    text-transform: uppercase; letter-spacing: 0.04em;
  }
  .tu-card-radio {
    position: absolute; top: 8px; right: 8px;
    width: 14px; height: 14px; border-radius: 999px;
    border: 1.5px solid var(--noon-border);
    display: inline-flex; align-items: center; justify-content: center;
  }
  .tu-card.on .tu-card-radio { border-color: var(--noon-orange); }
  .tu-card-radio-dot {
    width: 6px; height: 6px; border-radius: 999px;
    background: var(--noon-orange);
    transform: scale(0);
    transition: transform 140ms cubic-bezier(.3,.7,.4,1);
  }
  .tu-card.on .tu-card-radio-dot { transform: scale(1); }

  /* ── Consumption context ───────────────────────────────────────── */
  .tu-context {
    padding: 12px 22px 4px;
    font-size: 12px;
    color: var(--noon-text-2);
    text-wrap: pretty;
  }
  .tu-context b { color: var(--noon-text); font-weight: 600; font-variant-numeric: tabular-nums; }
  .tu-context-ghost { color: var(--noon-text-3); }

  /* ── Reserve toggle (Teams admin) ──────────────────────────────── */
  .tu-reserve {
    margin: 8px 18px 0;
    padding: 12px 14px;
    background: color-mix(in srgb, #4A90D9 7%, white);
    border: 1px solid color-mix(in srgb, #4A90D9 22%, transparent);
    border-radius: 8px;
    display: flex; align-items: center; gap: 12px;
  }
  .tu-reserve-l { flex: 1; min-width: 0; }
  .tu-reserve-title {
    font-size: 12.5px; font-weight: 600;
    color: var(--noon-text);
    letter-spacing: -0.005em;
  }
  .tu-reserve-sub {
    font-size: 11px; color: var(--noon-text-2);
    margin-top: 2px;
    line-height: 1.45;
  }

  /* Toggle */
  .tu-toggle {
    appearance: none; border: 0; background: var(--noon-border);
    width: 32px; height: 18px; border-radius: 999px;
    position: relative; cursor: default;
    transition: background 200ms;
    flex-shrink: 0;
  }
  .tu-toggle.on { background: var(--noon-orange); }
  .tu-toggle-thumb {
    position: absolute; top: 2px; left: 2px;
    width: 14px; height: 14px;
    background: white; border-radius: 999px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.18);
    transition: transform 200ms cubic-bezier(.3,.7,.4,1);
  }
  .tu-toggle.on .tu-toggle-thumb { transform: translateX(14px); }

  /* ── Auto top-up text link ─────────────────────────────────────── */
  .tu-auto-link {
    appearance: none; border: 0; background: transparent;
    margin: 8px 22px 0;
    padding: 8px 0;
    font: inherit; font-size: 12px;
    color: var(--noon-text-2);
    cursor: default;
    text-align: left;
    display: inline-flex; align-items: center; gap: 6px;
    align-self: flex-start;
  }
  .tu-auto-link:hover { color: var(--noon-orange); }
  .tu-auto-link b {
    color: var(--noon-orange);
    text-decoration: underline; text-underline-offset: 2px;
    font-weight: 500;
  }
  .tu-auto-link-on {
    color: var(--state-success);
    font-family: var(--mono); font-size: 11.5px;
  }
  .tu-auto-link-on b { color: var(--state-success); }
  .tu-auto-dot {
    width: 7px; height: 7px; border-radius: 999px;
    background: var(--state-success);
    flex-shrink: 0;
  }

  /* ── Auto top-up expansion ─────────────────────────────────────── */
  .tu-auto {
    margin: 8px 18px 0;
    background: var(--noon-canvas);
    border: 1px solid var(--noon-border);
    border-radius: 10px;
    padding: 14px 16px;
    display: flex; flex-direction: column; gap: 10px;
    animation: tu-auto-in 240ms cubic-bezier(.3,.7,.4,1);
  }
  @keyframes tu-auto-in {
    from { opacity: 0; transform: translateY(-6px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .tu-auto-h {
    display: flex; align-items: flex-start; justify-content: space-between;
    margin-bottom: 2px;
  }
  .tu-auto-eyebrow {
    font-family: var(--mono); font-size: 10px;
    color: var(--noon-orange);
    text-transform: uppercase; letter-spacing: 0.06em;
    font-weight: 500;
    margin-bottom: 2px;
  }
  .tu-auto-title {
    font-size: 13px; font-weight: 600;
    letter-spacing: -0.005em;
  }
  .tu-auto-x {
    appearance: none; border: 0; background: transparent;
    width: 22px; height: 22px; border-radius: 5px;
    color: var(--noon-text-3); cursor: default;
    display: inline-flex; align-items: center; justify-content: center;
  }
  .tu-auto-x:hover { background: rgba(0,0,0,0.04); color: var(--noon-text); }

  .tu-auto-row {
    display: flex; align-items: center; justify-content: space-between;
    gap: 12px;
  }
  .tu-auto-row-pkg {
    flex-direction: column; align-items: stretch; gap: 8px;
  }
  .tu-auto-label {
    font-size: 12px;
    color: var(--noon-text);
    flex: 1; min-width: 0;
  }
  .tu-auto-input {
    display: inline-flex; align-items: center; gap: 6px;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 6px;
    padding: 5px 10px;
    flex-shrink: 0;
  }
  .tu-auto-input input {
    appearance: none; border: 0; background: transparent;
    width: 56px; text-align: right;
    font: inherit; font-size: 12.5px; font-weight: 500;
    color: var(--noon-text);
    font-variant-numeric: tabular-nums;
    outline: none;
  }
  .tu-auto-prefix,
  .tu-auto-suffix {
    font-family: var(--mono); font-size: 11px;
    color: var(--noon-text-3);
  }
  .tu-auto-hint {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-2);
    margin-top: -4px;
    margin-left: 0;
  }
  .tu-auto-hint b { color: var(--noon-text); font-weight: 600; }

  /* Auto package picker — compact row */
  .tu-auto-packs {
    display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px;
  }
  .tu-auto-pack {
    appearance: none;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 6px;
    padding: 6px 8px;
    font: inherit; cursor: default;
    display: flex; flex-direction: column; gap: 2px;
    align-items: flex-start;
    transition: border-color 120ms, background 120ms;
  }
  .tu-auto-pack:hover { border-color: var(--noon-text-3); }
  .tu-auto-pack.on { border-color: var(--noon-orange); background: var(--noon-orange-10); }
  .tu-auto-pack-name {
    font-family: var(--mono); font-size: 10px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.05em;
    font-weight: 500;
  }
  .tu-auto-pack.on .tu-auto-pack-name { color: var(--noon-orange); }
  .tu-auto-pack-detail {
    font-size: 11px;
    color: var(--noon-text);
    font-variant-numeric: tabular-nums;
  }

  /* Plain-language summary */
  .tu-summary {
    background: var(--noon-white);
    border: 1px dashed var(--noon-border);
    border-radius: 6px;
    padding: 9px 12px;
    display: flex; align-items: flex-start; gap: 8px;
    font-size: 12px; line-height: 1.5;
    color: var(--noon-text);
    text-wrap: pretty;
  }
  .tu-summary svg {
    color: var(--state-success);
    flex-shrink: 0; margin-top: 1px;
  }
  .tu-summary b { font-weight: 600; font-variant-numeric: tabular-nums; }

  /* Auto foot — secondary save */
  .tu-auto-foot {
    display: flex; gap: 8px; justify-content: flex-end;
    margin-top: 2px;
  }
  .tu-auto-cancel {
    appearance: none; border: 0; background: transparent;
    color: var(--noon-text-2);
    font: inherit; font-size: 12px; font-weight: 500;
    padding: 6px 12px; border-radius: 6px;
    cursor: default;
  }
  .tu-auto-cancel:hover { color: var(--noon-text); background: rgba(0,0,0,0.04); }
  .tu-auto-save {
    appearance: none; border: 1px solid var(--noon-orange);
    background: transparent; color: var(--noon-orange);
    font: inherit; font-size: 12px; font-weight: 600;
    padding: 6px 14px; border-radius: 6px;
    cursor: default;
  }
  .tu-auto-save:hover { background: var(--noon-orange); color: white; }

  /* ── Primary CTA ───────────────────────────────────────────────── */
  .tu-primary {
    appearance: none; border: 0;
    margin: 12px 18px 4px;
    background: var(--noon-orange); color: white;
    font: inherit; font-size: 13.5px; font-weight: 600;
    padding: 12px 18px; border-radius: 8px;
    cursor: default;
    display: inline-flex; align-items: center; justify-content: center;
    gap: 8px;
  }
  .tu-primary:hover { background: #B53E1E; }
  .tu-primary.disabled {
    background: var(--noon-label-bg);
    color: var(--noon-text-3);
    cursor: not-allowed;
  }
  .tu-primary.disabled:hover { background: var(--noon-label-bg); }

  .tu-fineprint {
    padding: 4px 22px 18px;
    font-size: 10.5px;
    color: var(--noon-text-3);
    font-family: var(--mono);
    text-align: center;
  }

  /* ── Teams member locked view ──────────────────────────────────── */
  .tu-stack {
    display: flex; align-items: flex-start; gap: 32px;
  }
  .tu-modal-member {
    width: 380px;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 14px;
    box-shadow: 0 32px 80px rgba(26,22,16,0.14);
    padding: 28px 28px 22px;
    text-align: center;
    display: flex; flex-direction: column; align-items: center; gap: 8px;
  }
  .tu-member-icon {
    width: 42px; height: 42px; border-radius: 999px;
    background: color-mix(in srgb, var(--state-fallback) 14%, white);
    color: var(--state-fallback);
    display: inline-flex; align-items: center; justify-content: center;
    margin-bottom: 4px;
  }
  .tu-member-title {
    font-size: 17px; font-weight: 600;
    letter-spacing: -0.015em;
  }
  .tu-member-sub {
    font-size: 12.5px; line-height: 1.55;
    color: var(--noon-text-2);
    margin-top: 2px;
    text-wrap: pretty;
  }
  .tu-member-sub b { color: var(--state-fallback); font-weight: 600; }
  .tu-member-status {
    display: inline-flex; align-items: center; gap: 7px;
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-2);
    background: var(--noon-canvas);
    padding: 5px 10px; border-radius: 999px;
    margin-top: 8px;
  }
  .tu-member-status b { color: var(--noon-text); font-weight: 600; }
  .tu-member-dot {
    width: 6px; height: 6px; border-radius: 999px;
    background: var(--state-success);
    animation: tu-pulse 1.4s ease-in-out infinite;
  }
  @keyframes tu-pulse {
    0%, 100% { opacity: 1; }
    50%      { opacity: 0.4; }
  }
  .tu-member-foot {
    font-size: 11px; line-height: 1.5;
    color: var(--noon-text-3);
    margin-top: 14px;
    padding-top: 14px;
    border-top: 1px dashed var(--noon-border);
    width: 100%;
  }

  /* ── Slack glimpse ─────────────────────────────────────────────── */
  .tu-slack {
    width: 300px;
    display: flex; flex-direction: column; gap: 8px;
    animation: tu-slack-in 360ms cubic-bezier(.3,.7,.4,1);
  }
  @keyframes tu-slack-in {
    from { opacity: 0; transform: translateX(16px); }
    to   { opacity: 1; transform: translateX(0); }
  }
  .tu-slack-label {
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
  .tu-slack-window {
    background: white;
    border: 1px solid #DDD;
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 12px 36px rgba(0,0,0,0.08);
  }
  .tu-slack-tb {
    background: #350D36; color: white;
    padding: 7px 10px;
    font-size: 11px;
    display: inline-flex; align-items: center; gap: 6px; width: 100%;
  }
  .tu-slack-ws { font-weight: 600; }
  .tu-slack-sep { color: rgba(255,255,255,0.5); }
  .tu-slack-ch { color: rgba(255,255,255,0.82); }
  .tu-slack-msg {
    padding: 10px 12px 12px;
    display: flex; gap: 8px;
    font-size: 11.5px;
  }
  .tu-slack-av {
    width: 28px; height: 28px;
    border-radius: 5px;
    background: var(--noon-canvas);
    border: 1px solid var(--noon-border);
    display: inline-flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .tu-slack-body { flex: 1; min-width: 0; }
  .tu-slack-h {
    display: inline-flex; align-items: baseline; gap: 6px;
    margin-bottom: 4px;
  }
  .tu-slack-h b { color: #1D1C1D; font-weight: 700; font-size: 12.5px; }
  .tu-slack-app {
    background: #E8E8E8; color: #696969;
    font-size: 8.5px; font-weight: 600;
    padding: 1px 4px; border-radius: 2px;
  }
  .tu-slack-t { font-size: 10px; color: #696969; white-space: nowrap; }
  .tu-slack-text { color: #1D1C1D; line-height: 1.45; margin-bottom: 8px; }
  .tu-slack-text b { font-weight: 700; }
  .tu-slack-card {
    border-left: 3px solid #C84B27;
    padding: 7px 10px;
    background: #FAFAFA;
    border-radius: 0 4px 4px 0;
    display: flex; flex-direction: column; gap: 3px;
    margin-bottom: 8px;
  }
  .tu-slack-row {
    display: grid; grid-template-columns: 70px 1fr;
    gap: 8px; font-size: 10.5px; line-height: 1.4;
  }
  .tu-slack-k { color: #696969; font-weight: 500; }
  .tu-slack-v { color: #1D1C1D; }
  .tu-slack-actions { display: flex; gap: 6px; flex-wrap: wrap; }
  .tu-slack-approve {
    appearance: none; border: 1px solid #007a5a;
    background: #007a5a; color: white;
    font: inherit; font-size: 11px; font-weight: 600;
    padding: 5px 9px; border-radius: 4px;
    cursor: default; white-space: nowrap;
  }
  .tu-slack-approve:hover { background: #148567; }
  .tu-slack-decline,
  .tu-slack-open {
    appearance: none; border: 1px solid #DDD;
    background: white; color: #1D1C1D;
    font: inherit; font-size: 11px; font-weight: 600;
    padding: 5px 9px; border-radius: 4px;
    cursor: default; white-space: nowrap;
  }

  /* ── Auto top-up : inline-editable rule ─────────────────────── */
  .tu-rule {
    font-size: 14px;
    line-height: 1.7;
    color: var(--noon-text);
    margin: 0;
    text-wrap: pretty;
  }
  .tu-edit {
    display: inline-flex; align-items: baseline; gap: 2px;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 5px;
    padding: 1px 6px;
    vertical-align: baseline;
    transition: border-color 100ms, background 100ms;
  }
  .tu-edit:hover, .tu-edit:focus-within {
    border-color: var(--noon-orange);
    background: var(--noon-orange-10);
  }
  .tu-edit input {
    appearance: none; border: 0; background: transparent;
    font: inherit; font-size: 14px; font-weight: 600;
    color: var(--noon-orange);
    outline: none; padding: 0;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
  .tu-edit-prefix, .tu-edit-suffix {
    font-family: var(--mono); font-size: 11px;
    color: var(--noon-text-3);
  }
  .tu-edit-pkg {
    appearance: none; font: inherit; font-size: 13px; font-weight: 600;
    color: var(--noon-orange);
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 5px;
    padding: 2px 8px 2px 10px;
    cursor: default;
    display: inline-flex; align-items: center; gap: 4px;
    vertical-align: baseline;
    transition: border-color 100ms, background 100ms;
    white-space: nowrap;
  }
  .tu-edit-pkg:hover {
    border-color: var(--noon-orange);
    background: var(--noon-orange-10);
  }
  .tu-edit-pkg svg { color: var(--noon-orange); }

  .tu-pkg-picker {
    display: grid; grid-template-columns: repeat(2, 1fr); gap: 4px;
    padding: 8px;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 8px;
    animation: tu-auto-in 180ms ease-out;
  }
  .tu-pkg-pick {
    appearance: none; border: 1px solid transparent; background: transparent;
    font: inherit;
    padding: 6px 10px; border-radius: 5px;
    cursor: default;
    display: flex; align-items: center; justify-content: space-between;
    gap: 8px;
  }
  .tu-pkg-pick:hover { background: var(--noon-canvas); border-color: var(--noon-border); }
  .tu-pkg-pick.on { background: var(--noon-orange-10); border-color: var(--noon-orange); }
  .tu-pkg-pick-name {
    font-family: var(--mono); font-size: 10px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.05em;
    font-weight: 500;
  }
  .tu-pkg-pick.on .tu-pkg-pick-name { color: var(--noon-orange); }
  .tu-pkg-pick-detail {
    font-size: 11px;
    color: var(--noon-text);
    font-variant-numeric: tabular-nums;
  }
  .tu-auto-meta {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-3);
  }
  .tu-auto-meta b { color: var(--noon-text-2); font-weight: 600; }
  .tu-auto-eyebrow-on { color: var(--state-success); }
  .tu-auto-dot {
    width: 7px; height: 7px; border-radius: 999px;
    background: var(--state-success);
    animation: tu-pulse 1.4s ease-in-out infinite;
  }

  /* ── Visible payment row ─────────────────────────────────────── */
  .tu-payment {
    margin: 14px 18px 0;
    padding: 10px 12px;
    background: var(--noon-canvas);
    border: 1px solid var(--noon-border);
    border-radius: 8px;
    display: flex; align-items: center; justify-content: space-between;
    gap: 12px;
  }
  .tu-payment-l { display: inline-flex; align-items: center; gap: 10px; flex: 1; min-width: 0; }
  .tu-payment-card { display: inline-flex; flex-shrink: 0; }
  .tu-payment-text { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
  .tu-payment-lbl {
    font-family: var(--mono); font-size: 9.5px;
    color: var(--noon-text-3);
    text-transform: uppercase; letter-spacing: 0.06em;
  }
  .tu-payment-val {
    font-size: 12.5px; color: var(--noon-text);
    font-variant-numeric: tabular-nums;
  }
  .tu-payment-val b { font-weight: 600; }
  .tu-payment-change {
    appearance: none; border: 0; background: transparent;
    color: var(--noon-orange);
    font: inherit; font-size: 11.5px; font-weight: 500;
    padding: 4px 10px; border-radius: 5px;
    cursor: default;
    text-decoration: underline; text-underline-offset: 2px;
  }
  .tu-payment-change:hover { background: var(--noon-orange-10); }

  /* ── Payment-failed banner ─────────────────────────────────── */
  .tu-fail-banner {
    display: flex; align-items: flex-start; gap: 12px;
    padding: 13px 18px;
    background: color-mix(in srgb, var(--state-critical) 8%, white);
    border-bottom: 1px solid color-mix(in srgb, var(--state-critical) 26%, transparent);
  }
  .tu-fail-glyph {
    color: var(--state-critical);
    flex-shrink: 0; margin-top: 1px;
    display: inline-flex;
  }
  .tu-fail-body { flex: 1; min-width: 0; }
  .tu-fail-h {
    font-size: 13px; font-weight: 600;
    color: var(--noon-text);
    letter-spacing: -0.005em;
  }
  .tu-fail-p {
    font-size: 11.5px;
    color: var(--noon-text-2);
    margin-top: 2px;
  }
  .tu-fail-actions {
    display: flex; gap: 6px; flex-shrink: 0;
    align-self: center;
  }
  .tu-fail-secondary {
    appearance: none; border: 1px solid var(--noon-border);
    background: white; color: var(--noon-text);
    font: inherit; font-size: 11.5px; font-weight: 500;
    padding: 5px 10px; border-radius: 5px;
    cursor: default; white-space: nowrap;
  }
  .tu-fail-secondary:hover { background: var(--noon-canvas); }
  .tu-fail-primary {
    appearance: none; border: 0;
    background: var(--state-critical); color: white;
    font: inherit; font-size: 11.5px; font-weight: 600;
    padding: 5px 12px; border-radius: 5px;
    cursor: default; white-space: nowrap;
  }
  .tu-fail-primary:hover { filter: brightness(0.92); }
`;

// Expose for sharing across babel scripts in other flows.
Object.assign(window, { PACKAGES, ANNUAL_DISCOUNT, BURN_RATE_PER_WEEK, weeksFor, priceOf, PackageCard, AutoTopUpSection, TopUpModal });

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
