import DataTable from '../components/DataTable'
import { Code, DocPage, DocSection, LinkButton } from '../components/DocPage'
import { CodeBlock } from '../components/ui'

const REPO = 'https://github.com/sadayamuthu/openapl'

const BUILD = 'docker build -f sidecar/Dockerfile -t openapl-sidecar:dev .'
const RUN = `docker run -d -p 127.0.0.1:8081:8081 -e OPENAPL_PDP_TOKEN=secret \\
  -v "$PWD/spec/examples:/policies:ro" openapl-sidecar:dev`
const REQUEST = `curl -s -H 'Authorization: Bearer secret' -H 'Content-Type: application/json' \\
  -d @sidecar/tests/data/authzen-allow.json \\
  http://127.0.0.1:8081/access/v1/evaluation`

const INTERFACES = [
  { name: 'Envoy ext_authz', where: 'gRPC · port 9000', desc: 'For gateways such as agentgateway, which ask for a decision before each MCP tool call.' },
  { name: 'AuthZEN 1.0', where: 'HTTP · port 8081', desc: 'For services that request a decision directly. Calls carry a bearer token.' },
]

const CONFIG = [
  ['OPENAPL_POLICY_DIR', 'required', 'Policy directory'],
  ['OPENAPL_BINDINGS', 'unset: default bindings', 'YAML file that maps tool calls to actions and resources'],
  ['OPENAPL_DECISION_LOG', 'unset: no log', 'Path of the JSON Lines decision log'],
  ['OPENAPL_PDP_TOKEN', 'required unless dev mode', 'AuthZEN bearer token'],
  ['OPENAPL_DEV_MODE', '0', '1 enables dev mode: callers can state their own chain, and AuthZEN needs no token. Local development only.'],
  ['OPENAPL_BIND_HOST', '0.0.0.0', 'Address for both listeners'],
  ['OPENAPL_AUTHZEN_PORT', '8081', 'AuthZEN port'],
  ['OPENAPL_EXTAUTHZ_PORT', '9000', 'ext_authz port'],
  ['OPENAPL_CLAIMS_METADATA', 'envoy.filters.http.jwt_authn/jwt_payload', 'Where the gateway puts the verified claims, as namespace[/field]'],
  ['OPENAPL_PDP_BASE_URL', 'unset: no well-known document', 'Public https base URL'],
  ['OPENAPL_DIRECTORY_SNAPSHOT', 'unset: no directory', 'JSON file of active owners, {"active": [emails]}. Agents whose owner is not listed are denied. A bad file stops startup with exit code 2.'],
]

export default function Sidecar() {
  return (
    <DocPage
      eyebrow="Sidecar · Docker"
      title="OpenAPL Sidecar"
      lede={<p>The sidecar puts the OpenAPL engine behind two standard interfaces, so a gateway can enforce policy without custom code.</p>}
    >
      <DocSection title="Build and run" lede="No image is published yet, so build it locally. Run these commands from the root of the clone.">
        <div className="flex flex-col gap-4">
          <CodeBlock title="# build">{BUILD}</CodeBlock>
          <CodeBlock title="# run">{RUN}</CodeBlock>
          <CodeBlock title="# ask for a decision">{REQUEST}</CodeBlock>
        </div>
        <p className="text-sm text-ink-muted mt-4"><Code>secret</Code> is an example token. Replace it with your own.</p>
        <p role="note" className="mt-6 border-l-2 border-acc bg-card p-4 text-sm leading-relaxed">
          Port 9000 (ext_authz) must be reachable only by the gateway. The commands above do not publish it.
        </p>
      </DocSection>

      <DocSection title="Two interfaces">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {INTERFACES.map((i) => (
            <div key={i.name} className="bg-card border border-rule rounded-sm p-5">
              <h3 className="font-serif text-xl">{i.name}</h3>
              <p className="font-mono text-xs text-acc mt-1">{i.where}</p>
              <p className="text-sm text-ink-muted mt-3 leading-relaxed">{i.desc}</p>
            </div>
          ))}
        </div>
      </DocSection>

      <DocSection title="Configuration" lede="Set these as environment variables.">
        <DataTable caption="Configuration" columns={['Variable', 'Default', 'Meaning']} rows={CONFIG} />
      </DocSection>

      <div className="flex flex-wrap gap-3 py-10 border-t border-rule">
        <LinkButton href={`${REPO}/blob/main/docs/integrations/agentgateway.md`} solid>agentgateway integration guide ↗</LinkButton>
        <LinkButton href={`${REPO}/tree/main/demo/agentgateway`}>Run the demo ↗</LinkButton>
        <LinkButton href={`${REPO}/blob/main/sidecar/README.md`}>Sidecar reference ↗</LinkButton>
      </div>
    </DocPage>
  )
}
