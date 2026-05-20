// pricing-page.jsx — Marketing pricing page content.
// Pure presentational component. Selectable elements carry data-noon-id so
// the canvas overlay (pricing-canvas.jsx) can light them up.

// ── Plan data ────────────────────────────────────────────────────────────
// premiumMonthly = the monthly premium-request allocation. Annual ×1.2.
// price.month / price.annual = per-month price displayed in each cycle.
const PLANS = [
{
  id: 'free',
  name: 'Free',
  tagline: 'See what dual-canvas feels like.',
  price: { month: 0, annual: 0 },
  priceSuffix: '',
  cta: 'Start free',
  ctaStyle: 'outline',
  premiumMonthly: 50,
  fastRequests: 'Unlimited',
  features: [
  'Full access to the canvas',
  '1 personal workspace',
  'Create up to 3 projects',
  'Community support'],

  note: 'No card required.'
},
{
  id: 'pro',
  name: 'Pro',
  tagline: 'For the designer who ships.',
  price: { month: 24, annual: 19 },
  priceSuffix: '/ month',
  cta: 'Get Pro',
  ctaStyle: 'primary',
  premiumMonthly: 1500,
  fastRequests: 'Unlimited',
  features: [
  '1 personal workspace',
  'All AI models — Fast, Balanced, Best',
  'Code export — React, Vue, Svelte, plain HTML',
  'Version history (30 days)',
  'Email support'],

  note: 'Cancel anytime. Pro-rated refund within 14 days.'
},
{
  id: 'teams',
  name: 'Teams',
  tagline: 'For teams designing the same product.',
  price: { month: 20, annual: 16 },
  priceSuffix: '/ seat / month',
  cta: 'Start a team',
  ctaStyle: 'primary',
  premiumMonthly: 1500,
  fastRequests: 'Unlimited',
  extraAllocation: { label: 'Org reserve pool' },
  features: [
  '3-seat minimum',
  'Shared workspaces & projects',
  'Roles — admin · designer · viewer',
  'Org reserve pool',
  'Centralized billing',
  'Google Workspace SSO',
  'Version history (unlimited)',
  'Priority support'],

  note: 'Billed per active seat each cycle.',
  emphasis: true
},
{
  id: 'enterprise',
  name: 'Enterprise',
  tagline: 'For procurement-led adoption.',
  price: { month: null, annual: null },
  priceSuffix: '',
  cta: 'Talk to sales',
  ctaStyle: 'outline',
  premiumMonthly: 'Custom',
  fastRequests: 'Unlimited',
  features: [
  'Everything in Teams',
  'SAML SSO & SCIM provisioning',
  'Audit logs & access reviews',
  '99.95% uptime SLA',
  'Net-30 invoicing & purchase orders',
  'Custom AI allocation & top-up pricing',
  'Dedicated CSM'],

  note: 'Annual contracts. Minimum 25 seats.'
}];


// ── PricingPage ──────────────────────────────────────────────────────────
function PricingPage({ cycle, setCycle, onSelect, selected, onOpenCanvas, canvasOpen }) {
  return (
    <div className="page" data-noon-id="page">
      <Nav onSelect={onSelect} selected={selected} onOpenCanvas={onOpenCanvas} canvasOpen={canvasOpen} />
      <Hero onSelect={onSelect} selected={selected} />
      <PlanGrid cycle={cycle} setCycle={setCycle} onSelect={onSelect} selected={selected} />
      <HowItWorks onSelect={onSelect} selected={selected} />
      <Faq onSelect={onSelect} selected={selected} />
      <FooterBar onSelect={onSelect} selected={selected} />
    </div>);

}

// ── NAV ──────────────────────────────────────────────────────────────────
function Nav({ onSelect, selected, onOpenCanvas, canvasOpen }) {
  return (
    <nav className="nav" data-noon-id="nav"
    data-sel={selected === 'nav' ? '1' : null}
    onClick={(e) => {e.stopPropagation();onSelect && onSelect('nav');}}>
      <div className="nav-l">
        <span className="nav-logo">
          <span className="logo-mark"></span>
          <b>Noon</b>
        </span>
        <span className="nav-links">
          <a>Product</a>
          <a className="active">Pricing</a>
          <a>Customers</a>
          <a>Docs</a>
          <a>Changelog</a>
        </span>
      </div>
      <div className="nav-r">
        {!canvasOpen && onOpenCanvas &&
        <button className="open-in-noon"
        onClick={(e) => {e.stopPropagation();onOpenCanvas();}}>
            <span className="oin-glyph"></span>
            Open in Noon
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
              <path d="M4 8L8 4M8 4H5M8 4V7" stroke="currentColor"
            strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        }
        <a className="btn-ghost">Sign in</a>
        <button className="btn-dark">Get started</button>
      </div>
    </nav>);

}

// ── HERO ─────────────────────────────────────────────────────────────────
function Hero({ onSelect, selected }) {
  return (
    <header className="hero">
      <div className="hero-inner">
        <span className="eyebrow" data-noon-id="hero-eyebrow"
        data-sel={selected === 'hero-eyebrow' ? '1' : null}
        onClick={(e) => {e.stopPropagation();onSelect && onSelect('hero-eyebrow');}}>
          <span className="tick"></span> Pricing · v1
        </span>
        <h1 className="hero-h1" data-noon-id="hero-h1"
        data-sel={selected === 'hero-h1' ? '1' : null}
        onClick={(e) => {e.stopPropagation();onSelect && onSelect('hero-h1');}}>
          Pricing for design that ships.
        </h1>
        <p className="hero-lede" data-noon-id="hero-lede"
        data-sel={selected === 'hero-lede' ? '1' : null}
        onClick={(e) => {e.stopPropagation();onSelect && onSelect('hero-lede');}}>
          The subscription is the access contract. AI credits are a monthly budget.
          We bill them as the separate things they are.
        </p>
      </div>
    </header>);

}

function CycleToggle({ cycle, setCycle, onSelect, selected }) {
  return (
    <div className="cycle" data-noon-id="cycle"
    data-sel={selected === 'cycle' ? '1' : null}
    onClick={(e) => {e.stopPropagation();onSelect && onSelect('cycle');}}>
      <div className="seg">
        <span className="seg-thumb" data-pos={cycle}></span>
        <button className={cycle === 'monthly' ? 'on' : ''}
        onClick={(e) => {e.stopPropagation();setCycle('monthly');}}>Monthly</button>
        <button className={cycle === 'annual' ? 'on' : ''}
        onClick={(e) => {e.stopPropagation();setCycle('annual');}}>Annual</button>
      </div>
      <span className="seg-callout" data-on={cycle === 'annual' ? '1' : '0'}>
        save 20%
      </span>
    </div>);

}

// ── PLAN GRID ────────────────────────────────────────────────────────────
function PlanGrid({ cycle, setCycle, onSelect, selected }) {
  return (
    <section className="plans" data-noon-id="plans">
      <CycleToggle cycle={cycle} setCycle={setCycle} onSelect={onSelect} selected={selected} />
      <div className={'cycle-bonus ' + (cycle === 'annual' ? 'on' : '')}
      onClick={(e) => {e.stopPropagation();setCycle('annual');}}>
        <span className="cb-check">
          {cycle === 'annual' ?
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M2 5.4L4.2 7.5L8 3.2" stroke="currentColor" strokeWidth="1.6"
            strokeLinecap="round" strokeLinejoin="round" />
            </svg> :

          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M3 5h5M6 3l2 2-2 2" stroke="currentColor" strokeWidth="1.4"
            strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          }
        </span>
        Save <b>20% on price</b>
        <span className="cb-plus">+</span>
        get <b>20% more AI credits</b> each month
        <span className="cb-tail">{cycle === 'annual' ? 'on Annual' : 'with Annual'}</span>
      </div>
      <div className="plans-inner">
        {PLANS.map((plan) =>
        <PlanCard key={plan.id} plan={plan} cycle={cycle}
        onSelect={onSelect} selected={selected} />
        )}
      </div>
    </section>);

}

function PlanCard({ plan, cycle, onSelect, selected }) {
  const id = `price-${plan.id}`;
  const isSel = selected === id;
  const monthly = plan.price.month;
  const annual = plan.price.annual;
  const isCustom = monthly === null;
  const isFree = monthly === 0;

  // Annual = +20% requests; pre-compute the display number.
  const reqBase = plan.premiumMonthly;
  const reqAnnual = typeof reqBase === 'number' ? Math.round(reqBase * 1.2) : reqBase;
  const reqShown = cycle === 'annual' ? reqAnnual : reqBase;

  return (
    <div className={'plan' + (plan.emphasis ? ' plan-emph' : '') + (isSel ? ' sel' : '')}
    data-noon-id={id}
    data-sel={isSel ? '1' : null}
    onClick={(e) => {e.stopPropagation();onSelect && onSelect(id);}}>
      {plan.emphasis && <span className="plan-emph-edge"></span>}
      <div className="plan-head">
        <h3 className="plan-name">{plan.name}</h3>
        <p className="plan-tag">{plan.tagline}</p>
      </div>

      <div className="plan-price">
        {isCustom ?
        <div className="price-custom">Custom</div> :
        isFree ?
        <div className="price-row">
            <span className="price-num">$0</span>
            <span className="price-suf">forever</span>
          </div> :

        <div className="price-row">
            <span className="price-num">${cycle === 'annual' ? annual : monthly}</span>
            <span className="price-suf">{plan.priceSuffix}</span>
            {cycle === 'annual' &&
          <span className="price-strike">${monthly}</span>
          }
          </div>
        }
        {plan.note && <div className="plan-note">{plan.note}</div>}
      </div>

      <button
        className={plan.ctaStyle === 'primary' ? 'btn-primary plan-cta' : 'btn-outline plan-cta'}
        onClick={(e) => e.stopPropagation()}>
        {plan.cta}
      </button>

      <div className="alloc">
        <div className="alloc-h">
          <span className="alloc-lbl">AI credits</span>
          {cycle === 'annual' && typeof reqBase === 'number' && !isCustom &&
          <span className="alloc-bump">+20%</span>
          }
        </div>
        <div className="alloc-num">
          {typeof reqShown === 'number' ? reqShown.toLocaleString() : reqShown}
          <span className="alloc-suf"> / month</span>
        </div>
        {plan.extraAllocation &&
        <div className="alloc-extra">
            + {plan.extraAllocation.label}
          </div>
        }
      </div>

      <div className="plan-features">
        <div className="plan-features-h">Includes</div>
        <ul style={{ alignItems: "stretch", flexDirection: "column", gap: "9px" }}>
          {plan.features.map((f, i) =>
          <li key={i} style={{ flexDirection: "row" }}>
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path d="M3 7l2.4 2.4L10 4.4" stroke="currentColor"
              strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {f}
            </li>
          )}
        </ul>
      </div>
    </div>);

}

// ── HOW AI REQUESTS WORK ─────────────────────────────────────────────────
function HowItWorks({ onSelect, selected }) {
  const isSel = selected === 'how';
  return (
    <section className={'how' + (isSel ? ' sel' : '')}
    data-noon-id="how"
    data-sel={isSel ? '1' : null}
    onClick={(e) => {e.stopPropagation();onSelect && onSelect('how');}}>
      <div className="how-inner">
        <span className="eyebrow"><span className="tick"></span> How AI credits work</span>
        <h2 className="h2">Three models. One budget. Resets monthly.</h2>

        <div className="how-grid">
          <div className="how-col">
            <div className="how-num">01</div>
            <div className="how-h">Fast is unlimited.</div>
            <p>Quick generations — autocomplete, layout suggestions, small CSS rewrites — don't draw from your monthly credits on any paid plan.</p>
          </div>
          <div className="how-col">
            <div className="how-num">02</div>
            <div className="how-h">Balanced and Best draw from one credit pool.</div>
            <p>Component generations, code refactors, multi-step edits — these are credit-consuming. One number to watch, regardless of which model you pick.</p>
          </div>
          <div className="how-col">
            <div className="how-num">03</div>
            <div className="how-h">Credits reset every 30 days.</div>
            <p>On any billing cycle. Annual subscribers don't get a year of credits on day one — they get a monthly allowance that resets like everyone else's.</p>
          </div>
        </div>

        <div className="how-foot">
          <div className="how-foot-l">
            <div className="how-foot-h">Running low on AI credits?</div>
            <p>Top up your workspace with extra AI credits anytime. Pro &amp; Teams users self-serve; Enterprise tops up by purchase order.</p>
          </div>
          <button className="btn-outline" style={{ backgroundColor: "rgb(181, 62, 30)" }}><span style={{ color: 'rgb(255, 255, 255)' }}>See top-up pricing</span></button>
        </div>
      </div>
    </section>);

}

// ── FAQ ──────────────────────────────────────────────────────────────────
const FAQS = [
{
  q: 'Do unused AI credits carry over?',
  a: 'No. Credits reset every 30 days. Carry-over creates hoarding and bingeing — both bad for the work. If you regularly hit your cap, you\'re on the wrong plan.'
},
{
  q: 'On annual, do I get a year of credits upfront?',
  a: 'No. You get 20% more credits every month, on a monthly reset. The annual benefit is the discount and the bumped monthly allowance — never a lump-sum allocation. Lump-sum drives the behaviour we just talked about.'
},
{
  q: 'What happens when I run out of AI credits?',
  a: 'Fast model stays unlimited so your work doesn\'t stop. Balanced and Best switch to a fallback model — usually a smaller, faster variant. You can also top up at any time, or wait for the monthly reset.'
},
{
  q: 'Can I switch plans mid-cycle?',
  a: 'Yes, instantly. Upgrades are pro-rated and unlock immediately. Downgrades take effect at the next renewal so you don\'t lose the time you paid for.'
},
{
  q: 'How do plans work across workspaces?',
  a: 'Plans are per-workspace, not per-user. One Noon login can belong to a personal Pro workspace, an employer\'s Teams workspace, and a client\'s Enterprise workspace — each with its own billing owner and its own credit budget. Switching workspaces in the app switches your AI context.'
},
{
  q: 'What\'s the difference between Pro and Teams for a 2-person studio?',
  a: 'For two people, two Pro plans. Teams starts at three seats with an org reserve pool and shared admin — the price reflects that infrastructure. We\'d rather sell you the right product than sell you the wrong one cheaper.'
}];


function Faq({ onSelect, selected }) {
  const [open, setOpen] = React.useState(0);
  const isSel = selected === 'faq';
  return (
    <section className={'faq' + (isSel ? ' sel' : '')}
    data-noon-id="faq"
    data-sel={isSel ? '1' : null}
    onClick={(e) => {e.stopPropagation();onSelect && onSelect('faq');}}>
      <div className="faq-inner">
        <h2 className="h2">Questions you'll actually have.</h2>
        <div className="faq-list">
          {FAQS.map((it, i) =>
          <div key={i} className={'faq-item' + (open === i ? ' open' : '')}
          onClick={(e) => {e.stopPropagation();setOpen(open === i ? -1 : i);}}>
              <div className="faq-q">
                <span>{it.q}</span>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.5"
                strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              {open === i && <div className="faq-a">{it.a}</div>}
            </div>
          )}
        </div>
      </div>
    </section>);

}

// ── FOOTER ───────────────────────────────────────────────────────────────
function FooterBar({ onSelect, selected }) {
  return (
    <footer className="footer" data-noon-id="footer">
      <div className="footer-inner">
        <div className="footer-l">
          <span className="logo-mark"></span>
          <span>Noon</span>
          <span className="footer-tag">code-native design</span>
        </div>
        <div className="footer-links">
          <a>Product</a>
          <a>Pricing</a>
          <a>Customers</a>
          <a>Docs</a>
          <a>Changelog</a>
          <a>Trust &amp; security</a>
          <a>Status</a>
        </div>
        <div className="footer-r">
          <span className="code-chip">© 2026 · v0.1</span>
        </div>
      </div>
    </footer>);

}

// Expose to the canvas module via window — Babel scripts don't share scope.
Object.assign(window, { PricingPage, PLANS, FAQS });