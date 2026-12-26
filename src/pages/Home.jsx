import { Link } from 'react-router-dom'
import Citation from '../components/Citation'
import DataTable from '../components/DataTable'
import { CodeBlock, Eyebrow, Pill } from '../components/ui'
import policy from '../data/refund-delegation.apl.yaml?raw'

const EXCERPT = policy.slice(
  policy.indexOf('  - id: refund-small-orders'),
  policy.indexOf('  - id: support-staff-refunds'),
).trimEnd()

const WHY = [
  { title: 'The whole chain, not the last caller', body: 'OpenAPL evaluates the human who started the work, every agent it passed through, and the agent calling the tool.' },
  { title: 'Deterministic and explainable', body: 'The same request gets the same decision. There is no LLM, and each decision names the entitlements that matched.' },
  { title: 'A record of every decision', body: 'Decisions can be appended to a log and exported as OSCAL observations. The export makes no compliance determination.' },
]

const mono = (text) => <code className="font-mono text-xs">{text}</code>

const OUTCOMES = [
  [mono('amount: 150'), mono('ALLOW'), <>Alice is granted by {mono('support-staff-refunds')}, the refund agent by {mono('refund-small-orders')}, and both delegation edges exist</>],
  [mono('amount: 350'), mono('REQUIRE_APPROVAL(role:support-manager)'), <>The refund agent’s {mono('when')} is false and its entitlement has {mono('otherwise')}</>],
  [<>{mono('amount: 350')} with a bound approval</>, mono('ALLOW'), 'The approval grants the refund agent'],
  [mono('account_status: closed'), mono('DENY'), <>{mono('no-refunds-on-closed-accounts')} matches; a deny beats any grant or approval</>],
  [<>chain {mono('user:alice@acme.com → refund-agent')}</>, mono('DENY'), <>{mono('refund-agent')} has no {mono('acts_for')}</>],
]

const COMPARISON = [
  ['Question', 'Is the AI behaving acceptably?', 'May this principal do this action, for whom, on what?'],
  ['Contents', 'input/output/model controls, audit, compliance mapping', 'principals, owners, entitlements, delegation, decisions'],
  ['How it decides', 'probabilistic detectors allowed (PII, injection)', 'strictly deterministic and explainable; no LLM'],
  ['Enforced at', 'SDK/sidecar around the model call', 'gateway, at the tool or agent call'],
  ['Peers', 'guardrail products', 'Cedar, OPA/Rego, XACML, Gravitee GAPL'],
]

const CHAIN = [
  { name: 'user:alice@acme.com', role: 'Origin', desc: 'The human who started the work.' },
  { name: 'support-agent', role: 'Agent', desc: 'Acts for support staff and may delegate refunds.' },
  { name: 'refund-agent', role: 'Caller', desc: 'The agent calling the tool.' },
]

const DOCS = [
  { to: '/spec', name: 'Spec', desc: 'Principals, delegation, entitlements, and how a decision is made.' },
  { to: '/schema', name: 'Schema', desc: 'JSON Schema for *.apl.yaml policy files, with editor validation.' },
  { to: '/sdk', name: 'SDK', desc: 'Validate, decide, explain, and export evidence from Python and the CLI.' },
  { to: '/sidecar', name: 'Sidecar', desc: 'Envoy ext_authz and AuthZEN 1.0 endpoints for gateways.' },
]

const Arrow = () => <span aria-hidden="true" className="self-center text-ink-muted rotate-90 md:rotate-0">→</span>
const Endpoint = ({ children }) => (
  <span className="self-center font-mono text-xs px-2 py-1 rounded-sm border border-dashed border-ink/30 text-ink-muted">{children}</span>
)

const ChainLink = ({ link }) => (
  <div className="flex-1 min-w-0 bg-card border border-rule rounded-sm p-4">
    <p className="text-xs text-acc">{link.role}</p>
    <p className="font-mono text-sm mt-1 break-words">{link.name}</p>
    <p className="text-sm text-ink-muted mt-2 leading-relaxed">{link.desc}</p>
  </div>
)

function Section({ id, label, title, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-label`} className="py-12 border-t border-rule scroll-mt-24">
      <Eyebrow id={`${id}-label`}>{label}</Eyebrow>
      {title && <h2 className="font-serif text-3xl sm:text-4xl leading-tight mt-3 max-w-3xl">{title}</h2>}
      <div className="mt-8">{children}</div>
    </section>
  )
}

const btn = 'inline-flex items-center gap-1.5 px-4 py-2 rounded-sm border text-sm font-medium transition-colors'

export default function Home() {
  return (
    <div className="max-w-page mx-auto px-4 sm:px-6">
      {/* Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-10 py-14 sm:py-20 items-start">
        <div>
          <Eyebrow>Access Policy · v0.1 · Public Draft</Eyebrow>
          <h1 className="font-serif text-4xl sm:text-6xl leading-[1.05] tracking-tight mt-4">
            Who can do what, for whom — <em className="text-acc">and the proof of it.</em>
          </h1>
          <p className="text-lg text-ink-muted mt-6 leading-relaxed max-w-xl">
            OpenAPL is an open, declarative, vendor-neutral language for access decisions about humans,
            agents and services, which any gateway can enforce.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <Link to="/spec" className={`${btn} bg-ink text-paper border-ink hover:bg-acc hover:border-acc`}>Read the Spec</Link>
            <Link to="/schema" className={`${btn} border-ink text-ink hover:bg-ink hover:text-paper`}>Get the Schema</Link>
          </div>
        </div>
        <div className="min-w-0">
          <CodeBlock title="# refund-delegation.apl.yaml (excerpt)">{EXCERPT}</CodeBlock>
          <div className="flex flex-wrap gap-2 mt-3">
            <Pill accent>ALLOW</Pill>
            <Pill accent>DENY</Pill>
            <Pill accent>REQUIRE_APPROVAL</Pill>
          </div>
        </div>
      </section>

      <Section id="why" label="Why OpenAPL">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {WHY.map((w, i) => (
            <div key={w.title}>
              <p className="font-mono text-xs text-acc">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="font-serif text-2xl leading-snug mt-2">{w.title}</h3>
              <p className="text-ink-muted mt-2 leading-relaxed">{w.body}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="chain" label="Delegation chain" title="Every link has to hold.">
        <div className="flex flex-col md:flex-row items-stretch gap-2">
          {CHAIN.map((link) => (
            <div key={link.name} className="contents">
              <ChainLink link={link} />
              <Arrow />
            </div>
          ))}
          <Endpoint>decision</Endpoint>
        </div>
        <p className="text-ink-muted mt-6 mb-8 leading-relaxed max-w-3xl">
          The origin and the caller must both be granted, every edge must carry the action, and any matching deny at any link wins.
        </p>
        <DataTable caption="Decisions for the refund example" columns={['Request', 'Decision', 'Why']} rows={OUTCOMES} />
      </Section>

      <Section id="opengpl" label="OpenAPL and OpenGPL" title="Two languages, two questions.">
        <DataTable caption="OpenAPL compared with OpenGPL" columns={['', 'OpenGPL', 'OpenAPL']} rows={COMPARISON} />
        <p className="text-ink-muted mt-6">Neither depends on the other at runtime.</p>
        <a href="https://opengpl.org" target="_blank" rel="noreferrer" className="inline-block mt-2 text-sm hover:text-acc">Visit opengpl.org ↗</a>
      </Section>

      <Section id="docs" label="Documentation" title="Spec, schema, and two ways to enforce it.">
        <ul>
          {DOCS.map((d, i) => (
            <li key={d.to}>
              <Link to={d.to} className="group grid grid-cols-[2rem_1fr] sm:grid-cols-[2rem_8rem_1fr_auto] items-baseline gap-x-4 gap-y-1 py-4 border-b border-rule hover:border-acc transition-colors">
                <span aria-hidden="true" className="font-mono text-xs text-ink-muted">{String(i + 1).padStart(2, '0')}</span>
                <span className="font-serif text-2xl group-hover:text-acc transition-colors">{d.name}</span>
                <span className="col-start-2 sm:col-start-auto text-sm text-ink-muted">{d.desc}</span>
                <span aria-hidden="true" className="hidden sm:inline text-ink-muted group-hover:text-acc">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="cite" label="Cite OpenAPL">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-card border border-rule rounded-sm p-5"><Citation /></div>
          <div className="border border-dashed border-ink/30 rounded-sm p-6 text-center flex flex-col justify-center gap-1">
            <Eyebrow>Status</Eyebrow>
            <p className="font-serif text-2xl">v0.1 public draft</p>
            <p className="text-sm text-ink-muted">Feedback on the spec is welcome on GitHub.</p>
          </div>
        </div>
      </Section>
    </div>
  )
}
