import DataTable from '../components/DataTable'
import { Code, DocPage, DocSection, LinkButton } from '../components/DocPage'
import { CodeBlock } from '../components/ui'

const SCHEMA_URL = 'https://openapl.org/schema/v0.1/schema.json'
const SETTINGS = JSON.stringify({ 'yaml.schemas': { [SCHEMA_URL]: '*.apl.yaml' } }, null, 2)

const FIELDS = [
  ['openapl', 'Required', "The language version. It must be the string '0.1'."],
  ['policy', 'Required', 'The policy name, in lowercase letters, digits and hyphens.'],
  ['version', 'Required', 'The version of this policy.'],
  ['description', 'Optional', 'Free text.'],
  ['metadata', 'Optional', 'A free-form object that the engine ignores.'],
  ['compliance', 'Optional', 'Framework names whose control references are cited in decisions.'],
  ['principals', 'Optional', 'The agents and services, with their identities, owners and delegation edges.'],
  ['humans', 'Optional', 'The token claims used to match groups and roles. Applies to the whole directory.'],
  ['entitlements', 'Optional', 'The list of grants.'],
  ['deny', 'Optional', 'The list of deny rules.'],
  ['delegation', 'Optional', 'Limits on the delegation chain. Applies to the whole directory.'],
]

export default function Schema() {
  return (
    <DocPage
      eyebrow="Schema · v0.1"
      title="OpenAPL JSON Schema"
      lede={<p>This schema validates <Code>*.apl.yaml</Code> policy files and gives editors completion and inline errors.</p>}
    >
      <DocSection title="Canonical URL" lede="The address below is also the schema’s $id.">
        <p className="font-mono text-sm break-all">{SCHEMA_URL}</p>
      </DocSection>

      <DocSection
        title="Editor setup"
        lede={<>In VS Code, install the YAML extension (<Code>redhat.vscode-yaml</Code>), then add this to <Code>.vscode/settings.json</Code>.</>}
      >
        <CodeBlock title="# .vscode/settings.json">{SETTINGS}</CodeBlock>
      </DocSection>

      <DocSection title="Top-level fields" lede="No other top-level fields are allowed.">
        <DataTable caption="Top-level policy fields" columns={['Field', 'Required', 'Purpose']} rows={FIELDS} />
      </DocSection>

      <div className="flex flex-wrap gap-3 py-10 border-t border-rule">
        <LinkButton href={SCHEMA_URL} solid>Download Schema</LinkButton>
        <LinkButton href="https://github.com/sadayamuthu/openapl/blob/main/spec/SPEC.md">Read SPEC.md ↗</LinkButton>
      </div>
    </DocPage>
  )
}
