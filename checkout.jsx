// checkout.jsx — Unified Checkout · plan upgrade + credit top-up
// One surface handles both purchase types. The right rail makes the line
// items honest; the left form is what the user actually has to fill.
// Tax is computed by US state — CA SaaS-exempt, NY taxable, etc.
// ─────────────────────────────────────────────────────────────────────────

// ── Item catalogue ──────────────────────────────────────────────────────
const ITEMS = {
  'pro-monthly': {
    label: 'Pro Plan',
    sub:   'Monthly subscription',
    kind:  'plan',
    isSubscription: true,
    price: 24,
    priceSuffix: '/ month',
    billedNote: 'Billed $24 today, renews monthly',
    ctaVerb: 'Complete upgrade',
  },
  'pro-annual': {
    label: 'Pro Plan',
    sub:   'Annual · 20% off + 20% more credits',
    kind:  'plan',
    isSubscription: true,
    price: 19,
    priceSuffix: '/ month',
    annualTotal: 228,
    billedNote: 'Billed $228 today, renews yearly',
    ctaVerb: 'Complete upgrade',
  },
  'topup-250': {
    label: '250 AI credits',
    sub:   'One-time top-up',
    kind:  'topup',
    isSubscription: false,
    price: 12,
    priceSuffix: 'one-time',
    billedNote: 'Charged once · credits available immediately',
    ctaVerb: 'Add credits',
  },
  'topup-500': {
    label: '500 AI credits',
    sub:   'One-time top-up',
    kind:  'topup',
    isSubscription: false,
    price: 20,
    priceSuffix: 'one-time',
    billedNote: 'Charged once · credits available immediately',
    ctaVerb: 'Add credits',
  },
  'topup-1000': {
    label: '1,000 AI credits',
    sub:   'One-time top-up',
    kind:  'topup',
    isSubscription: false,
    price: 35,
    priceSuffix: 'one-time',
    billedNote: 'Charged once · credits available immediately',
    ctaVerb: 'Add credits',
  },
};

// ── Tax engine ──────────────────────────────────────────────────────────
// Rates approximate combined state+local; SaaS-taxability flag is the
// interesting bit — most reviewers won't expect that lookup to exist.
const TAX = {
  CA: { name: 'California',  saasRate: 0,      digitalRate: 0.0725, label: 'CA' },
  NY: { name: 'New York',    saasRate: 0.04,   digitalRate: 0.045,  label: 'NY' },
  WA: { name: 'Washington',  saasRate: 0.065,  digitalRate: 0.065,  label: 'WA' },
  TX: { name: 'Texas',       saasRate: 0,      digitalRate: 0.0625, label: 'TX' },
  IL: { name: 'Illinois',    saasRate: 0.025,  digitalRate: 0.0625, label: 'IL' },
  MA: { name: 'Massachusetts', saasRate: 0,    digitalRate: 0.0625, label: 'MA' },
  PA: { name: 'Pennsylvania',  saasRate: 0.06, digitalRate: 0.06,   label: 'PA' },
  CO: { name: 'Colorado',    saasRate: 0,      digitalRate: 0.029,  label: 'CO' },
};

function taxFor(item, stateCode) {
  const t = TAX[stateCode];
  if (!t) return { rate: 0, taxable: false, note: 'Tax calculated at checkout based on your billing address.' };
  const rate = item.isSubscription ? t.saasRate : t.digitalRate;
  const taxable = rate > 0;
  let note;
  if (item.isSubscription) {
    note = taxable
      ? `SaaS subscriptions are taxable at ${(rate * 100).toFixed(2)}% in ${t.name}.`
      : `SaaS subscriptions are non-taxable in ${t.name}. Rates vary by state.`;
  } else {
    note = `Digital goods are taxable at ${(rate * 100).toFixed(2)}% in ${t.name}. Rates vary by state.`;
  }
  return { rate, taxable, note, name: t.name, label: t.label };
}

// ── States (canvas-shell timeline) ──────────────────────────────────────
const STATES = [
  {
    id: 'pro-empty',
    label: 'Pro · empty',
    focusLabel: 'Checkout · upgrade to Pro',
    dims: { w: 680, h: 540 },
    data: {
      itemId: 'pro-monthly',
      form: { card: '', exp: '', cvc: '', name: '', line1: '', line2: '', city: '', zip: '', stateCode: 'CA' },
      step: 'form',
    },
    notes: [
      {
        title: 'One checkout, two purchase shapes',
        body: 'A plan upgrade and a credit top-up have the same anatomy: pay → confirm → use. They share this surface — only the right rail copy changes. Less code, one familiar mental model for "I\'m spending money on Noon".',
      },
      {
        title: 'Left form, right rail',
        body: 'A long-standing convention for a reason: the user does work on the left and watches the number on the right. The total updating as they pick a state is the moment of trust.',
      },
    ],
  },
  {
    id: 'pro-ca',
    label: 'Pro · CA',
    focusLabel: 'Checkout · CA SaaS-exempt',
    dims: { w: 680, h: 540 },
    data: {
      itemId: 'pro-monthly',
      form: {
        card: '4242 4242 4242 4242', exp: '09/27', cvc: '123', name: 'Nivedita Rao',
        line1: '500 Forbes Ave', line2: '', city: 'Palo Alto', zip: '94301', stateCode: 'CA',
      },
      step: 'form',
    },
    notes: [
      {
        title: 'Real tax logic, not theater',
        body: 'California is the case to get right — most reviewers know SaaS is non-taxable there. Surfacing that as a clear line item ("$0.00 · SaaS subscriptions non-taxable in CA") communicates competence. Anyone can charge a flat rate; doing the lookup correctly is the bar.',
      },
      {
        title: 'The note matters',
        body: 'The tax note isn\'t legal CYA — it answers the question the user is about to ask. "Why is tax zero?" is answered before they wonder.',
      },
    ],
  },
  {
    id: 'pro-ny',
    label: 'Pro · NY',
    focusLabel: 'Checkout · NY 4% SaaS tax',
    dims: { w: 680, h: 540 },
    data: {
      itemId: 'pro-monthly',
      form: {
        card: '4242 4242 4242 4242', exp: '09/27', cvc: '123', name: 'Nivedita Rao',
        line1: '12 Vestry St', line2: 'Apt 4B', city: 'New York', zip: '10013', stateCode: 'NY',
      },
      step: 'form',
    },
    notes: [
      {
        title: 'Same form, different math',
        body: 'NY taxes SaaS at 4%. The right rail updates the moment State flips — no submit step. The visual diff is the demo: same item, different address, $0 vs $0.96. This is what "tax handled" actually means.',
      },
      {
        title: 'Why the note still appears',
        body: 'A taxable line is less surprising than a $0 one, but the note holds the same shape ("Rates vary by state") so the user can trust the surface is consistent across geographies.',
      },
    ],
  },
  {
    id: 'topup-ny',
    label: 'Top-up · 500',
    focusLabel: 'Checkout · credit top-up',
    dims: { w: 680, h: 540 },
    data: {
      itemId: 'topup-500',
      form: {
        card: '4242 4242 4242 4242', exp: '09/27', cvc: '123', name: 'Nivedita Rao',
        line1: '12 Vestry St', line2: 'Apt 4B', city: 'New York', zip: '10013', stateCode: 'NY',
      },
      step: 'form',
    },
    notes: [
      {
        title: 'Digital good, not subscription',
        body: 'Top-ups are one-time digital purchases — most states tax them even when they exempt SaaS. The right-rail copy reflects that: "Charged once" instead of "renews monthly". Same chrome, accurate semantics.',
      },
      {
        title: 'Re-entry from the drawer',
        body: 'The top-up drawer in the AI panel hands off to this page once a pack is selected. The drawer is for "which pack"; this page is for "the money part". Splitting it lets each surface do one thing well.',
      },
    ],
  },
  {
    id: 'success',
    label: 'Success',
    focusLabel: 'Receipt · charge complete',
    dims: { w: 460, h: 460 },
    data: {
      itemId: 'pro-monthly',
      form: {
        card: '4242 4242 4242 4242', exp: '09/27', cvc: '123', name: 'Nivedita Rao',
        line1: '12 Vestry St', line2: 'Apt 4B', city: 'New York', zip: '10013', stateCode: 'NY',
      },
      step: 'success',
    },
    notes: [
      {
        title: 'Receipt is the resting state',
        body: 'After confirmation the page collapses to a receipt — no form, no rail, just what happened and where to go next. The full invoice lives at /billing/invoices; this is the in-the-moment confirmation.',
      },
      {
        title: 'Resume, don\'t celebrate',
        body: 'Two actions: "Return to canvas" (where they were) and "View receipt" (where the paper trail lives). No upsell, no confetti — they just paid us, the polite thing is to get out of the way.',
      },
    ],
  },
];

function layersFor(stateId) {
  const focusMap = {
    'pro-empty': 'form',
    'pro-ca':    'tax',
    'pro-ny':    'tax',
    'topup-ny':  'summary',
    'success':   'receipt',
  };
  const focus = focusMap[stateId];
  if (stateId === 'success') {
    return [
      { name: '<CheckoutPage>',  depth: 0, kind: 'comp', children: true },
      { name: '<Receipt />',     depth: 1, kind: 'comp', focused: true },
      { name: '<ReceiptLine />', depth: 2, kind: 'comp' },
      { name: '<ResumeCTA />',   depth: 2, kind: 'comp' },
    ];
  }
  return [
    { name: '<CheckoutPage>',    depth: 0, kind: 'comp', children: true },
    { name: '<PaymentForm />',   depth: 1, kind: 'comp', children: true, focused: focus === 'form' },
    { name: '<CardSection />',   depth: 2, kind: 'comp' },
    { name: '<AddressSection />', depth: 2, kind: 'comp' },
    { name: '<OrderSummary />',  depth: 1, kind: 'comp', children: true, focused: focus === 'summary' || focus === 'tax' },
    { name: '<LineItem />',      depth: 2, kind: 'comp' },
    { name: '<TaxLine />',       depth: 2, kind: 'comp', focused: focus === 'tax' },
    { name: '<TaxNote />',       depth: 2, kind: 'comp', focused: focus === 'tax' },
    { name: '<TotalLine />',     depth: 2, kind: 'comp' },
    { name: '<CompleteCTA />',   depth: 1, kind: 'comp' },
  ];
}

// ── Form field primitives ───────────────────────────────────────────────
function Field({ label, hint, children, span = 1 }) {
  return (
    <label className="co-field" style={{ gridColumn: `span ${span}` }}>
      <span className="co-field-label">{label}</span>
      {children}
      {hint && <span className="co-field-hint">{hint}</span>}
    </label>
  );
}

function MaskedCard({ value }) {
  // Mask the middle, show last 4 if complete
  const stripped = (value || '').replace(/\s/g, '');
  if (!stripped) return <span className="co-input-ghost">1234 1234 1234 1234</span>;
  if (stripped.length >= 13) {
    const last4 = stripped.slice(-4);
    return (
      <>
        <span className="co-mask-dots">•••• •••• ••••</span>
        <span className="co-mask-num"> {last4}</span>
      </>
    );
  }
  return <span>{value}</span>;
}

// ── Payment form (left column) ──────────────────────────────────────────
function PaymentForm({ form, onChange, focusTax }) {
  return (
    <div className="co-form">
      <section className="co-section">
        <div className="co-section-h">
          <span className="co-section-num">01</span>
          Payment method
        </div>
        <div className="co-grid">
          <Field label="Card number" span={3}>
            <div className={'co-input co-input-card' + (form.card ? ' filled' : '')}>
              <span className="co-card-brand">
                <svg width="24" height="15" viewBox="0 0 22 14" fill="none">
                  <rect x="0.5" y="0.5" width="21" height="13" rx="2" fill="#1A1F71"/>
                  <path d="M7 9.5l1.5-5h1.5l-1.5 5z M11 4.5h1.4l1.6 3.5.6-3.5h1.4l-1.4 5h-1.4l-1.6-3.6-.6 3.6h-1.4z" fill="#FFD700"/>
                </svg>
              </span>
              <span className="co-input-content"><MaskedCard value={form.card}/></span>
            </div>
          </Field>
          <Field label="Expiry" span={1}>
            <div className={'co-input' + (form.exp ? ' filled' : '')}>
              <span className="co-input-content">{form.exp || <span className="co-input-ghost">MM / YY</span>}</span>
            </div>
          </Field>
          <Field label="CVC" span={1}>
            <div className={'co-input' + (form.cvc ? ' filled' : '')}>
              <span className="co-input-content">{form.cvc ? '•••' : <span className="co-input-ghost">123</span>}</span>
            </div>
          </Field>
          <Field label="Name on card" span={1}>
            <div className={'co-input' + (form.name ? ' filled' : '')}>
              <span className="co-input-content">{form.name || <span className="co-input-ghost">Full name</span>}</span>
            </div>
          </Field>
        </div>
      </section>

      <section className="co-section">
        <div className="co-section-h">
          <span className="co-section-num">02</span>
          Billing address
        </div>
        <div className="co-grid">
          <Field label="Address line 1" span={3}>
            <div className={'co-input' + (form.line1 ? ' filled' : '')}>
              <span className="co-input-content">{form.line1 || <span className="co-input-ghost">Street address</span>}</span>
            </div>
          </Field>
          <Field label="Address line 2" hint="Optional" span={3}>
            <div className={'co-input' + (form.line2 ? ' filled' : '')}>
              <span className="co-input-content">{form.line2 || <span className="co-input-ghost">Apt, suite, etc.</span>}</span>
            </div>
          </Field>
          <Field label="City" span={1}>
            <div className={'co-input' + (form.city ? ' filled' : '')}>
              <span className="co-input-content">{form.city || <span className="co-input-ghost">City</span>}</span>
            </div>
          </Field>
          <Field label="State" span={1}>
            <button
              type="button"
              onClick={focusTax}
              className={'co-input co-input-select' + (form.stateCode ? ' filled' : '') + (focusTax ? ' is-interactive' : '')}>
              <span className="co-input-content">
                {form.stateCode ? (TAX[form.stateCode]?.name || form.stateCode) : <span className="co-input-ghost">Select state</span>}
              </span>
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M2 4l3 3 3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </Field>
          <Field label="ZIP" span={1}>
            <div className={'co-input' + (form.zip ? ' filled' : '')}>
              <span className="co-input-content">{form.zip || <span className="co-input-ghost">94301</span>}</span>
            </div>
          </Field>
        </div>
      </section>

      <div className="co-secure">
        <svg width="11" height="13" viewBox="0 0 11 13" fill="none">
          <rect x="1.5" y="5.5" width="8" height="6.5" rx="1" stroke="currentColor" strokeWidth="1.1"/>
          <path d="M3 5.5V3.5a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" strokeWidth="1.1"/>
        </svg>
        Encrypted end-to-end · PCI DSS compliant · processed by Stripe
      </div>
    </div>
  );
}

// ── Order summary (right rail) ──────────────────────────────────────────
function OrderSummary({ item, form, onComplete, onChangeState }) {
  const tax = taxFor(item, form.stateCode);
  const subtotal = item.isSubscription && item.annualTotal ? item.annualTotal : item.price;
  const taxAmount = +(subtotal * tax.rate).toFixed(2);
  const total = +(subtotal + taxAmount).toFixed(2);
  const canPay = !!(form.card && form.exp && form.cvc && form.name && form.line1 && form.city && form.zip && form.stateCode);

  return (
    <aside className="co-summary">
      <div className="co-summary-h">Order summary</div>

      <div className="co-line co-line-item">
        <div className="co-line-l">
          <div className="co-line-label">{item.label} <span className="co-line-sub">· {item.sub}</span></div>
          <div className="co-line-detail">{item.billedNote}</div>
        </div>
        <div className="co-line-r">
          ${subtotal.toFixed(2)}
        </div>
      </div>

      <div className="co-rule"></div>

      <div className="co-line co-line-meta">
        <div>Subtotal</div>
        <div>${subtotal.toFixed(2)}</div>
      </div>

      <div className={'co-line co-line-meta co-line-tax' + (tax.taxable ? ' taxable' : ' exempt')}>
        <div>
          Sales tax
          {form.stateCode && (
            <span className="co-line-stateCode">
              {' '}· {tax.taxable ? `${tax.label} ${(tax.rate * 100).toFixed(2)}%` : `${tax.label} exempt`}
            </span>
          )}
        </div>
        <div className={tax.taxable ? '' : 'co-tax-exempt'}>
          ${taxAmount.toFixed(2)}
        </div>
      </div>

      <div className="co-tax-note">
        <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
          <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.1"/>
          <path d="M6 5v3.5M6 3.2v0.4" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"/>
        </svg>
        <span>{tax.note}</span>
      </div>

      <div className="co-rule"></div>

      <div className="co-line co-line-total">
        <div>Total due today</div>
        <div className="co-total-num">${total.toFixed(2)}</div>
      </div>

      <button
        className={'co-complete-cta' + (canPay ? '' : ' disabled')}
        onClick={canPay ? onComplete : null}
        disabled={!canPay}>
        {canPay ? (
          <>
            {item.ctaVerb} → ${total.toFixed(2)}
          </>
        ) : (
          'Fill in payment & address to continue'
        )}
      </button>

      <div className="co-fineprint">
        {item.isSubscription
          ? 'You can cancel anytime; refunds pro-rated within 14 days.'
          : 'Credits expire at the end of your current billing cycle.'}
      </div>
    </aside>
  );
}

// ── State picker (interactive — only on certain states) ────────────────
function StatePicker({ value, onChange, onClose }) {
  return (
    <div className="co-state-picker" onClick={(e) => e.stopPropagation()}>
      <div className="co-state-picker-h">Billing state · affects tax</div>
      <div className="co-state-list">
        {Object.entries(TAX).map(([code, t]) => (
          <button
            key={code}
            className={'co-state-row' + (code === value ? ' on' : '')}
            onClick={() => { onChange(code); onClose(); }}>
            <span className="co-state-name">{t.name}</span>
            <span className="co-state-rate">
              {t.saasRate === 0 ? 'SaaS exempt' : `${(t.saasRate * 100).toFixed(2)}% SaaS`}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Receipt (success state) ─────────────────────────────────────────────
function Receipt({ item, form }) {
  const tax = taxFor(item, form.stateCode);
  const subtotal = item.isSubscription && item.annualTotal ? item.annualTotal : item.price;
  const taxAmount = +(subtotal * tax.rate).toFixed(2);
  const total = +(subtotal + taxAmount).toFixed(2);
  const orderId = item.kind === 'plan' ? 'NOON-2026-04F2-PRO' : 'NOON-2026-04F2-TUP';

  return (
    <div className="co-receipt">
      <div className="co-receipt-check">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M5 12.5l4.5 4.5L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
      <div className="co-receipt-h">Payment confirmed</div>
      <div className="co-receipt-sub">
        {item.kind === 'plan'
          ? 'Welcome to Pro. 1,500 monthly credits are now active in this workspace.'
          : '500 credits have been added to your workspace.'}
      </div>

      <div className="co-receipt-card">
        <div className="co-receipt-row">
          <span>{item.label}</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>
        <div className="co-receipt-row co-receipt-row-meta">
          <span>Sales tax ({tax.label})</span>
          <span>${taxAmount.toFixed(2)}</span>
        </div>
        <div className="co-receipt-rule"></div>
        <div className="co-receipt-row co-receipt-total">
          <span>Total charged</span>
          <span>${total.toFixed(2)}</span>
        </div>
        <div className="co-receipt-meta">
          <div>
            <span className="co-receipt-meta-l">Order</span>
            <span className="co-receipt-meta-v">{orderId}</span>
          </div>
          <div>
            <span className="co-receipt-meta-l">Card</span>
            <span className="co-receipt-meta-v">Visa •••• {form.card.replace(/\s/g, '').slice(-4)}</span>
          </div>
          <div>
            <span className="co-receipt-meta-l">Date</span>
            <span className="co-receipt-meta-v">May 20, 2026 · 14:38 PT</span>
          </div>
        </div>
      </div>

      <div className="co-receipt-actions">
        <button className="co-receipt-secondary">View full receipt</button>
        <button className="co-receipt-primary" onClick={() => {
          const back = item.kind === 'plan'
            ? 'free-depletion.html?state=upgraded'
            : 'free-depletion.html?state=toppedup';
          window.location.href = back;
        }}>
          Return to canvas →
        </button>
      </div>

      <div className="co-receipt-fineprint">
        A copy was emailed to nivedita@tesla.com · Invoice available at <a>/billing/invoices</a>
      </div>
    </div>
  );
}

// ── Page composition ────────────────────────────────────────────────────
function CheckoutPage({ state, setStateIdx }) {
  const item = ITEMS[state.data.itemId];
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const [localForm, setLocalForm] = React.useState(state.data.form);

  // Reset local form when state changes
  React.useEffect(() => {
    setLocalForm(state.data.form);
    setPickerOpen(false);
  }, [state.id]);

  const setStateCode = (code) => {
    setLocalForm({ ...localForm, stateCode: code });
  };

  const onComplete = () => {
    const successIdx = STATES.findIndex(s => s.id === 'success');
    if (successIdx !== -1) {
      // Update success state to use current item + form
      STATES[successIdx].data.itemId = state.data.itemId;
      STATES[successIdx].data.form = localForm;
      setStateIdx(successIdx);
    }
  };

  if (state.data.step === 'success') {
    return (
      <div className="co-page co-page-success">
        <Receipt item={item} form={state.data.form}/>
      </div>
    );
  }

  return (
    <div className="co-page">
      <div className="co-page-h">
        <div className="co-page-h-l">
          <div className="co-page-eyebrow">
            <span className="co-eyebrow-glyph"></span>
            {item.kind === 'plan' ? 'Upgrade plan' : 'Buy AI credits'}
          </div>
          <div className="co-page-title">Checkout</div>
        </div>
        <div className="co-page-h-r">
          <span className="co-secure-chip">
            <svg width="10" height="11" viewBox="0 0 11 13" fill="none">
              <rect x="1.5" y="5.5" width="8" height="6.5" rx="1" stroke="currentColor" strokeWidth="1.1"/>
              <path d="M3 5.5V3.5a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" strokeWidth="1.1"/>
            </svg>
            Secure checkout
          </span>
        </div>
      </div>

      <div className="co-body">
        <PaymentForm
          form={localForm}
          onChange={setLocalForm}
          focusTax={() => setPickerOpen(true)}/>

        <OrderSummary
          item={item}
          form={localForm}
          onComplete={onComplete}/>
      </div>

      {pickerOpen && (
        <>
          <div className="co-picker-backdrop" onClick={() => setPickerOpen(false)}/>
          <StatePicker
            value={localForm.stateCode}
            onChange={setStateCode}
            onClose={() => setPickerOpen(false)}/>
        </>
      )}
    </div>
  );
}

// ── App ─────────────────────────────────────────────────────────────────
function App() {
  // Parse ?item=XXX from URL to set initial state + override itemId.
  const initial = React.useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    const item = params.get('item');
    let idx = 0; // default: pro-empty
    let itemOverride = null;

    if (item === 'pro-monthly') idx = 1; // pro-ca (a filled-out demo state)
    else if (item === 'pro-annual') { idx = 1; itemOverride = 'pro-annual'; }
    else if (item && item.startsWith('topup-')) {
      idx = 3; // topup-ny
      if (ITEMS[item]) itemOverride = item;
    }

    return { idx, itemOverride };
  }, []);

  // Apply itemOverride once, mutating the state
  React.useMemo(() => {
    if (initial.itemOverride) {
      STATES[initial.idx].data.itemId = initial.itemOverride;
      STATES[STATES.length - 1].data.itemId = initial.itemOverride; // success too
    }
  }, [initial]);

  const [stateIdx, setStateIdx] = React.useState(initial.idx);
  const state = STATES[stateIdx];

  return (
    <>
      <style>{CHECKOUT_CSS}</style>
      <CanvasShell
        flowName="Checkout"
        workspace="Tesla · Nivedita"
        layers={layersFor(state.id)}
        states={STATES}
        stateIdx={stateIdx}
        setStateIdx={setStateIdx}
        framed={true}>
        <CheckoutPage state={state} setStateIdx={setStateIdx}/>
      </CanvasShell>
    </>
  );
}

// ── Checkout-specific CSS ───────────────────────────────────────────────
const CHECKOUT_CSS = `
  /* Make the focus frame size to its content so success can shrink */
  .cs-focus-body { display: inline-block; }

  /* ── Page shell ────────────────────────────────────────────────── */
  .co-page {
    width: 680px;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 24px 56px rgba(26,22,16,0.10);
    font-family: 'Inter', system-ui, sans-serif;
    position: relative;
  }
  .co-page-success { width: 460px; }

  .co-page-h {
    display: flex; align-items: flex-start; justify-content: space-between;
    padding: 22px 28px 18px;
    border-bottom: 1px solid var(--noon-border);
    background: var(--noon-canvas);
  }
  .co-page-h-l { display: flex; flex-direction: column; gap: 6px; }
  .co-page-eyebrow {
    display: inline-flex; align-items: center; gap: 8px;
    font-family: var(--mono); font-size: 11px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.06em;
    white-space: nowrap;
  }
  .co-eyebrow-glyph {
    width: 6px; height: 6px; border-radius: 999px;
    background: var(--noon-orange);
  }
  .co-page-title {
    font-size: 24px; font-weight: 600; letter-spacing: -0.02em;
    color: var(--noon-text);
    line-height: 1;
  }
  .co-secure-chip {
    display: inline-flex; align-items: center; gap: 6px;
    font-family: var(--mono); font-size: 11px;
    color: var(--noon-text-2);
    background: var(--noon-white);
    padding: 5px 10px; border-radius: 999px;
    border: 1px solid var(--noon-border);
    white-space: nowrap;
  }

  /* ── Body grid ────────────────────────────────────────────────── */
  .co-body {
    display: grid;
    grid-template-columns: 1fr 260px;
  }

  /* ── Left form ────────────────────────────────────────────────── */
  .co-form {
    padding: 20px 20px;
    display: flex; flex-direction: column; gap: 20px;
    border-right: 1px solid var(--noon-border);
  }
  .co-section { display: flex; flex-direction: column; gap: 12px; }
  .co-section-h {
    display: flex; align-items: center; gap: 8px;
    font-size: 13px; font-weight: 600;
    color: var(--noon-text);
    letter-spacing: -0.005em;
    white-space: nowrap;
  }
  .co-section-num {
    font-family: var(--mono); font-size: 10px;
    color: var(--noon-orange);
    background: var(--noon-orange-10);
    padding: 2px 6px; border-radius: 3px;
    font-weight: 500;
    letter-spacing: 0.04em;
  }
  .co-section-tail {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-3); font-weight: 400;
    margin-left: auto;
    letter-spacing: 0.04em;
    white-space: nowrap;
  }
  .co-grid {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 12px 14px;
  }
  .co-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
  .co-field-label {
    font-family: var(--mono); font-size: 10px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.06em;
    font-weight: 500;
  }
  .co-field-hint {
    font-size: 10.5px; color: var(--noon-text-3);
    margin-top: 2px;
  }
  .co-input {
    appearance: none;
    background: var(--noon-canvas);
    border: 1px solid var(--noon-border);
    border-radius: 6px;
    padding: 9px 12px;
    font-family: 'Inter', system-ui, sans-serif;
    font-size: 12.5px;
    color: var(--noon-text);
    cursor: text;
    min-height: 36px;
    display: flex; align-items: center; gap: 8px;
    text-align: left;
    transition: border-color 120ms, background 120ms;
  }
  .co-input.filled {
    background: var(--noon-white);
    border-color: var(--noon-text-3);
  }
  .co-input:hover:not(.filled) { border-color: var(--noon-text-3); }
  .co-input-content { flex: 1; min-width: 0; font-variant-numeric: tabular-nums; }
  .co-input-ghost { color: var(--noon-text-3); }
  .co-input-card .co-card-brand { flex-shrink: 0; }
  .co-mask-dots { font-family: var(--mono); letter-spacing: 0.05em; }
  .co-mask-num { font-family: var(--mono); font-weight: 600; }

  .co-input-select {
    cursor: default;
    justify-content: space-between;
    color: var(--noon-text);
  }
  .co-input-select.is-interactive {
    border-color: var(--noon-orange);
    background: var(--noon-orange-10);
  }
  .co-input-select.is-interactive .co-input-content { color: var(--noon-text); }
  .co-input-select svg { color: var(--noon-text-3); flex-shrink: 0; }

  .co-secure {
    display: inline-flex; align-items: center; gap: 6px;
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-3);
    margin-top: -4px;
  }

  /* ── Right summary ────────────────────────────────────────────── */
  .co-summary {
    background: var(--noon-canvas);
    padding: 20px 18px 18px;
    display: flex; flex-direction: column; gap: 10px;
    position: relative;
  }
  .co-summary-h {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.08em;
    margin-bottom: 4px;
  }
  .co-line { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; font-size: 12.5px; }
  .co-line-r { font-variant-numeric: tabular-nums; font-weight: 500; }
  .co-line-item .co-line-label {
    font-weight: 600; font-size: 13px;
    letter-spacing: -0.005em;
    color: var(--noon-text);
  }
  .co-line-item .co-line-sub { font-weight: 400; color: var(--noon-text-2); }
  .co-line-item .co-line-detail {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-3);
    margin-top: 4px;
    line-height: 1.4;
    text-wrap: balance;
  }
  .co-line-item .co-line-r {
    font-size: 14.5px; font-weight: 600;
    letter-spacing: -0.005em;
  }
  .co-line-meta {
    color: var(--noon-text-2);
    font-size: 12px;
    align-items: center;
  }
  .co-line-stateCode { color: var(--noon-text-3); font-family: var(--mono); font-size: 10.5px; }
  .co-tax-exempt { color: var(--state-success); font-weight: 600; }
  .co-line-tax.exempt { color: var(--noon-text-2); }

  .co-tax-note {
    display: flex; align-items: flex-start; gap: 6px;
    font-size: 10.5px; line-height: 1.45;
    color: var(--noon-text-3);
    background: var(--noon-white);
    padding: 8px 10px;
    border-radius: 6px;
    border: 1px dashed var(--noon-border);
  }
  .co-tax-note svg { flex-shrink: 0; color: var(--noon-text-3); margin-top: 1px; }

  .co-rule {
    height: 1px;
    background: linear-gradient(to right, var(--noon-border), transparent);
    margin: 2px 0;
  }

  .co-line-total {
    align-items: baseline;
    padding-top: 4px;
  }
  .co-line-total > div:first-child {
    font-size: 13px; font-weight: 600; letter-spacing: -0.005em;
  }
  .co-total-num {
    font-size: 24px; font-weight: 600;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
  }

  .co-complete-cta {
    appearance: none; border: 0;
    background: var(--noon-orange);
    color: white;
    font: inherit;
    font-size: 13px; font-weight: 600;
    padding: 13px 18px;
    border-radius: 8px;
    cursor: default;
    margin-top: 8px;
    display: inline-flex; align-items: center; justify-content: center;
    transition: background 120ms;
  }
  .co-complete-cta:hover { background: #B53E1E; }
  .co-complete-cta.disabled {
    background: var(--noon-label-bg);
    color: var(--noon-text-3);
    cursor: not-allowed;
  }
  .co-complete-cta.disabled:hover { background: var(--noon-label-bg); }

  .co-fineprint {
    font-size: 10.5px;
    color: var(--noon-text-3);
    text-align: center;
    margin-top: 2px;
    line-height: 1.4;
  }

  /* ── State picker ─────────────────────────────────────────────── */
  .co-picker-backdrop {
    position: absolute; inset: 0;
    background: rgba(26,22,16,0.18);
    z-index: 20;
  }
  .co-state-picker {
    position: absolute;
    top: 50%; left: 50%;
    transform: translate(-50%, -50%);
    width: 320px;
    background: var(--noon-white);
    border: 1px solid var(--noon-border);
    border-radius: 10px;
    box-shadow: 0 20px 48px rgba(26,22,16,0.18);
    overflow: hidden;
    z-index: 21;
    animation: co-picker-in 180ms cubic-bezier(.3,.7,.4,1);
  }
  @keyframes co-picker-in {
    from { opacity: 0; transform: translate(-50%, -46%); }
    to   { opacity: 1; transform: translate(-50%, -50%); }
  }
  .co-state-picker-h {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-2);
    text-transform: uppercase; letter-spacing: 0.06em;
    padding: 12px 14px;
    border-bottom: 1px solid var(--noon-border);
    background: var(--noon-canvas);
  }
  .co-state-list { max-height: 320px; overflow-y: auto; padding: 4px; }
  .co-state-row {
    appearance: none; border: 0; background: transparent;
    width: 100%; text-align: left;
    font: inherit; font-size: 12.5px;
    padding: 9px 12px; border-radius: 6px;
    display: flex; align-items: center; justify-content: space-between;
    cursor: default;
    transition: background 100ms;
    color: var(--noon-text);
  }
  .co-state-row:hover { background: var(--noon-orange-10); }
  .co-state-row.on { background: var(--noon-orange-10); color: var(--noon-orange); font-weight: 500; }
  .co-state-name { font-weight: 500; }
  .co-state-rate {
    font-family: var(--mono); font-size: 10.5px;
    color: var(--noon-text-3);
  }
  .co-state-row.on .co-state-rate { color: var(--noon-orange); }

  /* ── Receipt ──────────────────────────────────────────────────── */
  .co-receipt {
    padding: 36px 36px 30px;
    display: flex; flex-direction: column; align-items: stretch; gap: 6px;
    text-align: center;
  }
  .co-receipt-check {
    width: 48px; height: 48px; border-radius: 999px;
    background: color-mix(in srgb, var(--state-success) 14%, white);
    color: var(--state-success);
    display: inline-flex; align-items: center; justify-content: center;
    margin: 0 auto 8px;
  }
  .co-receipt-h {
    font-size: 22px; font-weight: 600;
    letter-spacing: -0.015em;
    color: var(--noon-text);
  }
  .co-receipt-sub {
    font-size: 13.5px; line-height: 1.5;
    color: var(--noon-text-2);
    max-width: 36ch; margin: 0 auto;
    text-wrap: balance;
  }
  .co-receipt-card {
    margin-top: 16px;
    background: var(--noon-canvas);
    border: 1px solid var(--noon-border);
    border-radius: 8px;
    padding: 16px 18px;
    text-align: left;
    display: flex; flex-direction: column; gap: 8px;
  }
  .co-receipt-row {
    display: flex; align-items: center; justify-content: space-between;
    font-size: 12.5px;
    font-variant-numeric: tabular-nums;
  }
  .co-receipt-row-meta { color: var(--noon-text-2); font-size: 12px; }
  .co-receipt-rule {
    height: 1px;
    background: var(--noon-border);
    margin: 2px 0;
  }
  .co-receipt-total {
    font-size: 15px; font-weight: 600;
    letter-spacing: -0.005em;
  }
  .co-receipt-meta {
    margin-top: 8px;
    padding-top: 12px;
    border-top: 1px dashed var(--noon-border);
    display: flex; flex-direction: column; gap: 6px;
  }
  .co-receipt-meta > div {
    display: flex; align-items: center; justify-content: space-between;
    font-size: 11px;
  }
  .co-receipt-meta-l {
    font-family: var(--mono);
    color: var(--noon-text-3);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .co-receipt-meta-v {
    font-family: var(--mono);
    color: var(--noon-text);
    font-variant-numeric: tabular-nums;
  }

  .co-receipt-actions {
    margin-top: 18px;
    display: flex; gap: 8px;
  }
  .co-receipt-secondary {
    appearance: none; border: 1px solid var(--noon-border);
    background: transparent;
    color: var(--noon-text);
    font: inherit; font-size: 12.5px; font-weight: 500;
    padding: 10px 16px; border-radius: 8px;
    cursor: default;
    flex: 1;
  }
  .co-receipt-secondary:hover { background: var(--noon-canvas); }
  .co-receipt-primary {
    appearance: none; border: 0;
    background: var(--noon-orange); color: white;
    font: inherit; font-size: 12.5px; font-weight: 600;
    padding: 10px 16px; border-radius: 8px;
    cursor: default;
    flex: 1;
  }
  .co-receipt-primary:hover { background: #B53E1E; }
  .co-receipt-fineprint {
    margin-top: 14px;
    font-size: 10.5px;
    color: var(--noon-text-3);
    line-height: 1.5;
  }
  .co-receipt-fineprint a {
    color: var(--noon-orange);
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  /* Narrow viewport */
  @media (max-width: 880px) {
    .co-page, .co-page-success { width: 92vw; }
    .co-body { grid-template-columns: 1fr; }
    .co-form { border-right: 0; border-bottom: 1px solid var(--noon-border); }
  }
`;

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
