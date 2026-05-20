// plan-switch.jsx — Mid-cycle plan switch with transparent proration
// Reached from billing-dashboard's "Switch plan" button. The page exists to
// show the math, not hide it. Anatomy:
//   ┌───────────┬────────────┐  Header
//   │  Current  │   →   New  │  Side-by-side plan summary
//   └───────────┴────────────┘
//   ┌─────────────────────────┐  Proration ledger (line items + total)
//   │  Days left in cycle     │
//   │  Credit for unused time │
//   │  New plan charge        │
//   │  ─────────────────────  │
//   │  Net due today          │
//   └─────────────────────────┘
//   [ Confirm switch ]
// ─────────────────────────────────────────────────────────────────────────

// ── Plan reference (shared with pricing page) ───────────────────────────
const PLANS = {
  free: { name: 'Free', monthly: 0, annual: 0, credits: 50, label: 'Free' },
  'pro-monthly': { name: 'Pro', monthly: 24, cycle: 'monthly', credits: 1500, label: 'Pro · monthly' },
  'pro-annual': { name: 'Pro', monthly: 19, cycle: 'annual', annualTotal: 228, credits: 1800, label: 'Pro · annual' },
  'teams-monthly': { name: 'Teams', monthly: 20, cycle: 'monthly · per seat', credits: 1500, label: 'Teams · monthly', perSeat: true },
  'teams-annual': { name: 'Teams', monthly: 16, cycle: 'annual · per seat', credits: 1800, label: 'Teams · annual', perSeat: true }
};

// Today is May 20, the current Pro monthly cycle started Apr 28 → ends May 28.
// 8 of 30 days remaining.
const CYCLE = {
  start: 'Apr 28',
  end: 'May 28',
  daysLeft: 8,
  daysTotal: 30
};

function proratedCredit(currentAmount, daysLeft, daysTotal) {
  return +(currentAmount * daysLeft / daysTotal).toFixed(2);
}

// ── States ──────────────────────────────────────────────────────────────
const STATES = [
{
  id: 'pro-monthly-to-annual',
  label: 'Pro · monthly → annual',
  focusLabel: 'Same plan, annual billing',
  dims: { w: 760, h: 760 },
  data: {
    from: 'pro-monthly',
    to: 'pro-annual',
    seats: 1
  },
  notes: [
  {
    title: 'Lead with credits, not dollars',
    body: 'Designers don\'t move from monthly to annual to save money — they move because the same dollar now buys 20% more AI capacity. The header reads "+300 credits/month" before it reads "save $60/year". Pricing leads with the metric the designer actually uses.'
  },
  {
    title: 'Show the math, hide nothing',
    body: 'The proration ledger is in plain English: 8 days left in this cycle, credit for unused time, new annual charge, total due. We could roll it into one number ("Net $221.60") but that\'s the move of a billing system that doesn\'t trust its users. Designers are sophisticated; treat them that way.'
  }]

},
{
  id: 'pro-to-teams',
  label: 'Pro → Teams',
  focusLabel: 'Plan + structure change',
  dims: { w: 760, h: 800 },
  data: {
    from: 'pro-monthly',
    to: 'teams-monthly',
    seats: 3
  },
  notes: [
  {
    title: 'Two changes in one switch',
    body: 'Moving from Pro to Teams isn\'t just a price bump — it adds a seat picker, a billing-cycle decision, an org reserve pool, and admin responsibilities. We surface all four upfront: the New plan card shows the seat count picker inline, and a small banner above explains "You become the admin of this workspace".'
  },
  {
    title: 'Seat minimum is 3',
    body: 'Teams starts at 3 seats. The picker defaults to 3 with hint copy ("invite more later"). Defaulting to 5 or 10 would tip into "we want more revenue" — defaulting to the floor signals "start small, grow if you need to".'
  }]

},
{
  id: 'teams-monthly-to-annual',
  label: 'Teams · monthly → annual',
  focusLabel: 'Teams annual · 12 seats',
  dims: { w: 760, h: 760 },
  data: {
    from: 'teams-monthly',
    to: 'teams-annual',
    seats: 12
  },
  notes: [
  {
    title: 'The math is bigger, the page is the same',
    body: '12 seats × $20 monthly → 12 seats × $16 annual is a ~$11,520 commitment for the year. The ledger shows the prorated credit ($64 for 8 unused days), the new annual charge, and the total — exact same layout as the Pro flow. Big numbers don\'t deserve a different page; they deserve the same clarity.'
  },
  {
    title: 'Credits scale with the plan, not seats',
    body: 'Annual still gives 20% more credits per seat. We surface this prominently because for a 12-person team, +20% means +3,600 credits/month going into the org reserve pool. The credits story is more compelling than the dollar story at this scale.'
  }]

},
{
  id: 'free-to-pro',
  label: 'Free → Pro',
  focusLabel: 'No proration, just upgrade',
  dims: { w: 760, h: 660 },
  data: {
    from: 'free',
    to: 'pro-monthly',
    seats: 1
  },
  notes: [
  {
    title: 'No credit to prorate against',
    body: 'Free users have nothing to credit back, so we skip the proration ledger entirely and replace it with a one-line "Starting today" pill. The math collapses to just "$24/month, first charge today, renews May 20 next month". Same page, leaner contents.'
  },
  {
    title: 'No credit-to-credit conversion',
    body: 'The user\'s 50 unused Free credits don\'t convert into Pro credits. We acknowledge this in fine print under the new plan ("Your Free credits are replaced by Pro\'s 1,500 monthly allowance") to avoid surprise. Carry-over would create accounting drama for almost no real benefit.'
  }]

},
{
  id: 'downgrade',
  label: 'Downgrade · placeholder',
  focusLabel: 'Downgrade · not yet built',
  dims: { w: 540, h: 460 },
  data: {
    from: 'pro-monthly',
    to: 'free',
    seats: 1,
    isDowngrade: true
  },
  notes: [
  {
    title: 'Honest "not yet built"',
    body: 'Downgrade is genuinely harder than upgrade — it requires export warnings, data-retention notices, billing-cycle decisions, and a real "are you sure" moment. We didn\'t build it because the case study doesn\'t require it. Pretending to handle it with a half-built screen would be worse than admitting it\'s out of scope.'
  },
  {
    title: 'What this would look like',
    body: 'The full flow would: (1) confirm what\'s lost (premium models, history depth, support tier), (2) offer one-click data exports, (3) schedule the downgrade for the end of the current cycle (not immediately — they paid for the time), and (4) let them undo it before the cycle closes. About 4 states; happy to build it next.'
  }]

}];


function layersFor(stateId) {
  if (stateId === 'downgrade') {
    return [
    { name: '<PlanSwitch>', depth: 0, kind: 'comp', children: true },
    { name: '<DowngradePlaceholder/>', depth: 1, kind: 'comp', focused: true }];

  }
  return [
  { name: '<PlanSwitch>', depth: 0, kind: 'comp', children: true },
  { name: '<TransitionHeader/>', depth: 1, kind: 'comp' },
  { name: '<PlanCompare/>', depth: 1, kind: 'comp', children: true },
  { name: '<CurrentPlanCard/>', depth: 2, kind: 'comp' },
  { name: '<NewPlanCard/>', depth: 2, kind: 'comp' },
  ...(stateId === 'pro-to-teams' ? [{ name: '<SeatPicker/>', depth: 3, kind: 'comp' }] : []),
  { name: '<ProrationLedger/>', depth: 1, kind: 'comp', focused: true, children: true },
  { name: '<LedgerLine/>', depth: 2, kind: 'comp' },
  { name: '<ConfirmCTA/>', depth: 1, kind: 'comp' }];

}

// ── Plan card (used for both Current and New) ───────────────────────────
function PlanCard({ planId, label, side, seats, onSeatsChange }) {
  const p = PLANS[planId];
  const isFree = p.monthly === 0;
  const isAnnual = p.cycle && p.cycle.includes('annual');
  const isTeams = p.perSeat;
  const isNew = side === 'new';

  return (
    <div className={'ps-plan ' + (isNew ? 'ps-plan-new' : 'ps-plan-current')}>
      <div className="ps-plan-eyebrow">{label}</div>
      <div className="ps-plan-name">
        {p.name}
        <span className="ps-plan-cycle">{p.cycle || (isFree ? 'forever' : '')}</span>
      </div>

      <div className="ps-plan-price">
        {isFree ?
        <span className="ps-plan-price-num">$0</span> :

        <>
            <span className="ps-plan-price-num">${p.monthly}</span>
            <span className="ps-plan-price-suf">
              /{isTeams ? 'seat/' : ''}mo{isAnnual && p.annualTotal ? ` · billed ${isTeams && seats > 1 ? `$${(p.annualTotal * seats).toLocaleString()}` : `$${p.annualTotal}`}/yr` : ''}
            </span>
          </>
        }
      </div>

      <div className="ps-plan-credits">
        <span className="ps-plan-credits-num">{(p.credits * (isTeams ? seats : 1)).toLocaleString()}</span>
        <span className="ps-plan-credits-suf">credits / month{isTeams && seats > 1 ? ` (${seats} seats)` : ''}</span>
      </div>

      {isTeams && isNew && onSeatsChange &&
      <div className="ps-seats">
          <div className="ps-seats-h">Starting seats</div>
          <div className="ps-seats-ctrl">
            <button onClick={() => onSeatsChange(Math.max(3, seats - 1))}>−</button>
            <span className="ps-seats-num">{seats}</span>
            <button onClick={() => onSeatsChange(seats + 1)}>+</button>
          </div>
          <div className="ps-seats-hint">Minimum 3 · invite more later</div>
        </div>
      }
    </div>);

}

// ── Proration ledger ───────────────────────────────────────────────────
function ProrationLedger({ from, to, seats, isFreeStart }) {
  const fromPlan = PLANS[from];
  const toPlan = PLANS[to];
  const isTeamsTo = toPlan.perSeat;
  const newAmount = toPlan.annualTotal ?
  toPlan.annualTotal * (isTeamsTo ? seats : 1) :
  toPlan.monthly * (isTeamsTo ? seats : 1);
  const fromAmount = fromPlan.monthly * (fromPlan.perSeat ? seats : 1);
  const proratedRefund = isFreeStart ? 0 : proratedCredit(fromAmount, CYCLE.daysLeft, CYCLE.daysTotal);
  const dueToday = Math.max(0, +(newAmount - proratedRefund).toFixed(2));

  // The "credit basis" line — what the from-plan would have cost over the
  // remaining 8 days at the monthly rate. Helps the user verify the math.
  if (isFreeStart) {
    return (
      <div className="ps-ledger ps-ledger-free">
        <div className="ps-ledger-h">
          <div>Starting today</div>
        </div>
        <div className="ps-ledger-row ps-ledger-total">
          <div>Due today</div>
          <div>${newAmount.toFixed(2)}</div>
        </div>
        <div className="ps-ledger-foot">
          Renews {toPlan.cycle === 'annual' ? 'in 12 months' : 'monthly on the 20th'} · cancel anytime
        </div>
      </div>);

  }

  return (
    <div className="ps-ledger">
      <div className="ps-ledger-h">
        <div>COST BREAKDOWN</div>
        <div className="ps-ledger-cycle">
          Today is May 20 · current cycle ends {CYCLE.end}
        </div>
      </div>

      <div className="ps-ledger-row">
        <div className="ps-ledger-l">
          <span className="ps-ledger-lbl">Days left in current cycle</span>
          <span className="ps-ledger-detail">
            {CYCLE.daysLeft} of {CYCLE.daysTotal} days remaining on {fromPlan.label}
          </span>
        </div>
        <div className="ps-ledger-r ps-ledger-neutral">{CYCLE.daysLeft} / {CYCLE.daysTotal}</div>
      </div>

      <div className="ps-ledger-row">
        <div className="ps-ledger-l">
          <span className="ps-ledger-lbl">Credit for unused time</span>
          <span className="ps-ledger-detail">
            ${fromAmount.toFixed(2)} × ({CYCLE.daysLeft} / {CYCLE.daysTotal})
          </span>
        </div>
        <div className="ps-ledger-r ps-ledger-credit">− ${proratedRefund.toFixed(2)}</div>
      </div>

      <div className="ps-ledger-row">
        <div className="ps-ledger-l">
          <span className="ps-ledger-lbl">
            {toPlan.annualTotal ? `${toPlan.label} (12-month commitment)` : `${toPlan.label} this cycle`}
          </span>
          <span className="ps-ledger-detail">
            {toPlan.annualTotal ?
            `$${toPlan.monthly} × ${isTeamsTo ? `${seats} seats × ` : ''}12 months` :
            `$${toPlan.monthly}/mo${isTeamsTo ? ` × ${seats} seats` : ''}`}
          </span>
        </div>
        <div className="ps-ledger-r">+ ${newAmount.toFixed(2)}</div>
      </div>

      <div className="ps-ledger-rule"></div>

      <div className="ps-ledger-row ps-ledger-total">
        <div>Due today</div>
        <div>${dueToday.toFixed(2)}</div>
      </div>

      <div className="ps-ledger-foot">
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
          <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.1" />
          <path d="M6 5v3M6 3.2v0.4" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
        {toPlan.annualTotal ?
        `Next charge is $${newAmount.toLocaleString()} in 12 months. Cancel anytime; refunds pro-rated within 14 days.` :
        `Next charge is $${newAmount.toFixed(2)} on ${CYCLE.end}. Cancel anytime.`
        }
      </div>
    </div>);

}

// ── Transition header ──────────────────────────────────────────────────
function TransitionHeader({ from, to, seats }) {
  const fromPlan = PLANS[from];
  const toPlan = PLANS[to];
  const isTeamsTo = toPlan.perSeat;
  const isFreeStart = from === 'free';
  const isPro2Annual = from === 'pro-monthly' && to === 'pro-annual';
  const isPro2Teams = from === 'pro-monthly' && to === 'teams-monthly';
  const isTeamsAnnual = from === 'teams-monthly' && to === 'teams-annual';

  // Credit gain (the headline — designers care more than they care about $)
  const fromCredits = fromPlan.credits * (fromPlan.perSeat ? seats : 1);
  const toCredits = toPlan.credits * (isTeamsTo ? seats : 1);
  const creditDelta = toCredits - fromCredits;

  let headline;
  if (isPro2Annual) {
    headline = <>+{creditDelta.toLocaleString()} credits / month <span className="ps-head-sub">— $60 less per year, same Pro features</span></>;
  } else if (isPro2Teams) {
    headline = <>From solo to team <span className="ps-head-sub">— {toCredits.toLocaleString()} pooled credits, shared workspaces, admin tools</span></>;
  } else if (isTeamsAnnual) {
    headline = <>+{creditDelta.toLocaleString()} credits / month <span className="ps-head-sub">— $48/year saved per seat ({seats} seats)</span></>;
  } else if (isFreeStart) {
    headline = <>Welcome to Pro <span className="ps-head-sub">— {toCredits.toLocaleString()} credits / month, all premium models</span></>;
  } else {
    headline = 'Switch plan';
  }

  return (
    <div className="ps-head">
      <div className="ps-eyebrow">
        <span className="ps-eyebrow-dot"></span>
        <a href="billing-dashboard.html" className="ps-back-link">Billing &amp; usage</a>
        <span className="ps-bread-sep">/</span>
        Switch plan
      </div>
      <div className="ps-head-title">{headline}</div>
    </div>);

}

// ── Downgrade placeholder ──────────────────────────────────────────────
function DowngradePlaceholder() {
  return (
    <div className="ps-downgrade">
      <div className="ps-downgrade-icon">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M12 6v8m0 4v0.5M12 2a10 10 0 100 20 10 10 0 000-20z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="ps-downgrade-eyebrow">Downgrade flow · not yet built</div>
      <div className="ps-downgrade-h">We didn't ship downgrade for this prototype</div>
      <div className="ps-downgrade-p">
        Downgrade is harder than upgrade — it needs export warnings, data-retention notices, and a "we paid for the time, you keep it until the cycle ends" model. Out of scope for this case study, but here's the rough shape:
      </div>
      <div className="ps-downgrade-list">
        <div>1.&nbsp; Confirm what's lost (Balanced &amp; Best, 30-day history, support tier)</div>
        <div>2.&nbsp; Offer one-click project export</div>
        <div>3.&nbsp; Schedule downgrade for May 28 (cycle end), not today</div>
        <div>4.&nbsp; Allow "undo" before the cycle closes</div>
      </div>
      <div className="ps-downgrade-foot">
        About 4 states. Talk to support to downgrade today.
      </div>
    </div>);

}

// ── Main page ──────────────────────────────────────────────────────────
function PlanSwitch({ state, setStateIdx }) {
  const d = state.data;
  const [seats, setSeats] = React.useState(d.seats);
  React.useEffect(() => {setSeats(d.seats);}, [state.id]);

  if (d.isDowngrade) {
    return <div className="ps-page ps-page-downgrade"><DowngradePlaceholder /></div>;
  }

  const fromPlan = PLANS[d.from];
  const toPlan = PLANS[d.to];
  const isFreeStart = d.from === 'free';
  const isTeamsTo = toPlan.perSeat;

  // Effective seats (Pro = 1, Teams = picker value)
  const effectiveSeats = isTeamsTo ? seats : 1;

  return (
    <div className="ps-page">
      <TransitionHeader from={d.from} to={d.to} seats={effectiveSeats} />

      <div className="ps-compare">
        <PlanCard planId={d.from} label="Current" side="current" seats={d.from === 'teams-monthly' ? d.seats : 1} />
        <div className="ps-arrow">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M3 9h12M11 5l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <PlanCard
          planId={d.to}
          label="New"
          side="new"
          seats={effectiveSeats}
          onSeatsChange={isTeamsTo && d.from === 'pro-monthly' ? setSeats : undefined} />
      </div>

      {/* Admin role pill on Pro → Teams */}
      {d.from === 'pro-monthly' && d.to === 'teams-monthly' &&
      <div className="ps-admin-pill">
          <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
            <path d="M7 2l1.6 3.4L12 6l-3 2.5.8 3.5L7 10.2 4.2 12 5 8.5 2 6l3.4-0.6z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          </svg>
          <span>You become the <b>admin</b> of this Teams workspace</span>
        </div>
      }

      <ProrationLedger from={d.from} to={d.to} seats={effectiveSeats} isFreeStart={isFreeStart} />

      <div className="ps-actions">
        <a className="ps-cancel" href="billing-dashboard.html">Cancel</a>
        <button className="ps-confirm">
          {isFreeStart ? `Start ${toPlan.name} — ` : `Confirm switch — `}
          ${isFreeStart ?
          toPlan.annualTotal ? `${(toPlan.annualTotal * effectiveSeats).toLocaleString()}` : `${toPlan.monthly * effectiveSeats}.00` :
          (() => {
            const newAmount = toPlan.annualTotal ?
            toPlan.annualTotal * effectiveSeats :
            toPlan.monthly * effectiveSeats;
            const fromAmount = fromPlan.monthly * (fromPlan.perSeat ? d.seats : 1);
            const refund = proratedCredit(fromAmount, CYCLE.daysLeft, CYCLE.daysTotal);
            return Math.max(0, +(newAmount - refund).toFixed(2)).toFixed(2);
          })()
          }
          {' '}Pay now
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
            <path d="M3 6h6M7 4l2 2-2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>);

}

// ── App ────────────────────────────────────────────────────────────────
function App() {
  // Parse ?from=…&to=… to pick the initial state
  const initialIdx = React.useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    const from = params.get('from');
    const to = params.get('to');
    if (from && to) {
      const match = STATES.findIndex((s) => s.data.from === from && s.data.to === to);
      if (match >= 0) return match;
    }
    return 0;
  }, []);

  const [stateIdx, setStateIdx] = React.useState(initialIdx);
  const state = STATES[stateIdx];

  React.useEffect(() => {
    const stage = document.querySelector('.cs-stage');
    if (stage) stage.scrollTop = 0;
  }, [stateIdx]);

  return (
    <>
      <style>{PS_CSS}</style>
      <CanvasShell
        flowName="Switch plan"
        workspace="Tesla · Nivedita"
        layers={layersFor(state.id)}
        states={STATES}
        stateIdx={stateIdx}
        setStateIdx={setStateIdx}
        framed={false}>
        <PlanSwitch state={state} setStateIdx={setStateIdx} />
      </CanvasShell>
    </>);

}

const PS_CSS = `
  /* Long-page surface — block layout for clean scroll. */
  .cs-shell .cs-stage {
    display: block;
    padding: 0;
    overflow: auto;
  }
  .cs-focus-body { display: block; width: 100%; }

  .ps-page {
    width: 100%;
    max-width: 760px;
    margin: 28px auto 60px;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 24px 56px rgba(26,22,16,0.10);
    font-family: 'Inter', system-ui, sans-serif;
  }
  .ps-page-downgrade { max-width: 520px; }

  /* Header */
  .ps-head {
    background: var(--noon-canvas);
    padding: 20px 28px 24px;
    border-bottom: 1px solid var(--noon-border);
  }
  .ps-eyebrow {
    display: inline-flex; align-items: center; gap: 7px;
    font-family: var(--mono); font-size: 11px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.06em;
    margin-bottom: 10px;
  }
  .ps-eyebrow-dot {
    width: 6px; height: 6px; border-radius: 999px;
    background: var(--noon-orange);
  }
  .ps-back-link {
    color: var(--noon-text-2);
    text-decoration: underline; text-underline-offset: 2px;
  }
  .ps-back-link:hover { color: var(--noon-orange); }
  .ps-bread-sep { color: var(--noon-text-3); }
  .ps-head-title {
    font-size: 22px; font-weight: 600;
    letter-spacing: -0.02em;
    line-height: 1.2;
    color: var(--noon-text);
    text-wrap: balance;
  }
  .ps-head-sub {
    color: var(--noon-text-2);
    font-weight: 400;
    font-size: 15px;
    margin-left: 4px;
  }

  /* Compare row */
  .ps-compare {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: 0;
    padding: 22px 24px 6px;
    align-items: stretch;
  }
  .ps-arrow {
    display: flex; align-items: center; justify-content: center;
    color: var(--noon-text-3);
    padding: 0 16px;
  }

  .ps-plan {
    border: 1px solid var(--noon-border);
    border-radius: 10px;
    padding: 14px 16px 16px;
    display: flex; flex-direction: column;
    gap: 4px;
    background: var(--noon-white);
  }
  .ps-plan-current {
    background: var(--noon-canvas);
    opacity: 0.85;
  }
  .ps-plan-new {
    border-color: var(--noon-orange);
    box-shadow: 0 0 0 3px var(--noon-orange-10);
  }
  .ps-plan-eyebrow {
    font-family: var(--mono); font-size: 10px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.06em;
    font-weight: 500;
  }
  .ps-plan-new .ps-plan-eyebrow { color: var(--noon-orange); }
  .ps-plan-name {
    font-size: 16px; font-weight: 600;
    letter-spacing: -0.01em;
    display: inline-flex; align-items: baseline; gap: 6px;
  }
  .ps-plan-cycle {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-2);
    font-weight: 400;
    letter-spacing: 0.02em;
  }
  .ps-plan-price {
    font-size: 22px; font-weight: 600;
    letter-spacing: -0.015em;
    font-variant-numeric: tabular-nums;
    line-height: 1.1;
    margin-top: 2px;
  }
  .ps-plan-price-suf {
    font-size: 11.5px; font-weight: 400;
    color: var(--noon-text-2);
    letter-spacing: 0;
    margin-left: 4px;
    font-family: var(--mono);
  }
  .ps-plan-credits {
    font-size: 12.5px;
    color: var(--noon-text);
    margin-top: 4px;
    font-variant-numeric: tabular-nums;
  }
  .ps-plan-credits-num { font-weight: 600; }
  .ps-plan-credits-suf {
    color: var(--noon-text-2);
    margin-left: 4px;
    font-size: 11.5px;
    font-family: var(--mono);
  }

  /* Seats picker */
  .ps-seats {
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px dashed var(--noon-border);
  }
  .ps-seats-h {
    font-family: var(--mono); font-size: 10px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.06em;
    margin-bottom: 6px;
  }
  .ps-seats-ctrl {
    display: inline-flex; align-items: center; gap: 6px;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 6px;
    padding: 2px;
  }
  .ps-seats-ctrl button {
    appearance: none; border: 0; background: transparent;
    width: 26px; height: 26px;
    color: var(--noon-text-2);
    font: inherit; font-size: 16px; font-weight: 500;
    border-radius: 4px;
    cursor: default;
  }
  .ps-seats-ctrl button:hover { background: var(--noon-canvas); color: var(--noon-text); }
  .ps-seats-num {
    min-width: 30px; text-align: center;
    font-size: 14px; font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .ps-seats-hint {
    font-family: var(--mono); font-size: 10px;
    color: var(--noon-text-3);
    margin-top: 4px;
  }

  /* Admin role pill */
  .ps-admin-pill {
    display: inline-flex; align-items: center; gap: 8px;
    margin: 6px 24px 0;
    padding: 8px 12px;
    background: rgba(74,144,217,0.10);
    border: 1px solid rgba(74,144,217,0.25);
    border-radius: 6px;
    font-size: 12px;
    color: var(--noon-text);
  }
  .ps-admin-pill svg { color: var(--noon-ruler); flex-shrink: 0; }
  .ps-admin-pill b { font-weight: 600; }

  /* Proration ledger */
  .ps-ledger {
    margin: 18px 24px 6px;
    padding: 18px 20px;
    background: var(--noon-canvas);
    border: 1px solid var(--noon-border);
    border-radius: 10px;
    display: flex; flex-direction: column; gap: 10px;
  }
  .ps-ledger-h {
    display: flex; align-items: center; justify-content: space-between;
    gap: 12px;
    margin-bottom: 2px;
  }
  .ps-ledger-h > div:first-child {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.06em;
    font-weight: 500;
  }
  .ps-ledger-cycle {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-3);
    font-variant-numeric: tabular-nums;
  }
  .ps-ledger-pill {
    font-family: var(--mono); font-size: 10px;
    background: color-mix(in srgb, var(--state-success) 14%, white);
    color: var(--state-success);
    padding: 3px 9px; border-radius: 999px;
    font-weight: 500;
  }
  .ps-ledger-row {
    display: flex; align-items: center; justify-content: space-between;
    gap: 12px;
    font-size: 12.5px;
  }
  .ps-ledger-l { display: flex; flex-direction: column; gap: 1px; }
  .ps-ledger-lbl { color: var(--noon-text); font-weight: 500; }
  .ps-ledger-detail {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-3);
  }
  .ps-ledger-r {
    font-variant-numeric: tabular-nums;
    font-weight: 600;
    color: var(--noon-text);
  }
  .ps-ledger-neutral { color: var(--noon-text-2); }
  .ps-ledger-credit { color: var(--state-success); }
  .ps-ledger-rule {
    height: 1px;
    background: var(--noon-border);
    margin: 4px 0;
  }
  .ps-ledger-total {
    font-size: 16px;
  }
  .ps-ledger-total > div:first-child {
    font-weight: 600; letter-spacing: -0.005em;
    color: var(--noon-text);
  }
  .ps-ledger-total > div:last-child {
    font-size: 22px; font-weight: 600;
    letter-spacing: -0.015em;
    font-variant-numeric: tabular-nums;
  }
  .ps-ledger-foot {
    display: flex; align-items: flex-start; gap: 6px;
    font-size: 11px; line-height: 1.45;
    color: var(--noon-text-2);
    margin-top: 4px;
    padding-top: 8px;
    border-top: 1px dashed var(--noon-border);
  }
  .ps-ledger-foot svg { color: var(--noon-text-3); flex-shrink: 0; margin-top: 1px; }
  .ps-ledger-free { padding-bottom: 16px; }

  /* Actions */
  .ps-actions {
    display: flex; gap: 10px; justify-content: flex-end;
    padding: 14px 24px 22px;
    align-items: center;
  }
  .ps-cancel {
    color: var(--noon-text-2);
    font-size: 12.5px; font-weight: 500;
    padding: 8px 14px; border-radius: 6px;
    text-decoration: none;
  }
  .ps-cancel:hover { background: var(--noon-canvas); color: var(--noon-text); }
  .ps-confirm {
    appearance: none; border: 0;
    background: var(--noon-orange); color: white;
    font: inherit; font-size: 13px; font-weight: 600;
    padding: 11px 18px; border-radius: 8px;
    cursor: default;
    display: inline-flex; align-items: center; gap: 6px;
  }
  .ps-confirm:hover { background: #B53E1E; }

  /* Downgrade placeholder */
  .ps-downgrade {
    padding: 32px 32px 28px;
    text-align: center;
    display: flex; flex-direction: column; align-items: center;
    gap: 6px;
  }
  .ps-downgrade-icon {
    width: 42px; height: 42px; border-radius: 999px;
    background: var(--noon-label-bg);
    color: var(--noon-text-2);
    display: inline-flex; align-items: center; justify-content: center;
    margin-bottom: 6px;
  }
  .ps-downgrade-eyebrow {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.06em;
    font-weight: 500;
  }
  .ps-downgrade-h {
    font-size: 17px; font-weight: 600;
    letter-spacing: -0.01em;
    color: var(--noon-text);
    margin-top: 2px;
  }
  .ps-downgrade-p {
    font-size: 12.5px; line-height: 1.55;
    color: var(--noon-text-2);
    margin-top: 6px;
    max-width: 42ch;
    text-wrap: pretty;
  }
  .ps-downgrade-list {
    margin-top: 14px;
    padding: 12px 16px;
    background: var(--noon-canvas);
    border: 1px dashed var(--noon-border);
    border-radius: 8px;
    text-align: left;
    font-size: 11.5px;
    line-height: 1.65;
    color: var(--noon-text);
    font-family: var(--mono);
  }
  .ps-downgrade-foot {
    margin-top: 12px;
    font-size: 11px;
    color: var(--noon-text-3);
  }
`;

ReactDOM.createRoot(document.getElementById('root')).render(<App />);