import DataTable from '../components/DataTable'
import { Code, DocPage, DocSection, LinkButton } from '../components/DocPage'
import { CodeBlock } from '../components/ui'

const INSTALL = `git clone https://github.com/sadayamuthu/openapl
cd openapl
pip install -e sdk`

const PYTHON = `import time
from openapl import Authorizer
from openapl.chain import request_from_claims
from openapl.decision_log import DecisionLog

authz = Authorizer.from_dir("spec/examples")
log = DecisionLog("decisions.jsonl")

request = request_from_claims(
    verified_claims, authz.ps, "payments.refund", "order/123",
    {"order_id": "123", "amount": 150, "account_status": "open"},
    now=int(time.time()),
)
decision = authz.decide(request)
log.append(decision)
if decision.decision != "ALLOW":
    ...  # refuse, or route to decision.approvers`

const COMMANDS = [
  { name: 'validate', desc: 'Checks every policy file in a directory against the schema and loads them as one policy set.', code: 'openapl validate spec/examples' },
  {
    name: 'decide',
    desc: <>Decides one request in dev mode, where you give the chain as a list, human first. <Code>--log</Code> appends the decision to a log, which <Code>evidence</Code> reads below. Add <Code>--json</Code> for the full decision record.</>,
    code: `openapl decide spec/examples \\
  --chain user:alice@acme.com,support-agent,refund-agent \\
  --origin-claims '{"groups": ["support-staff"]}' \\
  --action payments.refund --resource order/123 \\
  --attr order_id=123 --attr amount=150 --attr account_status=open \\
  --purpose customer-refund --task-id t1 --now 1000 \\
  --log decisions.jsonl`,
  },
  { name: 'explain', desc: 'Lists what a principal could cause if it were hijacked. It may over-report reach but never under-reports it.', code: 'openapl explain spec/examples support-agent' },
  { name: 'evidence', desc: 'Exports a time window of the decision log as an OSCAL assessment-results document. It holds observations only: no findings and no compliance determination.', code: 'openapl evidence decisions.jsonl --since 0 --until 2000 -o evidence.json' },
]

const EXIT_CODES = [['ALLOW', '0'], ['DENY', '3'], ['REQUIRE_APPROVAL', '4']]

export default function Sdk() {
  return (
    <DocPage
      eyebrow="SDK · Python"
      title="OpenAPL Python SDK"
      lede={<p>The reference engine, as a Python library and the <Code>openapl</Code> command.</p>}
    >
      <DocSection title="Install" lede="OpenAPL needs Python 3.11 or newer. It is not published to PyPI yet, so install it from a clone.">
        <CodeBlock>{INSTALL}</CodeBlock>
      </DocSection>

      <DocSection title="Use it in Python" lede="Build the request from the claims your gateway has verified, and log every decision.">
        <CodeBlock title="# decide.py">{PYTHON}</CodeBlock>
      </DocSection>

      <DocSection title="Command line" lede="Run these commands from the root of the clone. They use its example policy.">
        <div className="flex flex-col gap-10">
          {COMMANDS.map((c) => (
            <div key={c.name} className="min-w-0">
              <h3 className="font-mono text-base">{c.name}</h3>
              <p className="text-ink-muted mt-1 mb-3 max-w-2xl leading-relaxed">{c.desc}</p>
              <CodeBlock>{c.code}</CodeBlock>
            </div>
          ))}
        </div>
        <h3 className="font-serif text-xl mt-10 mb-3">Exit codes of decide</h3>
        <DataTable caption="Exit codes of decide" columns={['Decision', 'Exit code']} rows={EXIT_CODES} />
      </DocSection>

      <div className="flex flex-wrap gap-3 py-10 border-t border-rule">
        <LinkButton href="https://github.com/sadayamuthu/openapl/blob/main/sdk/README.md" solid>SDK reference ↗</LinkButton>
        <LinkButton href="https://github.com/sadayamuthu/openapl">View on GitHub ↗</LinkButton>
      </div>
    </DocPage>
  )
}
