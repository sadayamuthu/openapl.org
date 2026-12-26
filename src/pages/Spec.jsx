import { Code, DocPage, DocSection, LinkButton } from '../components/DocPage'
import { CodeBlock } from '../components/ui'
import policy from '../data/refund-delegation.apl.yaml?raw'

const BLOB = 'https://github.com/sadayamuthu/openapl/blob/main/spec'

const PARTS = [
  ['Principals', 'The agents and services in the policy. Each one has an identity and a named owner.'],
  ['Humans', 'The token claims that hold groups and roles. Policies never list individual people as principals.'],
  ['Entitlements', 'Grants of an action on a resource, with optional conditions and an approval route.'],
  ['Denies', 'Rules that block an action. A matching deny beats any grant or approval.'],
  ['Delegation', 'Limits on the length and origin of a delegation chain.'],
]

const OUTCOMES = [
  ['ALLOW', 'Every check passed.'],
  ['DENY', 'At least one check failed. The decision lists every reason. Errors also end in a deny.'],
  ['REQUIRE_APPROVAL', <>The chain is valid, but the origin or the caller needs a named approver. This comes from the <Code>otherwise</Code> field of an entitlement.</>],
]

const TERMS = [
  ['acts_for', 'Lists the humans who may hand work to this agent, and for which actions. An agent without it cannot be the first agent after a human.'],
  ['may_delegate', 'Lists the agents this agent may pass work to, and for which actions.'],
  ['max_depth', 'The maximum number of hops after the origin, from 1 to 10. The default is 3.'],
  ['require_human_origin', 'Requires the chain to start with a human. The default is true.'],
]

const Definitions = ({ items, code = false }) => (
  <dl>
    {items.map(([term, desc]) => (
      <div key={term} className="grid grid-cols-1 md:grid-cols-[14rem_1fr] gap-x-6 gap-y-1 py-4 border-b border-rule">
        <dt className="font-medium">{code ? <Code>{term}</Code> : term}</dt>
        <dd className="text-ink-muted leading-relaxed">{desc}</dd>
      </div>
    ))}
  </dl>
)

export default function Spec() {
  return (
    <DocPage
      eyebrow="Spec · v0.1"
      title="The OpenAPL Specification"
      lede={<p>OpenAPL describes who may take an action, on whose behalf, and under which conditions. This page is a summary. SPEC.md is the authority.</p>}
    >
      <DocSection title="What a policy set contains" lede={<>A policy set is a directory of <Code>*.apl.yaml</Code> files, loaded together. One invalid file rejects the whole set.</>}>
        <Definitions items={PARTS} />
        <div className="mt-8"><CodeBlock title="# refund-delegation.apl.yaml">{policy}</CodeBlock></div>
      </DocSection>

      <DocSection
        title="How a decision is made"
        lede="The origin and the caller must both be granted, every edge must carry the action, and any matching deny at any link wins."
      >
        <Definitions items={OUTCOMES} code />
      </DocSection>

      <DocSection
        title="Delegation"
        lede={<>The chain comes from nested RFC 8693 <Code>act</Code> claims in a JWT that the gateway has verified. Agents in the middle need only a delegation edge that names the action.</>}
      >
        <Definitions items={TERMS} code />
      </DocSection>

      <DocSection title="Limits">
        <div className="flex flex-col gap-4 max-w-3xl text-ink-muted leading-relaxed">
          <p>OpenAPL decides; it does not authenticate. The gateway verifies tokens, and the identity provider issues the act chain.</p>
          <p>An approval names the entitlement and the approver, but not the link it is for, so one approval can satisfy both the origin and the caller.</p>
          <p>Humans are identified by the <Code>email</Code> claim, and <Code>email_verified</Code> is not checked. Use an identity provider that issues only verified addresses.</p>
          <p><a href={`${BLOB}/SPEC.md#12-known-limitations`} target="_blank" rel="noopener noreferrer" className="text-ink underline hover:text-acc">Known limitations ↗</a></p>
        </div>
      </DocSection>

      <div className="flex flex-wrap gap-3 py-10 border-t border-rule">
        <LinkButton href={`${BLOB}/SPEC.md`} solid>Read SPEC.md ↗</LinkButton>
        <LinkButton href="https://github.com/sadayamuthu/openapl/tree/main/spec/conformance">Conformance suites ↗</LinkButton>
        <LinkButton href={`${BLOB}/CHANGELOG.md`}>Changelog ↗</LinkButton>
      </div>
      <p className="text-sm text-ink-muted pb-6">
        The specification text is by Karthikeyan Sadayamuthu, licensed{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">CC BY 4.0</a>.
      </p>
    </DocPage>
  )
}
