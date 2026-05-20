// usage-detail.jsx — Per-seat AI credit consumption
// The page admins land on when they click "View usage detail →" from billing.
// Pro variant exists but is far shorter — single-user breakdown by model.
// ─────────────────────────────────────────────────────────────────────────

// ── Member data ─────────────────────────────────────────────────────────
// resetDate = the day their personal monthly cycle resets (their join day-of-
// month, simulated here with realistic spread). Each seat has its own cycle,
// independent of the org-level billing date.
const MEMBERS = [
  { id: 'sarah',   name: 'Sarah Chen',    role: 'Designer',     used: 312, allocated: 600, resetDate: 'May 28' },
  { id: 'marcus',  name: 'Marcus Liu',    role: 'Designer',     used: 480, allocated: 600, resetDate: 'May 22' },
  { id: 'priya',   name: 'Priya Patel',   role: 'Designer',     used: 120, allocated: 600, resetDate: 'Jun 04' },
  { id: 'james',   name: 'James Park',    role: 'Lead',         used: 89,  allocated: 600, resetDate: 'Jun 11' },
  { id: 'nivedita',name: 'Nivedita Rao',  role: 'Designer',     used: 547, allocated: 600, resetDate: 'May 24' },
  { id: 'arjun',   name: 'Arjun Mehta',   role: 'Design Lead',  used: 210, allocated: 600, resetDate: 'May 30' },
  { id: 'riya',    name: 'Riya Park',     role: 'Eng Lead',     used: 145, allocated: 600, resetDate: 'Jun 02' },
  { id: 'sam',     name: 'Sam Kim',       role: 'Sr. Manager',  used: 32,  allocated: 600, resetDate: 'Jun 14' },
  { id: 'taylor',  name: 'Taylor Singh',  role: 'Designer',     used: 398, allocated: 600, resetDate: 'May 26' },
  { id: 'mira',    name: 'Mira Adler',    role: 'Designer',     used: 220, allocated: 600, resetDate: 'Jun 07' },
  { id: 'devon',   name: 'Devon Reed',    role: 'Designer',     used: 510, allocated: 600, resetDate: 'May 23' },
  { id: 'leah',    name: 'Leah Owens',    role: 'Designer',     used: 67,  allocated: 600, resetDate: 'Jun 09' },
];

// ── Model split (Pro / single-user variant) ─────────────────────────────
const MODEL_SPLIT = [
  { id: 'best',     name: 'Best',     used: 184, share: 0.61, color: '#C84B27' },
  { id: 'balanced', name: 'Balanced', used: 96,  share: 0.32, color: '#4A90D9' },
  { id: 'fast',     name: 'Fast',     used: 0,   share: 0,    color: '#16A34A', note: 'Unlimited \u00b7 doesn\u2019t draw credits' },
];

// ── States ──────────────────────────────────────────────────────────────
const STATES = [
  {
    id: 'teams-default',
    label: 'Teams · default',
    focusLabel: 'Per-seat consumption',
    dims: { w: 760, h: 760 },
    data: {
      role: 'teams-admin',
      org: { used: 12480, total: 18000, reserve: { used: 1240, total: 5000 } },
      sort: 'usage',
    },
    notes: [
      {
        title: 'The page admins arrive at, not the page they avoid',
        body: 'Usage detail is the surface admins reach when they want to answer "who used the budget?" — not "what did I get charged for?". We split usage from spend deliberately: spend lives on billing, usage lives here. Mixing the two confuses both questions.',
      },
      {
        title: 'Sorted by usage, not alphabetical',
        body: 'Default sort is by credits used, descending. The interesting member is the one near the cap — they\'re the reason an admin opened this page. Alphabetical would put Arjun next to Devon for no reason; usage-sorted puts the right names at the top.',
      },
      {
        title: 'No per-action buttons',
        body: 'The handoff suggested a "Give more credits" button on each row. We pulled it. Allocating more credits is a workspace-level decision (top up the seat\'s allocation, or buy a top-up pack against the seat) — both happen through the existing top-up flow. Adding a Stripe-style button per row would create the impression of dozens of payment events, which is the opposite of how this should feel.',
      },
    ],
  },
  {
    id: 'teams-roles',
    label: 'Filter · Designers',
    focusLabel: 'Filtered to Designer role',
    dims: { w: 760, h: 760 },
    data: {
      role: 'teams-admin',
      org: { used: 12480, total: 18000, reserve: { used: 1240, total: 5000 } },
      sort: 'usage',
      filter: 'Designer',
    },
    notes: [
      {
        title: 'Role filter as a one-click pivot',
        body: 'Filtering by role is the second most common question — designers vs leads vs managers. Each role pill is a toggle; the table updates inline. No "Apply" button, no modal. The filter feels free.',
      },
      {
        title: 'Stat cards re-compute when filtered',
        body: 'The three summary stats at the top (active seats, total used, average per seat) re-compute against the filtered set. A filtered view answers a question; if the summary doesn\'t reflect the filter, the answer is wrong.',
      },
    ],
  },
  {
    id: 'pro',
    label: 'Pro · single user',
    focusLabel: 'Usage by model',
    dims: { w: 600, h: 580 },
    data: {
      role: 'pro',
      person: { used: 280, total: 1500 },
      sort: null,
    },
    notes: [
      {
        title: 'Same page name, different shape',
        body: 'A Pro user has no team to break down. The same /settings/usage-detail URL renders a single-person view: their balance, a per-model split (Best / Balanced / Fast), and a small project list. No table, no filters — there\'s only one row.',
      },
      {
        title: 'Fast is the explanation, not the metric',
        body: 'Fast model is unlimited on paid plans, so it doesn\'t draw credits. Putting it in the model split as zero with a one-line note ("Unlimited · doesn\u2019t draw credits") teaches the system in passing. We don\'t hide Fast just because it\'s free — its absence from the credit ledger is what makes it worth showing.',
      },
    ],
  },
];

function layersFor(stateId) {
  if (stateId === 'pro') {
    return [
      { name: '<UsageDetail>',     depth: 0, kind: 'comp', children: true },
      { name: '<BalanceCard />',   depth: 1, kind: 'comp' },
      { name: '<ModelSplit />',    depth: 1, kind: 'comp', focused: true, children: true },
      { name: '<ModelBar />',      depth: 2, kind: 'comp' },
      { name: '<ProjectList />',   depth: 1, kind: 'comp' },
    ];
  }
  const focus = stateId === 'teams-roles' ? 'filter' : 'table';
  return [
    { name: '<UsageDetail>',      depth: 0, kind: 'comp', children: true },
    { name: '<SummaryStats />',   depth: 1, kind: 'comp', focused: stateId === 'teams-roles' },
    { name: '<FilterBar />',      depth: 1, kind: 'comp', focused: focus === 'filter' },
    { name: '<MemberTable />',    depth: 1, kind: 'comp', focused: focus === 'table', children: true },
    { name: '<MemberRow />',      depth: 2, kind: 'comp' },
  ];
}

// ── Status helper ───────────────────────────────────────────────────────
function toneOf(pct) {
  if (pct >= 90) return 'critical';
  if (pct >= 70) return 'warning';
  return 'healthy';
}
function statusLabel(tone) {
  return { healthy: 'Healthy', warning: 'Warning', critical: 'Critical' }[tone];
}

// ── Member row ──────────────────────────────────────────────────────────
function MemberRow({ m }) {
  const pct = (m.used / m.allocated) * 100;
  const tone = toneOf(pct);
  return (
    <div className="ud-tr">
      <div className="ud-td-member">
        <span className="ud-avatar">{m.name.split(' ').map(p => p[0]).join('').slice(0,2)}</span>
        <span className="ud-name">{m.name}</span>
      </div>
      <div className="ud-td-role">{m.role}</div>
      <div className="ud-td-usage">
        <b>{m.used.toLocaleString()}</b>
        <span className="ud-of">/ {m.allocated.toLocaleString()}</span>
      </div>
      <div className="ud-td-bar">
        <div className={'ud-bar ud-bar-' + tone}>
          <div className="ud-bar-fill" style={{ width: `${Math.min(100, pct)}%` }}></div>
        </div>
        <span className="ud-bar-pct">{Math.round(pct)}%</span>
      </div>
      <div className="ud-td-reset">{m.resetDate}</div>
      <div className="ud-td-status">
        <span className={'ud-status ud-status-' + tone}>
          <span className="ud-status-dot"></span>
          {statusLabel(tone)}
        </span>
      </div>
    </div>
  );
}

// ── Member table ────────────────────────────────────────────────────────
function MemberTable({ members }) {
  return (
    <section className="ud-table-card">
      <div className="ud-table-note">
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
          <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.1"/>
          <path d="M6 5v3.5M6 3.2v0.4" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"/>
        </svg>
        Each seat’s monthly cycle resets on their join anniversary. Org billing is separate.
      </div>
      <div className="ud-tr ud-tr-h">
        <div>Member</div>
        <div>Role</div>
        <div>Used / Allocated</div>
        <div>Usage</div>
        <div>Credits reset</div>
        <div>Status</div>
      </div>
      {members.map(m => <MemberRow key={m.id} m={m}/>)}
    </section>
  );
}

// ── Summary stats ───────────────────────────────────────────────────────
function SummaryStats({ members, org }) {
  const totalUsed = members.reduce((s, m) => s + m.used, 0);
  const avg = members.length ? Math.round(totalUsed / members.length) : 0;
  const near = members.filter(m => m.used / m.allocated >= 0.7).length;

  return (
    <section className="ud-stats">
      <div className="ud-stat">
        <div className="ud-stat-eyebrow">Active seats</div>
        <div className="ud-stat-num">{members.length}</div>
      </div>
      <div className="ud-stat">
        <div className="ud-stat-eyebrow">Total used</div>
        <div className="ud-stat-num">{totalUsed.toLocaleString()}</div>
        <div className="ud-stat-foot">/ {org.total.toLocaleString()} this month</div>
      </div>
      <div className="ud-stat">
        <div className="ud-stat-eyebrow">Average / seat</div>
        <div className="ud-stat-num">{avg.toLocaleString()}</div>
      </div>
      <div className="ud-stat">
        <div className="ud-stat-eyebrow">Near cap</div>
        <div className="ud-stat-num">
          {near}
          {near > 0 && <span className="ud-stat-pill"> · 70%+</span>}
        </div>
      </div>
    </section>
  );
}

// ── Filter bar ──────────────────────────────────────────────────────────
function FilterBar({ filter, setFilter, sort, setSort }) {
  const roles = ['All roles', 'Designer', 'Lead', 'Sr. Manager', 'Eng Lead'];
  return (
    <div className="ud-filter">
      <div className="ud-filter-l">
        {roles.map(r => (
          <button key={r}
                  className={'ud-chip' + ((filter || 'All roles') === r ? ' on' : '')}
                  onClick={() => setFilter(r === 'All roles' ? null : r)}>
            {r}
          </button>
        ))}
      </div>
      <div className="ud-filter-r">
        <span className="ud-sort-lbl">Sort by</span>
        <select className="ud-sort" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="usage">Usage (high → low)</option>
          <option value="name">Name</option>
          <option value="allocated">Allocation</option>
        </select>
      </div>
    </div>
  );
}

// ── Pro / single-user view ──────────────────────────────────────────────
function ProUsage({ person }) {
  const total = MODEL_SPLIT.reduce((s, m) => s + m.used, 0) || 1;
  return (
    <div className="ud-pro">
      <section className="ud-card">
        <div className="ud-pro-h">
          <div>
            <div className="ud-eyebrow">This month</div>
            <div className="ud-pro-num">
              {person.used.toLocaleString()}
              <span className="ud-pro-total"> / {person.total.toLocaleString()}</span>
            </div>
            <div className="ud-pro-sub">credits used · resets May 28</div>
          </div>
          <a className="ud-pro-cta" href="topup.html">Top up →</a>
        </div>
      </section>

      <section className="ud-card">
        <div className="ud-eyebrow">By model</div>
        <div className="ud-models">
          {MODEL_SPLIT.map(m => (
            <div key={m.id} className="ud-model">
              <div className="ud-model-h">
                <span className="ud-model-dot" style={{ background: m.color }}></span>
                <span className="ud-model-name">{m.name}</span>
                <span className="ud-model-used">
                  {m.used === 0 ? '\u2014' : <><b>{m.used}</b> credits</>}
                </span>
              </div>
              <div className="ud-model-bar">
                <div className="ud-model-fill"
                     style={{
                       width: `${(m.used / total) * 100}%`,
                       background: m.color,
                     }}></div>
              </div>
              {m.note && <div className="ud-model-note">{m.note}</div>}
            </div>
          ))}
        </div>
      </section>

      <section className="ud-card">
        <div className="ud-eyebrow">Recent projects</div>
        <div className="ud-projects">
          <div className="ud-project">
            <span className="ud-project-name">sign-in.tsx</span>
            <span className="ud-project-meta">Tesla Cloud · 132 credits</span>
          </div>
          <div className="ud-project">
            <span className="ud-project-name">checkout-flow.tsx</span>
            <span className="ud-project-meta">Personal · 88 credits</span>
          </div>
          <div className="ud-project">
            <span className="ud-project-name">landing-v3.tsx</span>
            <span className="ud-project-meta">Personal · 60 credits</span>
          </div>
        </div>
      </section>
    </div>
  );
}

// ── Teams / admin view ──────────────────────────────────────────────────
function TeamsUsage({ state, setStateIdx }) {
  const { data } = state;
  const [filter, setFilter] = React.useState(data.filter || null);
  const [sort, setSort] = React.useState(data.sort || 'usage');

  React.useEffect(() => {
    setFilter(data.filter || null);
    setSort(data.sort || 'usage');
  }, [state.id]);

  const filtered = filter ? MEMBERS.filter(m => m.role === filter) : MEMBERS;
  const sorted = [...filtered].sort((a, b) => {
    if (sort === 'name') return a.name.localeCompare(b.name);
    if (sort === 'allocated') return b.allocated - a.allocated;
    return b.used - a.used;
  });

  return (
    <div className="ud-teams">
      <SummaryStats members={sorted} org={data.org}/>
      <FilterBar filter={filter} setFilter={setFilter} sort={sort} setSort={setSort}/>
      <MemberTable members={sorted}/>
    </div>
  );
}

// ── Page shell ──────────────────────────────────────────────────────────
function UsageDetail({ state, setStateIdx }) {
  const isPro = state.data.role === 'pro';
  return (
    <div className="ud-page">
      <div className="ud-page-h">
        <div className="ud-page-h-l">
          <div className="ud-page-eyebrow">
            <span className="ud-page-glyph"></span>
            <a href="billing-dashboard.html" className="ud-back">Billing &amp; usage</a>
            <span className="ud-bread-sep">/</span>
            Usage detail
          </div>
          <div className="ud-page-title">
            {isPro ? 'Your AI credit usage' : 'Per-seat AI credit usage'}
          </div>
          <div className="ud-page-sub">
            {isPro ? 'May 2026 \u00b7 your seat' : 'May 2026 \u00b7 Tesla Studio workspace'}
          </div>
        </div>
        <a href="billing-dashboard.html" className="ud-page-back">
          ← Back to billing
        </a>
      </div>

      {isPro
        ? <ProUsage person={state.data.person}/>
        : <TeamsUsage state={state} setStateIdx={setStateIdx}/>
      }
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
      <style>{UD_CSS}</style>
      <CanvasShell
        flowName="Usage detail"
        workspace={state.data.role === 'teams-admin' ? 'Tesla \u00b7 Studio' : 'Tesla \u00b7 Nivedita'}
        layers={layersFor(state.id)}
        states={STATES}
        stateIdx={stateIdx}
        setStateIdx={setStateIdx}
        framed={false}>
        <UsageDetail state={state} setStateIdx={setStateIdx}/>
      </CanvasShell>
    </>
  );
}

const UD_CSS = `
  /* Long-page surface — block layout for clean scroll. */
  .cs-shell .cs-stage {
    display: block;
    padding: 0;
    overflow: auto;
  }
  .cs-focus-body { display: block; width: 100%; }

  .ud-page {
    width: 100%;
    max-width: 820px;
    min-width: 0;
    margin: 24px auto 60px;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 24px 56px rgba(26,22,16,0.10);
    font-family: 'Inter', system-ui, sans-serif;
  }

  /* Header */
  .ud-page-h {
    background: var(--noon-canvas);
    padding: 18px 22px;
    border-bottom: 1px solid var(--noon-border);
    display: flex; align-items: flex-start; justify-content: space-between;
    gap: 16px;
  }
  .ud-page-h-l { display: flex; flex-direction: column; gap: 4px; }
  .ud-page-eyebrow {
    display: inline-flex; align-items: center; gap: 8px;
    font-family: var(--mono); font-size: 11px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.06em;
    flex-wrap: wrap;
  }
  .ud-page-glyph {
    width: 6px; height: 6px; border-radius: 999px;
    background: var(--noon-orange);
  }
  .ud-back {
    color: var(--noon-text-2);
    text-decoration: underline; text-underline-offset: 2px;
  }
  .ud-back:hover { color: var(--noon-orange); }
  .ud-bread-sep { color: var(--noon-text-3); }
  .ud-page-title {
    font-size: 20px; font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--noon-text);
    line-height: 1.1;
  }
  .ud-page-sub {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-3);
    margin-top: 2px;
    letter-spacing: 0.02em;
  }
  .ud-page-back {
    font-family: var(--mono); font-size: 11.5px;
    color: var(--noon-text-2);
    text-decoration: underline; text-underline-offset: 2px;
    white-space: nowrap;
    align-self: center;
  }
  .ud-page-back:hover { color: var(--noon-orange); }

  .ud-eyebrow {
    font-family: var(--mono); font-size: 10px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.06em;
    font-weight: 500;
  }

  .ud-card {
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 10px;
    padding: 14px 18px;
  }

  /* ── Teams view ───────────────────────────────────────────────── */
  .ud-teams {
    padding: 18px 20px 20px;
    display: flex; flex-direction: column; gap: 14px;
  }

  /* Summary stats */
  .ud-stats {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }
  .ud-stat {
    background: var(--noon-canvas);
    border: 1px solid var(--noon-border);
    border-radius: 8px;
    padding: 10px 14px;
    display: flex; flex-direction: column; gap: 4px;
  }
  .ud-stat-eyebrow {
    font-family: var(--mono); font-size: 9.5px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.06em;
    font-weight: 500;
  }
  .ud-stat-num {
    font-size: 22px; font-weight: 600;
    letter-spacing: -0.015em;
    line-height: 1;
    color: var(--noon-text);
    font-variant-numeric: tabular-nums;
    display: inline-flex; align-items: baseline; gap: 4px;
  }
  .ud-stat-pill {
    font-family: var(--mono); font-size: 10px;
    color: var(--state-warning);
    font-weight: 500;
    letter-spacing: 0.02em;
  }
  .ud-stat-foot {
    font-family: var(--mono); font-size: 10px;
    color: var(--noon-text-3);
    margin-top: -2px;
  }

  /* Filter bar */
  .ud-filter {
    display: flex; align-items: center; justify-content: space-between;
    gap: 14px;
  }
  .ud-filter-l { display: flex; gap: 4px; flex-wrap: wrap; }
  .ud-chip {
    appearance: none; border: 1px solid var(--noon-border);
    background: var(--noon-white);
    color: var(--noon-text-2);
    font: inherit; font-size: 11.5px; font-weight: 500;
    padding: 5px 11px; border-radius: 999px;
    cursor: default;
  }
  .ud-chip:hover { color: var(--noon-text); border-color: var(--noon-text-3); }
  .ud-chip.on {
    background: var(--noon-orange);
    border-color: var(--noon-orange);
    color: white;
  }
  .ud-filter-r {
    display: inline-flex; align-items: center; gap: 8px;
    flex-shrink: 0;
  }
  .ud-sort-lbl {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-2);
  }
  .ud-sort {
    appearance: none;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 6px;
    padding: 5px 28px 5px 10px;
    font: inherit; font-size: 11.5px;
    color: var(--noon-text);
    cursor: default;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 10 10' fill='none'%3E%3Cpath d='M2 4l3 3 3-3' stroke='%237A7065' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
    background-position: right 8px center;
    background-repeat: no-repeat;
  }

  /* Table */
  .ud-table-card {
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 10px;
    overflow: hidden;
  }
  .ud-tr {
    display: grid;
    grid-template-columns: 1.5fr 0.9fr 1fr 1.4fr 0.85fr 0.85fr;
    align-items: center;
    gap: 12px;
    padding: 10px 16px;
    border-bottom: 1px solid var(--noon-border);
    font-size: 12.5px;
  }
  .ud-tr:last-child { border-bottom: 0; }
  .ud-tr-h {
    background: var(--noon-canvas);
    font-family: var(--mono);
    font-size: 10px;
    color: var(--noon-text-2);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .ud-tr:hover:not(.ud-tr-h) { background: var(--noon-canvas); }

  .ud-td-member { display: inline-flex; align-items: center; gap: 8px; min-width: 0; }
  .ud-avatar {
    width: 24px; height: 24px; border-radius: 999px;
    background: linear-gradient(135deg, #C84B27, #B53E1E);
    color: white;
    font-family: var(--mono); font-size: 9px; font-weight: 600;
    display: inline-flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .ud-name { font-weight: 500; color: var(--noon-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ud-td-role { color: var(--noon-text-2); font-size: 11.5px; }
  .ud-td-usage {
    font-variant-numeric: tabular-nums;
    font-size: 12px;
  }
  .ud-td-usage b { font-weight: 600; }
  .ud-of { color: var(--noon-text-3); font-family: var(--mono); }
  .ud-td-bar {
    display: flex; align-items: center; gap: 8px;
  }
  .ud-bar {
    flex: 1;
    height: 6px;
    background: var(--noon-label-bg);
    border-radius: 999px; overflow: hidden;
  }
  .ud-bar-fill {
    height: 100%; border-radius: 999px;
    transition: width 360ms cubic-bezier(.3,.7,.4,1);
  }
  .ud-bar-healthy .ud-bar-fill   { background: var(--state-success); }
  .ud-bar-warning .ud-bar-fill   { background: var(--state-warning); }
  .ud-bar-critical .ud-bar-fill  { background: var(--state-critical); }
  .ud-bar-pct {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-2);
    font-variant-numeric: tabular-nums;
    min-width: 32px; text-align: right;
  }
  .ud-td-status { justify-self: start; }
  .ud-td-reset {
    font-family: var(--mono); font-size: 11px;
    color: var(--noon-text-2);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .ud-table-note {
    display: flex; align-items: center; gap: 8px;
    padding: 10px 16px;
    background: var(--noon-canvas);
    border-bottom: 1px solid var(--noon-border);
    font-size: 11.5px;
    color: var(--noon-text-2);
    line-height: 1.45;
  }
  .ud-table-note svg { flex-shrink: 0; color: var(--noon-text-3); }
  .ud-status {
    display: inline-flex; align-items: center; gap: 5px;
    font-family: var(--mono); font-size: 10px;
    padding: 2px 7px; border-radius: 999px;
    font-weight: 500; text-transform: uppercase; letter-spacing: 0.04em;
  }
  .ud-status-dot { width: 6px; height: 6px; border-radius: 999px; }
  .ud-status-healthy {
    background: color-mix(in srgb, var(--state-success) 12%, white);
    color: var(--state-success);
  }
  .ud-status-healthy .ud-status-dot { background: var(--state-success); }
  .ud-status-warning {
    background: color-mix(in srgb, var(--state-warning) 14%, white);
    color: var(--state-warning);
  }
  .ud-status-warning .ud-status-dot { background: var(--state-warning); }
  .ud-status-critical {
    background: color-mix(in srgb, var(--state-critical) 12%, white);
    color: var(--state-critical);
  }
  .ud-status-critical .ud-status-dot { background: var(--state-critical); }

  /* ── Pro / single-user view ──────────────────────────────────── */
  .ud-pro {
    padding: 18px 20px 20px;
    display: flex; flex-direction: column; gap: 12px;
  }
  .ud-pro-h {
    display: flex; align-items: flex-start; justify-content: space-between;
    gap: 16px;
  }
  .ud-pro-num {
    font-size: 28px; font-weight: 600;
    letter-spacing: -0.02em;
    line-height: 1;
    margin-top: 4px;
    font-variant-numeric: tabular-nums;
  }
  .ud-pro-total {
    font-size: 16px; font-weight: 400;
    color: var(--noon-text-3);
    letter-spacing: 0;
  }
  .ud-pro-sub {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-2);
    margin-top: 4px;
  }
  .ud-pro-cta {
    align-self: center;
    background: var(--noon-orange); color: white;
    font-size: 12.5px; font-weight: 600;
    padding: 8px 14px; border-radius: 8px;
    text-decoration: none;
  }
  .ud-pro-cta:hover { background: #B53E1E; }

  .ud-models {
    margin-top: 10px;
    display: flex; flex-direction: column; gap: 12px;
  }
  .ud-model { display: flex; flex-direction: column; gap: 5px; }
  .ud-model-h {
    display: flex; align-items: center; gap: 8px;
    font-size: 12.5px;
  }
  .ud-model-dot {
    width: 8px; height: 8px; border-radius: 999px;
  }
  .ud-model-name { flex: 1; font-weight: 500; }
  .ud-model-used {
    font-family: var(--mono); font-size: 11px;
    color: var(--noon-text-2);
    font-variant-numeric: tabular-nums;
  }
  .ud-model-used b { color: var(--noon-text); font-weight: 600; }
  .ud-model-bar {
    height: 5px;
    background: var(--noon-label-bg);
    border-radius: 999px; overflow: hidden;
  }
  .ud-model-fill {
    height: 100%; border-radius: 999px;
    transition: width 360ms cubic-bezier(.3,.7,.4,1);
  }
  .ud-model-note {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-3);
    margin-top: 2px;
  }

  .ud-projects {
    margin-top: 8px;
    display: flex; flex-direction: column;
  }
  .ud-project {
    display: flex; justify-content: space-between;
    padding: 8px 0;
    border-top: 1px dashed var(--noon-border);
    font-size: 12.5px;
  }
  .ud-project:first-child { border-top: 0; }
  .ud-project-name { font-weight: 500; color: var(--noon-text); }
  .ud-project-meta { font-family: var(--mono); font-size: 11px; color: var(--noon-text-2); }
`;

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
