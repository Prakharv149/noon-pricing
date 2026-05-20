// billing-dashboard.jsx — Settings · Billing & Usage
// The page a designer lands on when they click "Billing" in workspace settings.
// Lives inside the canvas-shell, framed like any other in-app surface.
// ─────────────────────────────────────────────────────────────────────────

// ── Data ────────────────────────────────────────────────────────────────
const INVOICES_PRO = [
{ id: 'NOON-2026-0428-PRO', date: 'Apr 28, 2026', desc: 'Pro Plan · monthly', amount: 24.00, status: 'paid' },
{ id: 'NOON-2026-0319-TUP', date: 'Mar 19, 2026', desc: '500 credits · top-up', amount: 20.00, status: 'paid' },
{ id: 'NOON-2026-0328-PRO', date: 'Mar 28, 2026', desc: 'Pro Plan · monthly', amount: 24.00, status: 'paid' },
{ id: 'NOON-2026-0228-PRO', date: 'Feb 28, 2026', desc: 'Pro Plan · monthly', amount: 24.00, status: 'paid' }];


const INVOICES_TEAMS = [
{ id: 'NOON-2026-0501-TM', date: 'May 01, 2026', desc: 'Teams · 12 seats · monthly', amount: 240.00, status: 'paid' },
{ id: 'NOON-2026-0412-TUP', date: 'Apr 12, 2026', desc: '5,000 credits · org top-up', amount: 175.00, status: 'paid' },
{ id: 'NOON-2026-0401-TM', date: 'Apr 01, 2026', desc: 'Teams · 10 seats · monthly', amount: 200.00, status: 'paid' },
{ id: 'NOON-2026-0301-TM', date: 'Mar 01, 2026', desc: 'Teams · 10 seats · monthly', amount: 200.00, status: 'paid' }];


// ── States (timeline) ───────────────────────────────────────────────────
const STATES = [
{
  id: 'pro-default',
  label: 'Pro · default',
  focusLabel: 'Billing & usage · Pro plan',
  dims: { w: 800, h: 900 },
  data: {
    plan: {
      kind: 'Pro', tier: 'Pro Plan', price: 24, cycle: 'monthly',
      renews: 'May 28, 2026',
      nextChargeAmount: 24.00,
      seats: null
    },
    credits: { used: 412, total: 1500, fallbackUsed: 0 },
    autoRecharge: { enabled: false, threshold: 200, amount: 500, monthlyCap: 100 },
    payment: { brand: 'Visa', last4: '4242', exp: '09/27', isDefault: true },
    spend: { thisMonth: 24.00, lastMonth: 44.00, ytdTotal: 156.00 },
    invoices: INVOICES_PRO,
    cancelOpen: false
  },
  notes: [
  {
    title: 'The page is a status report, not a sales page',
    body: 'Plan first, credits second, money trail last. The user comes here to answer a question — "did I get charged?", "how many credits do I have?", "is the team about to overshoot?" — not to be marketed to. No promo banners, no plan-comparison nag.'
  },
  {
    title: 'Auto top-up lives where the credits are',
    body: 'The standalone Auto-recharge card is gone. The decision to auto top-up belongs inside the credits surface — same context, same vocabulary. The Set up link routes to the unified top-up modal with the auto-section pre-expanded.'
  }]

},
{
  id: 'auto-recharge',
  label: 'Auto-recharge on',
  focusLabel: 'Auto-recharge · spend controls',
  dims: { w: 800, h: 900 },
  data: {
    plan: {
      kind: 'Pro', tier: 'Pro Plan', price: 24, cycle: 'monthly',
      renews: 'May 28, 2026',
      nextChargeAmount: 24.00,
      seats: null
    },
    credits: { used: 1340, total: 1500, fallbackUsed: 0 },
    autoRecharge: { enabled: true, threshold: 200, amount: 500, monthlyCap: 100 },
    payment: { brand: 'Visa', last4: '4242', exp: '09/27', isDefault: true },
    spend: { thisMonth: 24.00, lastMonth: 44.00, ytdTotal: 156.00 },
    invoices: INVOICES_PRO,
    cancelOpen: false
  },
  notes: [
  {
    title: 'Two surfaces, one truth',
    body: 'When auto top-up is on, the rule shows up in two places: as a status row on the credits card (where the user thinks about the meter), and as a summary on the payment card (where the user thinks about the money). Same rule, different framings — the page answers both questions without making the user navigate.'
  },
  {
    title: 'Default-off, not default-on',
    body: 'Auto top-up could push our revenue. We default it off because consent matters more than ARR — and because the failure mode (a surprise $35 charge during a sleep cycle) destroys more trust than a quiet "Top up" reminder ever could.'
  }]

},
{
  id: 'teams',
  label: 'Teams · admin',
  focusLabel: 'Billing & usage · Teams admin',
  dims: { w: 800, h: 900 },
  data: {
    plan: {
      kind: 'Teams', tier: 'Teams Plan', price: 20, cycle: 'monthly · per seat',
      renews: 'Jun 01, 2026',
      nextChargeAmount: 240.00,
      seats: { active: 12, paid: 12 }
    },
    credits: { used: 12480, total: 18000, fallbackUsed: 0, orgReserve: { used: 1240, total: 5000 } },
    autoRecharge: { enabled: true, threshold: 1000, amount: 5000, monthlyCap: 250 },
    payment: { brand: 'Visa', last4: '0823', exp: '01/28', isDefault: true, invoicing: 'Net-30' },
    spend: { thisMonth: 240.00, lastMonth: 200.00, ytdTotal: 1095.00 },
    invoices: INVOICES_TEAMS,
    cancelOpen: false
  },
  notes: [
  {
    title: 'Same page, expanded',
    body: 'Teams gets two credit pools — per-seat allocation and the org reserve. The plan card grows a seats row. The invoice list shifts to org-level entries. We do this by extending the existing surface rather than building a separate "Teams billing" — admins shouldn\'t have to learn two pages.'
  },
  {
    title: 'Invoice IDs that mean something',
    body: 'NOON-YYYY-MMDD-{PRO|TM|TUP} — the suffix tells you the line type at a glance. When finance pings the admin asking "what is this $175 charge", they can answer from the ID alone.'
  }]

},
{
  id: 'cancel',
  label: 'Cancellation',
  focusLabel: 'Cancel plan · confirm',
  dims: { w: 800, h: 900 },
  data: {
    plan: {
      kind: 'Pro', tier: 'Pro Plan', price: 24, cycle: 'monthly',
      renews: 'May 28, 2026',
      nextChargeAmount: 24.00,
      seats: null
    },
    credits: { used: 412, total: 1500, fallbackUsed: 0 },
    autoRecharge: { enabled: false, threshold: 200, amount: 500, monthlyCap: 100 },
    payment: { brand: 'Visa', last4: '4242', exp: '09/27', isDefault: true },
    spend: { thisMonth: 24.00, lastMonth: 44.00, ytdTotal: 156.00 },
    invoices: INVOICES_PRO,
    cancelOpen: true
  },
  notes: [
  {
    title: 'Honest cancellation, not retention theatre',
    body: 'The confirm sheet does three things: tells you exactly when you lose access, tells you what you keep (projects, files, history), and gives you one path out. No "are you sure you want to leave?" survey, no manager-please-call-them gauntlet. We earned the subscription; we don\'t get to argue our way back into it.'
  },
  {
    title: 'Downgrade != cancel',
    body: 'Cancel takes you to Free on the renewal date. We don\'t hide that downgrading to Free is a thing — it\'s offered as the secondary action ("Switch to Free instead"). Most "cancels" we see are actually "I want to stop being charged"; offering Free directly answers that without making the user feel managed.'
  }]

}];


function layersFor(stateId) {
  const focusMap = {
    'pro-default': null,
    'auto-recharge': 'autoTopup',
    'teams': 'plan',
    'cancel': 'cancel'
  };
  const focus = focusMap[stateId];
  const rows = [
  { name: '<BillingDashboard>', depth: 0, kind: 'comp', children: true },
  { name: '<PlanCard />', depth: 1, kind: 'comp', focused: focus === 'plan' },
  { name: '<CreditsCard />', depth: 1, kind: 'comp', children: true, focused: focus === 'autoTopup' },
  { name: '<UsageBar />', depth: 2, kind: 'comp' }];

  if (stateId === 'teams') {
    rows.push({ name: '<OrgReserve />', depth: 2, kind: 'comp' });
  }
  rows.push({ name: '<AutoTopUpRow />', depth: 2, kind: 'comp', focused: focus === 'autoTopup' });
  rows.push({ name: '<SpendCard />', depth: 1, kind: 'comp' });
  rows.push({ name: '<PaymentCard />', depth: 1, kind: 'comp', focused: focus === 'autoTopup' });
  rows.push({ name: '<InvoicesTable />', depth: 1, kind: 'comp', children: true });
  rows.push({ name: '<InvoiceRow />', depth: 2, kind: 'comp' });
  if (stateId === 'cancel') {
    rows.push({ name: '<CancelSheet />', depth: 0, kind: 'comp', focused: true });
  }
  return rows;
}

// ── Reusable bits ───────────────────────────────────────────────────────
function Toggle({ on, onChange }) {
  return (
    <button
      className={'bd-toggle' + (on ? ' on' : '')}
      onClick={() => onChange(!on)}
      role="switch"
      aria-checked={on}>
      <span className="bd-toggle-thumb"></span>
    </button>);

}

function StatusPill({ tone = 'neutral', children }) {
  return <span className={'bd-status bd-status-' + tone}>{children}</span>;
}

function CardHeader({ eyebrow, title, action }) {
  return (
    <div className="bd-card-h">
      <div className="bd-card-h-l">
        {eyebrow && <div className="bd-eyebrow">{eyebrow}</div>}
        <div className="bd-card-title">{title}</div>
      </div>
      {action && <div className="bd-card-h-r">{action}</div>}
    </div>);

}

// ── Plan card (top) ─────────────────────────────────────────────────────
function PlanCard({ plan, onSwitch, onCancel }) {
  const isTeams = plan.kind === 'Teams';
  return (
    <section className="bd-card bd-plan">
      <div className="bd-plan-l">
        <div className="bd-eyebrow">Current plan</div>
        <div className="bd-plan-row">
          <h2 className="bd-plan-name">{plan.tier}</h2>
          <StatusPill tone={isTeams ? 'teams' : 'pro'}>{plan.kind}</StatusPill>
        </div>
        <div className="bd-plan-price">
          ${plan.price}
          <span className="bd-plan-cycle"> / {plan.cycle}</span>
        </div>
        <div className="bd-plan-meta">
          <span>Renews <b>{plan.renews}</b></span>
          <span className="bd-dot">·</span>
          <span>Next charge <b>${plan.nextChargeAmount.toFixed(2)}</b></span>
          {plan.seats &&
          <>
              <span className="bd-dot">·</span>
              <span>{plan.seats.active} / {plan.seats.paid} active seats</span>
            </>
          }
        </div>
      </div>
      <div className="bd-plan-r">
        <button className="bd-btn-outline" onClick={onSwitch} style={{ backgroundColor: "rgb(181, 62, 30)", color: "rgb(255, 255, 255)" }}>Upgrade plan</button>
        <button className="bd-btn-ghost" onClick={onCancel}>{isTeams ? 'Manage seats' : 'Cancel plan'}</button>
      </div>
    </section>);

}

// ── Credits card ────────────────────────────────────────────────────────
function CreditsCard({ credits, plan, autoRecharge, focused }) {
  const pct = credits.used / credits.total * 100;
  const remaining = credits.total - credits.used;
  const tone = pct >= 90 ? 'critical' : pct >= 70 ? 'warning' : 'success';
  const ar = autoRecharge;
  const autoOn = ar?.enabled;

  return (
    <section className={'bd-card bd-credits' + (focused ? ' focused' : '')}>
      <CardHeader
        eyebrow="Credits used"
        title={
        <>
            <span className="bd-credits-num">{credits.used.toLocaleString()}</span>
            <span className="bd-credits-total"> / {credits.total.toLocaleString()}</span>
          </>
        }
        action={
        <a className="bd-btn-primary" href="topup.html">
            Top up
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
              <path d="M3 6h6M7 4l2 2-2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        } />
      
      <div className={'bd-bar bd-bar-' + tone}>
        <div className="bd-bar-fill" style={{ width: `${pct}%` }}></div>
      </div>
      <div className="bd-meta-row">
        <span><b>{remaining.toLocaleString()}</b> remaining · resets {plan.renews}</span>
        <a className="bd-usage-link" href="usage-detail.html">
          View usage detail →
        </a>
      </div>

      {credits.orgReserve &&
      <div className="bd-orgreserve">
          <div className="bd-orgreserve-h">
            <span className="bd-eyebrow">Org reserve pool</span>
            <span className="bd-orgreserve-num">
              <b>{credits.orgReserve.used.toLocaleString()}</b> / {credits.orgReserve.total.toLocaleString()}
            </span>
          </div>
          <div className="bd-bar bd-bar-success bd-bar-sm">
            <div className="bd-bar-fill" style={{ width: `${credits.orgReserve.used / credits.orgReserve.total * 100}%` }}></div>
          </div>
          <div className="bd-orgreserve-note">
            Shared across all seats. Drawn from after a seat hits its own monthly cap.
          </div>
        </div>
      }

      {/* Inline auto top-up row — replaces the standalone Auto-recharge card. */}
      <a className={'bd-atu-row' + (autoOn ? ' on' : '')} href="topup.html">
        <span className="bd-atu-dot"></span>
        <span className="bd-atu-body">
          <span className="bd-atu-label">
            Auto top-up · {autoOn ? <b>on</b> : <span className="bd-atu-muted">off</span>}
          </span>
          <span className="bd-atu-detail">
            {autoOn ?
            <>{ar.amount.toLocaleString()} credits when balance &lt; {ar.threshold} · max ${ar.monthlyCap || 100}/month</> :
            <>Never run out, never overshoot</>
            }
          </span>
        </span>
        <span className="bd-atu-link">{autoOn ? 'Manage' : 'Set up'} →</span>
      </a>
    </section>);

}

// ── Auto-recharge & spend limits ───────────────────────────────────────
function AutoRechargeCard({ ar, focused, onToggle }) {
  return (
    <section className={'bd-card bd-autorecharge' + (focused ? ' focused' : '')}>
      <CardHeader
        eyebrow="Spend controls"
        title="Auto-recharge"
        action={<Toggle on={ar.enabled} onChange={onToggle} />} />
      

      <div className={'bd-ar-config' + (ar.enabled ? '' : ' bd-ar-config-off')}>
        <div className="bd-ar-row">
          <label>Recharge below</label>
          <div className="bd-ar-input">
            <input type="text" value={ar.threshold} readOnly disabled={!ar.enabled} />
            <span className="bd-ar-suffix">credits</span>
          </div>
        </div>
        <div className="bd-ar-row">
          <label>Buy</label>
          <div className="bd-ar-input">
            <select disabled={!ar.enabled} value={ar.amount} onChange={() => {}}>
              <option value={250}>250 credits — $12</option>
              <option value={500}>500 credits — $20</option>
              <option value={1000}>1,000 credits — $35</option>
            </select>
          </div>
        </div>
        <div className="bd-ar-cap">
          <span className="bd-eyebrow">Monthly cap</span>
          <span className="bd-ar-cap-num">$100.00</span>
          <span className="bd-ar-cap-edit">Edit</span>
        </div>
      </div>
    </section>);

}

// ── Payment card ────────────────────────────────────────────────────────
function PaymentCard({ payment, autoRecharge, focused }) {
  const ar = autoRecharge;
  const autoOn = ar?.enabled;
  const cap = ar?.monthlyCap || 100;

  return (
    <section className={'bd-card bd-payment' + (focused ? ' focused' : '')}>
      <CardHeader eyebrow="Payment method" title="Default card"
      action={<button className="bd-btn-outline-sm">Update</button>} />
      <div className="bd-card-chip">
        <span className="bd-card-brand">
          <svg width="34" height="22" viewBox="0 0 22 14" fill="none">
            <rect x="0.5" y="0.5" width="21" height="13" rx="2" fill="#1A1F71" />
            <path d="M7 9.5l1.5-5h1.5l-1.5 5z M11 4.5h1.4l1.6 3.5.6-3.5h1.4l-1.4 5h-1.4l-1.6-3.6-.6 3.6h-1.4z" fill="#FFD700" />
          </svg>
        </span>
        <div className="bd-card-info">
          <div className="bd-card-num">{payment.brand} <b>•••• {payment.last4}</b></div>
          <div className="bd-card-exp">Expires {payment.exp}{payment.isDefault && ' · Default'}</div>
        </div>
      </div>
      {payment.invoicing &&
      <div className="bd-card-extra">
          <span className="bd-eyebrow">Invoicing</span>
          <span>{payment.invoicing}</span>
        </div>
      }

      {/* When auto top-up is on, the card reveals which rule will charge it. */}
      {autoOn &&
      <div className="bd-payment-auto">
          <div className="bd-payment-auto-h">
            <span className="bd-payment-auto-dot"></span>
            <span className="bd-eyebrow">Auto top-up rule</span>
          </div>
          <div className="bd-payment-auto-line">
            Buy <b>{ar.amount.toLocaleString()} credits</b> when balance drops below <b>{ar.threshold}</b>
          </div>
          <div className="bd-payment-auto-cap">
            Capped at <b>${cap}/month</b> · charged here
          </div>
        </div>
      }
    </section>);

}

// ── Spend summary (right rail mini) ────────────────────────────────────
function SpendCard({ spend }) {
  return (
    <section className="bd-card bd-spend">
      <CardHeader eyebrow="Spend"
      title={`$${spend.thisMonth.toFixed(2)}`} />
      <div className="bd-spend-meta">This month so far</div>
      <div className="bd-spend-row">
        <span>Last month</span>
        <span><b>${spend.lastMonth.toFixed(2)}</b></span>
      </div>
      <div className="bd-spend-row">
        <span>Year to date</span>
        <span><b>${spend.ytdTotal.toFixed(2)}</b></span>
      </div>
      <a className="bd-spend-link" href="#invoices">All invoices →</a>
    </section>);

}

// ── Invoices table ──────────────────────────────────────────────────────
function InvoicesTable({ invoices }) {
  return (
    <section className="bd-card bd-invoices">
      <CardHeader eyebrow="Billing history"
      title="Recent invoices"
      action={<a className="bd-card-link">View all →</a>} />
      <div className="bd-table">
        <div className="bd-tr bd-tr-h">
          <div>Date</div>
          <div>Description</div>
          <div>Amount</div>
          <div>Status</div>
          <div></div>
        </div>
        {invoices.map((inv) =>
        <div key={inv.id} className="bd-tr">
            <div className="bd-td-date">{inv.date}</div>
            <div className="bd-td-desc">
              {inv.desc}
              <span className="bd-td-id">{inv.id}</span>
            </div>
            <div className="bd-td-amt">${inv.amount.toFixed(2)}</div>
            <div className="bd-td-status">
              <StatusPill tone="success">{inv.status}</StatusPill>
            </div>
            <div className="bd-td-action">
              <button className="bd-td-dl">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M6 2v6M3.5 5.5L6 8l2.5-2.5M2 10h8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                PDF
              </button>
            </div>
          </div>
        )}
      </div>
    </section>);

}

// ── Cancel sheet (modal-style overlay inside the page) ─────────────────
function CancelSheet({ plan, onConfirm, onClose, onDowngrade }) {
  const renewalDate = plan.renews;
  return (
    <>
      <div className="bd-sheet-backdrop" onClick={onClose}></div>
      <div className="bd-sheet">
        <div className="bd-sheet-h">
          <div>
            <div className="bd-eyebrow">Cancel plan</div>
            <div className="bd-sheet-title">Cancel Pro?</div>
          </div>
          <button className="bd-sheet-x" onClick={onClose}>
            <svg width="13" height="13" viewBox="0 0 12 12" fill="none">
              <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="bd-sheet-body">
          <div className="bd-sheet-row">
            <span className="bd-sheet-row-h">Access until</span>
            <span className="bd-sheet-row-v">{renewalDate}</span>
          </div>
          <div className="bd-sheet-row">
            <span className="bd-sheet-row-h">Charged after</span>
            <span className="bd-sheet-row-v">Nothing — last charge was Apr 28</span>
          </div>
          <div className="bd-sheet-row">
            <span className="bd-sheet-row-h">You keep</span>
            <span className="bd-sheet-row-v">All projects, file history, exports</span>
          </div>
          <div className="bd-sheet-row">
            <span className="bd-sheet-row-h">You lose</span>
            <span className="bd-sheet-row-v">Balanced &amp; Best models · 30-day history · email support</span>
          </div>
          <div className="bd-sheet-rule"></div>
          <p className="bd-sheet-p">
            On {renewalDate} your workspace switches to the Free plan. You'll keep editing files, but premium AI models will pause.
            You can reactivate anytime.
          </p>
        </div>
        <div className="bd-sheet-foot">
          <button className="bd-btn-ghost" onClick={onDowngrade}>Switch to Free instead</button>
          <div className="bd-sheet-foot-r">
            <button className="bd-btn-outline" onClick={onClose}>Keep Pro</button>
            <button className="bd-btn-danger" onClick={onConfirm}>Confirm cancellation</button>
          </div>
        </div>
      </div>
    </>);

}

// ── Main dashboard ──────────────────────────────────────────────────────
function BillingDashboard({ state, setStateIdx }) {
  const { data } = state;
  const cancelIdx = STATES.findIndex((s) => s.id === 'cancel');
  const proIdx = STATES.findIndex((s) => s.id === 'pro-default');
  const arIdx = STATES.findIndex((s) => s.id === 'auto-recharge');

  return (
    <div className="bd-page">
      <div className="bd-page-h">
        <div className="bd-page-h-l">
          <div className="bd-page-eyebrow">
            <span className="bd-page-eyebrow-glyph"></span>
            Settings · Workspace
          </div>
          <div className="bd-page-title">Billing &amp; usage</div>
        </div>
        <nav className="bd-page-nav">
          <a className="on">Billing</a>
          {data.plan.kind !== 'Pro' && <a>Members</a>}
          <a>Integrations</a>
          <a>API keys</a>
        </nav>
      </div>

      <div className="bd-grid">
        <PlanCard
          plan={data.plan}
          onSwitch={() => {
            const from = data.plan.kind === 'Teams' ? 'teams-monthly' : 'pro-monthly';
            const to = data.plan.kind === 'Teams' ? 'teams-annual' : 'pro-annual';
            window.location.href = `plan-switch.html?from=${from}&to=${to}`;
          }}
          onCancel={() => setStateIdx(cancelIdx)} />

        <div className="bd-row-2">
          <CreditsCard
            credits={data.credits}
            plan={data.plan}
            autoRecharge={data.autoRecharge}
            focused={state.id === 'auto-recharge'} />
          <SpendCard spend={data.spend} />
        </div>

        <PaymentCard
          payment={data.payment}
          autoRecharge={data.autoRecharge}
          focused={state.id === 'auto-recharge'} />

        <InvoicesTable invoices={data.invoices.slice(0, 3)} />
      </div>

      {data.cancelOpen &&
      <CancelSheet
        plan={data.plan}
        onClose={() => setStateIdx(proIdx)}
        onConfirm={() => setStateIdx(proIdx)}
        onDowngrade={() => setStateIdx(proIdx)} />
      }
    </div>);

}

// ── App ─────────────────────────────────────────────────────────────────
function App() {
  const [stateIdx, setStateIdx] = React.useState(0);
  const state = STATES[stateIdx];

  // Reset scroll on state change so the top of the page is always visible
  React.useEffect(() => {
    const stage = document.querySelector('.cs-stage');
    if (stage) stage.scrollTop = 0;
  }, [stateIdx]);

  return (
    <>
      <style>{BD_CSS}</style>
      <CanvasShell
        flowName="Billing & usage"
        workspace={state.id === 'teams' ? 'Tesla · Studio' : 'Tesla · Nivedita'}
        layers={layersFor(state.id)}
        states={STATES}
        stateIdx={stateIdx}
        setStateIdx={setStateIdx}
        framed={false}>
        <BillingDashboard state={state} setStateIdx={setStateIdx} />
      </CanvasShell>
    </>);

}

// ── CSS ─────────────────────────────────────────────────────────────────
const BD_CSS = `
  /* Override the canvas-shell stage's flex-centering for this long-page surface.
     With flex + align-items:center, content taller than the stage gets pushed
     above the visible area on scrollTop:0. Use block layout so the page sits
     naturally at the top and scrolls down. */
  .cs-shell .cs-stage {
    display: block;
    padding: 0;
    overflow: auto;
  }
  .cs-focus-body { display: block; width: 100%; }

  .bd-page {
    width: 100%;
    max-width: 760px;
    min-width: 0;
    margin: 24px auto 60px;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 24px 56px rgba(26,22,16,0.10);
    font-family: 'Inter', system-ui, sans-serif;
    position: relative;
  }

  /* Page header */
  .bd-page-h {
    background: var(--noon-canvas);
    padding: 14px 22px 0;
    border-bottom: 1px solid var(--noon-border);
  }
  .bd-page-h-l { display: flex; flex-direction: column; gap: 4px; padding-bottom: 10px; }
  .bd-page-eyebrow {
    display: inline-flex; align-items: center; gap: 8px;
    font-family: var(--mono); font-size: 11px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.06em;
  }
  .bd-page-eyebrow-glyph { width: 6px; height: 6px; border-radius: 999px; background: var(--noon-orange); }
  .bd-page-title {
    font-size: 20px; font-weight: 600; letter-spacing: -0.02em;
    color: var(--noon-text); line-height: 1;
  }
  .bd-page-nav {
    display: flex; gap: 4px;
    margin-top: 4px;
  }
  .bd-page-nav a {
    font-size: 12px; font-weight: 500;
    color: var(--noon-text-2);
    padding: 6px 12px;
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
    cursor: default;
  }
  .bd-page-nav a:hover { color: var(--noon-text); }
  .bd-page-nav a.on {
    color: var(--noon-text);
    border-bottom-color: var(--noon-orange);
  }

  /* Grid */
  .bd-grid {
    padding: 12px 16px 14px;
    display: flex; flex-direction: column; gap: 8px;
  }
  .bd-row-2 {
    display: grid; grid-template-columns: 1.4fr 1fr; gap: 8px;
  }

  /* Card primitive */
  .bd-card {
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 10px;
    padding: 14px 16px;
    display: flex; flex-direction: column; gap: 10px;
    position: relative;
    transition: border-color 200ms;
  }
  .bd-card.focused {
    border-color: var(--noon-orange);
    box-shadow: 0 0 0 3px var(--noon-orange-10);
  }

  .bd-card-h {
    display: flex; align-items: flex-start; justify-content: space-between;
    gap: 12px;
  }
  .bd-card-h-l { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  .bd-card-h-r { flex-shrink: 0; display: flex; gap: 8px; align-items: center; }
  .bd-eyebrow {
    font-family: var(--mono); font-size: 10px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.06em;
    font-weight: 500;
    white-space: nowrap;
  }
  .bd-card-title {
    font-size: 18px; font-weight: 600;
    letter-spacing: -0.01em;
    color: var(--noon-text);
    line-height: 1.2;
    font-variant-numeric: tabular-nums;
  }

  /* Plan card */
  .bd-plan {
    flex-direction: row;
    align-items: stretch;
    padding: 16px 20px;
    background: linear-gradient(135deg, var(--noon-white), var(--noon-canvas));
  }
  .bd-plan-l { flex: 1; display: flex; flex-direction: column; gap: 6px; }
  .bd-plan-r {
    display: flex; flex-direction: column; gap: 6px;
    align-self: stretch; justify-content: center;
    border-left: 1px dashed var(--noon-border);
    padding-left: 18px;
  }
  .bd-plan-row { display: flex; align-items: center; gap: 10px; }
  .bd-plan-name {
    font-size: 20px; font-weight: 600;
    letter-spacing: -0.015em;
    margin: 0;
    line-height: 1;
  }
  .bd-plan-price {
    font-size: 26px; font-weight: 600;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    color: var(--noon-text);
  }
  .bd-plan-cycle {
    font-size: 13px; font-weight: 400;
    color: var(--noon-text-2);
    letter-spacing: 0;
  }
  .bd-plan-meta {
    display: flex; flex-wrap: wrap; gap: 8px;
    font-size: 11.5px;
    color: var(--noon-text-2);
  }
  .bd-plan-meta b { color: var(--noon-text); font-weight: 600; }
  .bd-dot { color: var(--noon-text-3); }

  /* Buttons */
  .bd-btn-primary {
    appearance: none; border: 0;
    background: var(--noon-orange); color: white;
    font: inherit; font-size: 12.5px; font-weight: 600;
    padding: 8px 14px; border-radius: 8px;
    cursor: default;
    display: inline-flex; align-items: center; gap: 6px;
    text-decoration: none;
    white-space: nowrap;
  }
  .bd-btn-primary:hover { background: #B53E1E; }
  .bd-btn-outline {
    appearance: none; border: 1px solid var(--noon-border);
    background: transparent; color: var(--noon-text);
    font: inherit; font-size: 12.5px; font-weight: 500;
    padding: 7px 14px; border-radius: 8px;
    cursor: default; white-space: nowrap;
  }
  .bd-btn-outline:hover { background: var(--noon-canvas); }
  .bd-btn-outline-sm {
    appearance: none; border: 1px solid var(--noon-border);
    background: transparent; color: var(--noon-text);
    font: inherit; font-size: 11.5px; font-weight: 500;
    padding: 4px 10px; border-radius: 6px;
    cursor: default;
  }
  .bd-btn-outline-sm:hover { background: var(--noon-canvas); }
  .bd-btn-ghost {
    appearance: none; border: 0; background: transparent;
    color: var(--noon-text-2);
    font: inherit; font-size: 12.5px; font-weight: 500;
    padding: 7px 14px; border-radius: 8px;
    cursor: default;
  }
  .bd-btn-ghost:hover { background: rgba(0,0,0,0.04); color: var(--noon-text); }
  .bd-btn-danger {
    appearance: none; border: 0;
    background: var(--state-critical); color: white;
    font: inherit; font-size: 12.5px; font-weight: 500;
    padding: 8px 14px; border-radius: 8px;
    cursor: default;
  }

  /* Status pill */
  .bd-status {
    display: inline-flex; align-items: center; gap: 4px;
    font-family: var(--mono); font-size: 10px;
    padding: 2px 7px; border-radius: 999px;
    font-weight: 500;
    text-transform: uppercase; letter-spacing: 0.05em;
  }
  .bd-status-success { background: color-mix(in srgb, var(--state-success) 12%, white); color: var(--state-success); }
  .bd-status-pro { background: var(--noon-orange-10); color: var(--noon-orange); }
  .bd-status-teams { background: rgba(74,144,217,0.14); color: var(--noon-ruler); }
  .bd-status-neutral { background: var(--noon-label-bg); color: var(--noon-text-2); }

  /* Credits */
  .bd-credits-num {
    font-size: 24px; font-weight: 600;
    color: var(--noon-text); letter-spacing: -0.015em;
  }
  .bd-credits-total {
    font-size: 16px; font-weight: 400;
    color: var(--noon-text-3); letter-spacing: 0;
  }
  .bd-bar {
    height: 6px; background: var(--noon-label-bg);
    border-radius: 999px; overflow: hidden;
  }
  .bd-bar-sm { height: 4px; }
  .bd-bar-fill {
    height: 100%; border-radius: 999px;
    transition: width 360ms cubic-bezier(.3,.7,.4,1);
  }
  .bd-bar-success .bd-bar-fill { background: var(--state-success); }
  .bd-bar-warning .bd-bar-fill { background: var(--state-warning); }
  .bd-bar-critical .bd-bar-fill { background: var(--state-critical); }
  .bd-meta-row {
    display: flex; justify-content: space-between;
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-2);
    gap: 8px;
  }
  .bd-meta-row > span:first-child { min-width: 0; }
  .bd-meta-row b { color: var(--noon-text); font-weight: 600; }

  /* Org reserve */
  .bd-orgreserve {
    margin-top: 12px; padding-top: 14px;
    border-top: 1px dashed var(--noon-border);
    display: flex; flex-direction: column; gap: 6px;
  }
  .bd-orgreserve-h {
    display: flex; align-items: baseline; justify-content: space-between; gap: 8px;
  }
  .bd-orgreserve-num {
    font-family: var(--mono); font-size: 11.5px;
    color: var(--noon-text-2);
  }
  .bd-orgreserve-num b { color: var(--noon-text); font-weight: 600; }
  .bd-orgreserve-note {
    font-size: 11.5px; color: var(--noon-text-3);
    line-height: 1.45;
    margin-top: 2px;
  }

  /* Auto-recharge */
  .bd-autorecharge-p {
    font-size: 12.5px; color: var(--noon-text-2);
    margin: 0; line-height: 1.5;
  }
  .bd-ar-config {
    display: flex; flex-direction: column; gap: 10px;
    transition: opacity 200ms;
  }
  .bd-ar-config-off { opacity: 0.45; pointer-events: none; }
  .bd-ar-row {
    display: flex; align-items: center; justify-content: space-between;
    gap: 12px;
  }
  .bd-ar-row label {
    font-size: 12.5px; color: var(--noon-text);
    flex: 1; min-width: 0;
  }
  .bd-ar-input {
    display: inline-flex; align-items: center; gap: 6px;
    border: 1px solid var(--noon-border);
    background: var(--noon-canvas);
    border-radius: 6px;
    padding: 4px 10px;
    flex-shrink: 0;
  }
  .bd-ar-input input,
  .bd-ar-input select {
    appearance: none; border: 0; background: transparent;
    font: inherit; font-size: 12.5px; font-weight: 500;
    color: var(--noon-text); outline: none;
    font-variant-numeric: tabular-nums;
    text-align: right; width: auto;
  }
  .bd-ar-input input { width: 56px; }
  .bd-ar-input select { padding-right: 14px; cursor: default; }
  .bd-ar-suffix { font-family: var(--mono); font-size: 11px; color: var(--noon-text-3); }
  .bd-ar-cap {
    display: flex; align-items: center; gap: 10px;
    background: var(--noon-orange-10);
    padding: 9px 12px; border-radius: 6px;
    border: 1px solid color-mix(in srgb, var(--noon-orange) 24%, transparent);
  }
  .bd-ar-cap .bd-eyebrow { color: var(--noon-orange); }
  .bd-ar-cap-num {
    font-size: 13px; font-weight: 600;
    color: var(--noon-text);
    font-variant-numeric: tabular-nums;
    margin-left: auto;
  }
  .bd-ar-cap-edit {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-orange);
    cursor: default;
    text-decoration: underline; text-underline-offset: 2px;
  }
  .bd-ar-foot {
    display: flex; align-items: flex-start; gap: 6px;
    font-size: 11px; line-height: 1.5;
    color: var(--noon-text-3);
    margin-top: 4px;
  }
  .bd-ar-foot svg { flex-shrink: 0; margin-top: 1px; }

  /* Toggle */
  .bd-toggle {
    appearance: none; border: 0; background: var(--noon-border);
    width: 34px; height: 20px; border-radius: 999px;
    position: relative; cursor: default;
    transition: background 200ms;
  }
  .bd-toggle.on { background: var(--noon-orange); }
  .bd-toggle-thumb {
    position: absolute; top: 2px; left: 2px;
    width: 16px; height: 16px;
    background: white; border-radius: 999px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.18);
    transition: transform 200ms cubic-bezier(.3,.7,.4,1);
  }
  .bd-toggle.on .bd-toggle-thumb { transform: translateX(14px); }

  /* Payment card */
  .bd-card-chip {
    display: flex; align-items: center; gap: 12px;
    padding: 12px;
    background: var(--noon-canvas);
    border-radius: 8px;
    border: 1px solid var(--noon-border);
  }
  .bd-card-brand { flex-shrink: 0; }
  .bd-card-info { flex: 1; min-width: 0; }
  .bd-card-num {
    font-size: 13px;
    font-variant-numeric: tabular-nums;
    color: var(--noon-text);
  }
  .bd-card-num b { font-weight: 600; }
  .bd-card-exp {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-3); margin-top: 2px;
  }
  .bd-card-extra {
    display: flex; align-items: center; justify-content: space-between;
    font-size: 12px;
    color: var(--noon-text);
  }
  .bd-card-link {
    font-family: var(--mono); font-size: 11px;
    color: var(--noon-orange);
    cursor: default;
    text-decoration: underline; text-underline-offset: 2px;
    align-self: flex-start;
    white-space: nowrap;
  }

  /* Spend */
  .bd-spend .bd-card-title { font-size: 28px; }
  .bd-spend-meta {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-3);
    margin-top: -8px;
  }
  .bd-spend-row {
    display: flex; justify-content: space-between;
    font-size: 12px; color: var(--noon-text-2);
    padding-top: 6px;
    border-top: 1px dashed var(--noon-border);
    white-space: nowrap;
  }
  .bd-spend-row:first-of-type { border-top: 0; padding-top: 8px; }
  .bd-spend-row b { color: var(--noon-text); font-weight: 600; font-variant-numeric: tabular-nums; }

  /* Usage link inside credits card meta row */
  .bd-usage-link {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-orange);
    cursor: default;
    text-decoration: underline; text-underline-offset: 2px;
    white-space: nowrap;
  }
  .bd-usage-link:hover { color: #B53E1E; }
  .bd-spend-link {
    font-family: var(--mono); font-size: 11px;
    color: var(--noon-orange);
    cursor: default;
    align-self: flex-start;
    text-decoration: underline; text-underline-offset: 2px;
    margin-top: 4px;
    white-space: nowrap;
  }

  /* Invoices table */
  .bd-table {
    display: flex; flex-direction: column;
    border: 1px solid var(--noon-border);
    border-radius: 8px;
    overflow: hidden;
  }
  .bd-tr {
    display: grid;
    grid-template-columns: 84px 1fr 66px 60px 52px;
    align-items: center;
    gap: 8px;
    padding: 7px 10px;
    border-bottom: 1px solid var(--noon-border);
    font-size: 11.5px;
  }
  .bd-tr:last-child { border-bottom: 0; }
  .bd-tr-h {
    background: var(--noon-canvas);
    font-family: var(--mono);
    font-size: 10px;
    color: var(--noon-text-2);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .bd-tr:hover:not(.bd-tr-h) { background: var(--noon-canvas); }
  .bd-td-date {
    font-family: var(--mono); font-size: 11.5px;
    color: var(--noon-text);
  }
  .bd-td-desc { display: flex; flex-direction: column; gap: 1px; }
  .bd-td-id {
    font-family: var(--mono); font-size: 10px;
    color: var(--noon-text-3);
  }
  .bd-td-amt {
    font-variant-numeric: tabular-nums;
    font-weight: 600;
    text-align: right;
  }
  .bd-td-status { text-align: left; }
  .bd-td-action { text-align: right; }
  .bd-td-dl {
    appearance: none; border: 1px solid var(--noon-border);
    background: var(--noon-white);
    color: var(--noon-text-2);
    font: inherit; font-size: 10.5px; font-weight: 500;
    padding: 4px 8px; border-radius: 5px;
    cursor: default;
    display: inline-flex; align-items: center; gap: 4px;
    font-family: var(--mono);
  }
  .bd-td-dl:hover { color: var(--noon-text); border-color: var(--noon-text-3); }

  /* Cancel sheet */
  .bd-sheet-backdrop {
    position: absolute; inset: 0;
    background: rgba(26,22,16,0.32);
    z-index: 20;
    animation: bd-fade 160ms ease-out;
  }
  @keyframes bd-fade { from { opacity: 0; } to { opacity: 1; } }
  .bd-sheet {
    position: absolute; left: 50%; top: 50%;
    transform: translate(-50%, -50%);
    width: 480px;
    background: var(--noon-white);
    border-radius: 14px;
    box-shadow: 0 32px 80px rgba(26,22,16,0.25);
    z-index: 21;
    overflow: hidden;
    animation: bd-sheet-in 220ms cubic-bezier(.3,.7,.4,1);
  }
  @keyframes bd-sheet-in {
    from { opacity: 0; transform: translate(-50%, -46%); }
    to   { opacity: 1; transform: translate(-50%, -50%); }
  }
  .bd-sheet-h {
    display: flex; align-items: flex-start; justify-content: space-between;
    padding: 18px 22px 12px;
  }
  .bd-sheet-title {
    font-size: 18px; font-weight: 600;
    letter-spacing: -0.01em;
    margin-top: 4px;
  }
  .bd-sheet-x {
    appearance: none; border: 0; background: transparent;
    width: 28px; height: 28px; border-radius: 6px;
    color: var(--noon-text-2); cursor: default;
    display: inline-flex; align-items: center; justify-content: center;
  }
  .bd-sheet-x:hover { background: rgba(0,0,0,0.04); color: var(--noon-text); }
  .bd-sheet-body {
    padding: 0 22px 16px;
    display: flex; flex-direction: column; gap: 8px;
  }
  .bd-sheet-row {
    display: grid; grid-template-columns: 120px 1fr;
    gap: 12px;
    align-items: baseline;
    font-size: 12.5px;
    padding: 6px 0;
  }
  .bd-sheet-row-h {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-3);
    text-transform: uppercase; letter-spacing: 0.06em;
  }
  .bd-sheet-row-v { color: var(--noon-text); }
  .bd-sheet-rule {
    height: 1px; background: var(--noon-border); margin: 8px 0;
  }
  .bd-sheet-p {
    font-size: 12.5px; line-height: 1.5;
    color: var(--noon-text-2);
    margin: 0;
    text-wrap: pretty;
  }
  .bd-sheet-foot {
    background: var(--noon-canvas);
    padding: 14px 22px;
    display: flex; align-items: center; justify-content: space-between;
    border-top: 1px solid var(--noon-border);
    gap: 8px;
  }
  .bd-sheet-foot .bd-btn-ghost { white-space: nowrap; padding: 8px 10px; font-size: 11.5px; }
  .bd-sheet-foot-r { display: flex; gap: 8px; }

  /* ── Auto top-up row (inside credits card) ───────────────────── */
  .bd-atu-row {
    display: flex; align-items: center; gap: 10px;
    margin-top: 10px;
    padding: 10px 12px;
    background: var(--noon-canvas);
    border: 1px solid var(--noon-border);
    border-radius: 8px;
    text-decoration: none; color: inherit;
    cursor: default;
    transition: border-color 140ms, background 140ms;
  }
  .bd-atu-row:hover { border-color: var(--noon-text-3); }
  .bd-atu-row.on {
    background: color-mix(in srgb, var(--state-success) 6%, white);
    border-color: color-mix(in srgb, var(--state-success) 26%, transparent);
  }
  .bd-atu-row.on:hover { border-color: var(--state-success); }
  .bd-atu-dot {
    width: 8px; height: 8px; border-radius: 999px;
    background: var(--noon-text-3);
    flex-shrink: 0;
  }
  .bd-atu-row.on .bd-atu-dot { background: var(--state-success); }
  .bd-atu-body {
    flex: 1; min-width: 0;
    display: flex; flex-direction: column; gap: 1px;
  }
  .bd-atu-label {
    font-size: 12.5px; font-weight: 500;
    color: var(--noon-text);
  }
  .bd-atu-label b { color: var(--state-success); font-weight: 600; }
  .bd-atu-muted { color: var(--noon-text-3); font-weight: 400; }
  .bd-atu-detail {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-2);
  }
  .bd-atu-link {
    font-family: var(--mono); font-size: 11px; font-weight: 500;
    color: var(--noon-orange);
    text-decoration: underline; text-underline-offset: 2px;
    flex-shrink: 0;
  }

  /* ── Auto-recharge summary (inside payment card) ─────────────── */
  .bd-payment-auto {
    margin-top: 8px; padding-top: 10px;
    border-top: 1px dashed var(--noon-border);
    display: flex; flex-direction: column; gap: 4px;
  }
  .bd-payment-auto-h {
    display: flex; align-items: center; gap: 6px;
  }
  .bd-payment-auto-dot {
    width: 6px; height: 6px; border-radius: 999px;
    background: var(--state-success);
  }
  .bd-payment-auto-h .bd-eyebrow { color: var(--state-success); }
  .bd-payment-auto-line {
    font-size: 12px;
    color: var(--noon-text);
    line-height: 1.45;
    text-wrap: pretty;
  }
  .bd-payment-auto-line b { font-weight: 600; font-variant-numeric: tabular-nums; }
  .bd-payment-auto-cap {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-3);
    margin-top: 2px;
  }
  .bd-payment-auto-cap b { color: var(--noon-text-2); font-weight: 600; }
`;

ReactDOM.createRoot(document.getElementById('root')).render(<App />);