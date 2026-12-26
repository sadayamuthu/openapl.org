# openapl.org Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build openapl.org, a sibling of opengpl.org that explains OpenAPL, hosts its JSON Schema at the canonical URL, and documents the SDK and sidecar.

**Architecture:** Copy the opengpl.org single-page app at a pinned commit and replace its content with facts from the `openapl` repository at a pinned commit. The example policy and the schema are copied as files, so the pages and tests read the real text. Static output, published to GitHub Pages.

**Tech Stack:** React 19, Vite, Tailwind, React Router (`HashRouter`), Vitest, Testing Library, ESLint. Node 20.

**Spec:** `docs/superpowers/specs/2026-12-26-openapl-website-design.md`

## Global Constraints

- Shell source: `sadayamuthu/opengpl.org` at `eb972e78c1d3067185cebf860cc32554c06cbbb3`.
- Content source: `sadayamuthu/openapl` at `d9306d6dd4040a44bf96b925812ba7f04e617362`. Copy commands, policies and tables verbatim; do not rewrite them.
- No new dependencies beyond opengpl.org's `package.json`.
- No page may contain `pip install openapl`, `zenodo` or `ghcr.io`.
- "OpenGPL" may appear only on the home page and in links to opengpl.org.
- Never claim compliance, an advantage over Rego or Cedar, or that OpenAPL authenticates anyone.
- Show no OpenAstra family number or category.
- Canonical schema URL: `https://openapl.org/schema/v0.1/schema.json`.
- Product version `0.1.0`; the site labels the spec `v0.1` public draft.
- Do not push. Pushing `main` starts a deployment, and that is the owner's step.

## Review Focus

1. **Placeholders in code samples.** The policy contains `${request.order_id}`. Inside a JavaScript template literal it would be evaluated. The visitor must see it literally. Tests in Tasks 3 and 4.
2. **Commands run from the wrong directory.** `spec/examples` and `sidecar/tests/data/...` are relative to the clone. The pages must say to run commands from the repository root. Tests in Tasks 6 and 7.
3. **Wide tables on a phone.** Tables must scroll inside their own container, not widen the page. Test in Task 2.
4. **Clipboard unavailable.** The copy buttons must reveal selectable text instead of failing silently. Test in Task 2.
5. **Unknown or mistyped route.** The visitor gets the home page, not a blank one. Test in Task 3.

## File Structure

| File | Responsibility |
|---|---|
| `src/index.css`, `src/main.jsx`, `src/components/ui.jsx`, `src/test/*`, Tailwind, PostCSS, Vite and ESLint configs | Copied unchanged |
| `src/App.jsx` | Routes; copied, needs no edit |
| `src/components/{Navbar,Footer,DocPage,Citation}.jsx`, `src/data/cite.js` | Copied, rebranded |
| `src/components/DataTable.jsx` | New: accessible, scrollable table used by four pages |
| `src/data/refund-delegation.apl.yaml` | Copy of the example policy, imported with `?raw` |
| `src/pages/{Home,Spec,Schema,Sdk,Sidecar}.jsx` | One page each |
| `src/test/content.test.js` | Site-wide wording rules |
| `src/test/schema.test.js` | The hosted schema is the right file |
| `public/schema/v0.1/schema.json` | The canonical schema |
| `.github/workflows/deploy.yml` | Lint, test, build, publish |

---

### Task 1: Working shell and hosted schema

**Files:**
- Create: everything copied from opengpl.org except `docs/`, `CNAME`, `src/pages/`, `src/App.test.jsx` and `public/`
- Create: `src/pages/{Home,Spec,Schema,Sdk,Sidecar}.jsx` (heading only), `public/schema/v0.1/schema.json`, `src/data/refund-delegation.apl.yaml`
- Modify: `package.json`, `package-lock.json`, `index.html`
- Test: `src/test/schema.test.js`

**Interfaces:**
- Produces: five default-exported page components; `src/data/refund-delegation.apl.yaml`; `$SRC`, a directory outside this repository holding both source clones.

- [ ] **Step 1: Commit the documents, then branch**

The repository has no commits, so `main` needs one before a branch can start from it.

```bash
git add docs && git commit -m "docs: add openapl.org design and plan"
git switch -c feat/website
```

- [ ] **Step 2: Fetch the pinned sources outside the repository**

```bash
export SRC="$(mktemp -d)"
git clone -q https://github.com/sadayamuthu/opengpl.org "$SRC/opengpl.org"
git clone -q https://github.com/sadayamuthu/openapl "$SRC/openapl"
git -C "$SRC/opengpl.org" checkout -q eb972e78c1d3067185cebf860cc32554c06cbbb3
git -C "$SRC/openapl" checkout -q d9306d6dd4040a44bf96b925812ba7f04e617362
echo "$SRC"
```

Note the printed path. Later tasks use it, and shell variables may not persist.

- [ ] **Step 3: Copy the shell and the two content files**

```bash
rsync -a --exclude .git --exclude docs --exclude CNAME --exclude public \
  --exclude src/pages --exclude src/App.test.jsx "$SRC/opengpl.org/" ./
mkdir -p public/schema/v0.1 src/pages
cp "$SRC/openapl/spec/schemas/openapl-v0.1.json" public/schema/v0.1/schema.json
cp "$SRC/openapl/spec/examples/refund-delegation.apl.yaml" src/data/
```

- [ ] **Step 4: Rename the package and set the page metadata**

- `package.json` and both root entries in `package-lock.json`: name `openapl`, version stays `0.1.0`.
- `index.html` title and `og:title`: `OpenAPL — Access Policy Language for humans and AI agents`.
- `index.html` `description` and `og:description`: `OpenAPL is an open, declarative, vendor-neutral language for access decisions about humans, agents and services, which any gateway can enforce.`

- [ ] **Step 5: Create the five pages**, each a default export rendering only its `h1`. These headings are final:

| Page | `h1` |
|---|---|
| Home | `Who can do what, for whom — and the proof of it.` |
| Spec | `The OpenAPL Specification` |
| Schema | `OpenAPL JSON Schema` |
| Sdk | `OpenAPL Python SDK` |
| Sidecar | `OpenAPL Sidecar` |

- [ ] **Step 6: Write `src/test/schema.test.js`**

```js
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const raw = readFileSync('public/schema/v0.1/schema.json')

describe('hosted schema', () => {
  it('declares the canonical URL as its $id', () => {
    expect(JSON.parse(raw).$id).toBe('https://openapl.org/schema/v0.1/schema.json')
  })
  it('is byte-for-byte the pinned openapl schema', () => {
    expect(createHash('sha256').update(raw).digest('hex'))
      .toBe('22a0cc729775f06705a895cfa8c20918a42778c5070c6fb2c4e768a556444a4f')
  })
})
```

- [ ] **Step 7: Verify**

Run: `npm ci && npm run lint && npm test -- --run src/test && npm run build && cmp public/schema/v0.1/schema.json dist/schema/v0.1/schema.json`
Expected: no lint errors, all tests in `src/test` pass, the build succeeds, and `cmp` prints nothing. Copied component tests still expect OpenGPL; Task 2 fixes them.

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat: add site shell and canonical schema"
```

---

### Task 2: Shared components

**Files:**
- Modify: `src/components/{Navbar,Footer,DocPage,Citation}.jsx`, `src/data/cite.js` and the three existing tests
- Create: `src/components/DataTable.jsx`, `src/components/DataTable.test.jsx`

**Interfaces:**
- Produces:
  - `DataTable({ caption: string, columns: string[], rows: ReactNode[][] })`, default export. The first cell of each row is a row header.
  - `CITE` with keys `name, key, title, version, year, url`; `citationText(c = CITE)`; `bibtex(c = CITE)`; `versionLabel(v)`. `doiUrl` and `zenodoUrl` no longer exist.
  - `Citation()` with no props.
  - Unchanged: `DocPage({ eyebrow, title, lede, children })`, `DocSection({ title, lede, children })`, `Code({ children })`, `LinkButton({ href, solid, children })`, and from `ui.jsx` `CodeBlock({ title, children })`, `Eyebrow`, `Pill`.

- [ ] **Step 1: Update the existing tests**

- `Navbar.test.jsx`: the logo link is named `OpenAPL home`; GitHub links to `https://github.com/sadayamuthu/openapl`.
- `Footer.test.jsx`: same GitHub URL. Replace the category test and the CC BY test with:

```jsx
it('states both licences and no family category', () => {
  const { container } = renderWithRouter(<Footer />)
  expect(container.textContent).toMatch(/Code Apache-2\.0/)
  expect(container.textContent).toMatch(/Spec text CC BY 4\.0/)
  expect(container.textContent).not.toMatch(/Governance & Compliance/)
})
```

- `Citation.test.jsx`: replace `OpenGPL` with `OpenAPL` in button names. Keep the copy test and the clipboard-unavailable test (Review Focus 4). Replace the format and DOI tests with:

```jsx
const REPO = 'https://github.com/sadayamuthu/openapl'

it('formats the citation and BibTeX without a DOI', () => {
  expect(citationText()).toBe(`Sadayamuthu, K. (2026). OpenAPL: Access Policy Language for humans and AI agents (v0.1.0) [Software]. ${REPO}`)
  expect(bibtex().startsWith('@software{sadayamuthu2026openapl,')).toBe(true)
  expect(bibtex()).toContain(`url = {${REPO}}`)
  expect(bibtex()).not.toMatch(/doi|publisher/)
})

it('links to the repository and not to Zenodo', () => {
  render(<Citation />)
  expect(screen.getByRole('link', { name: REPO })).toHaveAttribute('href', REPO)
  expect(screen.queryByRole('link', { name: /zenodo/i })).toBeNull()
})
```

- [ ] **Step 2: Write `src/components/DataTable.test.jsx`** (Review Focus 3)

```jsx
import { render, screen } from '@testing-library/react'
import DataTable from './DataTable'

it('renders an accessible table that scrolls inside its own container', () => {
  render(<DataTable caption="Exit codes" columns={['Decision', 'Code']} rows={[['ALLOW', '0'], ['DENY', '3']]} />)
  const table = screen.getByRole('table', { name: 'Exit codes' })
  expect(table.parentElement).toHaveClass('overflow-x-auto')
  expect(screen.getAllByRole('columnheader').map((c) => c.textContent)).toEqual(['Decision', 'Code'])
  expect(screen.getByRole('rowheader', { name: 'DENY' })).toBeInTheDocument()
  expect(screen.getByRole('cell', { name: '3' })).toBeInTheDocument()
})
```

- [ ] **Step 3: Run the tests to see them fail**

Run: `npm test -- --run src/components`
Expected: FAIL on the OpenAPL names, the citation, the footer and the missing `DataTable`.

- [ ] **Step 4: Implement**

- `Navbar`: wordmark `Open` + accent `APL`, new `aria-label` and GitHub URL.
- `Footer`: text becomes `© <year> · Code Apache-2.0 · Spec text CC BY 4.0 · An OpenAstra framework`, with the OpenAstra link kept; new GitHub URL.
- `DocPage`: breadcrumb text `OpenAPL`.
- `cite.js`: values from the test above. Remove the DOI helpers and the BibTeX `publisher` and `doi` lines.
- `Citation`: show `CITE.url` where the DOI was. Remove "Zenodo." from the text, the Zenodo button and the `compact` prop, which only controlled that button.
- `DataTable`: a `div.overflow-x-auto` around a `table` with an `sr-only` caption, `th scope="col"` and `th scope="row"`. Use existing theme tokens (`border-rule`, `text-ink-muted`, `bg-card`).

- [ ] **Step 5: Verify and commit**

Run: `npm run lint && npm test -- --run`
Expected: PASS.

```bash
git add -A && git commit -m "feat: rebrand shared components and add DataTable"
```

---

### Task 3: Home page and routes

**Files:**
- Modify: `src/pages/Home.jsx` (start from `$SRC/opengpl.org/src/pages/Home.jsx`)
- Create: `src/pages/Home.test.jsx`, `src/App.test.jsx` (start from `$SRC/opengpl.org/src/App.test.jsx`)

**Interfaces:**
- Consumes: `DataTable`, `Citation`, `CodeBlock`, `Eyebrow`, `Pill`, `src/data/refund-delegation.apl.yaml`.

- [ ] **Step 1: Write the route test.** Keep the `it.each` form and the `#cite` scroll test. The expected headings are the table in Task 1 Step 5, and `/nope` renders the Home heading (Review Focus 5).

- [ ] **Step 2: Write `src/pages/Home.test.jsx`**

```jsx
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import policy from '../data/refund-delegation.apl.yaml?raw'
import Home from './Home'

beforeEach(() => { render(<MemoryRouter><Home /></MemoryRouter>) })

it('shows a verbatim policy excerpt with its placeholder intact', () => {
  const code = document.querySelector('pre').textContent
  expect(code).toContain('order/${request.order_id}')
  expect(code).toContain('otherwise: require_approval(role:support-manager)')
  expect(policy).toContain(code.trim())
})

it('names the three outcomes', () => {
  for (const d of ['ALLOW', 'DENY', 'REQUIRE_APPROVAL']) expect(screen.getAllByText(d).length).toBeGreaterThan(0)
})

it('shows the delegation chain and its outcomes', () => {
  const s = screen.getByRole('region', { name: 'Delegation chain' })
  for (const t of ['user:alice@acme.com', 'support-agent', 'refund-agent']) expect(within(s).getAllByText(t).length).toBeGreaterThan(0)
  const rows = within(within(s).getByRole('table')).getAllByRole('row').map((r) => r.textContent)
  expect(rows).toHaveLength(6)
  expect(rows[2]).toContain('REQUIRE_APPROVAL(role:support-manager)')
  expect(rows[4]).toContain('no-refunds-on-closed-accounts')
  expect(rows[5]).toContain('DENY')
})

it('compares OpenAPL with OpenGPL and links to it', () => {
  const s = screen.getByRole('region', { name: 'OpenAPL and OpenGPL' })
  expect(within(s).getByText(/strictly deterministic and explainable; no LLM/)).toBeInTheDocument()
  expect(within(s).getByRole('link', { name: /opengpl\.org/ })).toHaveAttribute('href', 'https://opengpl.org')
})

it('links to each documentation page', () => {
  const s = screen.getByRole('region', { name: 'Documentation' })
  expect(within(s).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['/spec', '/schema', '/sdk', '/sidecar'])
})
```

- [ ] **Step 3: Run it to see it fail**

Run: `npm test -- --run src/App.test.jsx src/pages/Home.test.jsx`
Expected: route tests pass except `#cite`; Home tests fail.

- [ ] **Step 4: Implement the sections in this order**

| `id` | Label | Content |
|---|---|---|
| hero | eyebrow `Access Policy · v0.1 · Public Draft` | Headline with "and the proof of it." in the accent italic; the introduction below; buttons "Read the Spec" and "Get the Schema"; the excerpt titled `# refund-delegation.apl.yaml (excerpt)`; three outcome pills |
| `why` | Why OpenAPL | The three points below |
| `chain` | Delegation chain | The chain in opengpl.org's `Endpoint` and `Arrow` form, ending in `decision`; the rule below; the five-row outcomes table from the README section "What a policy looks like" (Request, Decision, Why) |
| `opengpl` | OpenAPL and OpenGPL | The README's five-row comparison table; "Neither depends on the other at runtime."; a link whose text contains `opengpl.org` |
| `docs` | Documentation | Same list form as opengpl.org, title "Spec, schema, and two ways to enforce it." |
| `cite` | Cite OpenAPL | `Citation` and the status card, as on opengpl.org |

Extract the excerpt from the raw import, so that it cannot drift: the lines from `  - id: refund-small-orders` up to, not including, `  - id: support-staff-refunds`.

Fixed copy:
- Introduction: "OpenAPL is an open, declarative, vendor-neutral language for access decisions about humans, agents and services, which any gateway can enforce."
- Why 01, "The whole chain, not the last caller": "OpenAPL evaluates the human who started the work, every agent it passed through, and the agent calling the tool."
- Why 02, "Deterministic and explainable": "The same request gets the same decision. There is no LLM, and each decision names the entitlements that matched."
- Why 03, "A record of every decision": "Decisions can be appended to a log and exported as OSCAL observations. The export makes no compliance determination."
- Chain rule: "The origin and the caller must both be granted, every edge must carry the action, and any matching deny at any link wins."

- [ ] **Step 5: Verify and commit**

Run: `npm run lint && npm test -- --run`
Expected: PASS.

```bash
git add -A && git commit -m "feat: add home page"
```

---

### Task 4: Spec page

**Files:**
- Modify: `src/pages/Spec.jsx`
- Create: `src/pages/Spec.test.jsx`

**Interfaces:**
- Consumes: `DocPage`, `DocSection`, `Code`, `LinkButton`, `CodeBlock`, the raw policy import.

- [ ] **Step 1: Write the failing test**

```jsx
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import policy from '../data/refund-delegation.apl.yaml?raw'
import Spec from './Spec'

const BLOB = 'https://github.com/sadayamuthu/openapl/blob/main/spec'
beforeEach(() => { render(<MemoryRouter><Spec /></MemoryRouter>) })

it('shows the full example policy verbatim', () => {
  expect(document.querySelector('pre').textContent.trim()).toBe(policy.trim())
})
it('covers the delegation terms', () => {
  for (const t of ['acts_for', 'may_delegate', 'max_depth', 'require_human_origin']) expect(screen.getAllByText(t).length).toBeGreaterThan(0)
  expect(document.body.textContent).toMatch(/RFC 8693/)
})
it('says that OpenAPL does not authenticate', () => {
  expect(screen.getByText(/OpenAPL decides; it does not authenticate\./)).toBeInTheDocument()
})
it.each([
  [/Read SPEC\.md/, `${BLOB}/SPEC.md`],
  [/Known limitations/, `${BLOB}/SPEC.md#12-known-limitations`],
  [/Changelog/, `${BLOB}/CHANGELOG.md`],
  [/Conformance suites/, 'https://github.com/sadayamuthu/openapl/tree/main/spec/conformance'],
  [/CC BY 4\.0/, 'https://creativecommons.org/licenses/by/4.0/'],
])('links %s', (name, href) => {
  expect(screen.getByRole('link', { name })).toHaveAttribute('href', href)
})
```

- [ ] **Step 2: Run it.** `npm test -- --run src/pages/Spec.test.jsx`. Expected: FAIL.

- [ ] **Step 3: Implement**, eyebrow `Spec · v0.1`, with these sections:
1. "What a policy set contains": one line each on principals, humans, entitlements, denies and delegation, then the full policy.
2. "How a decision is made": the chain rule from Task 3; the three outcomes; `REQUIRE_APPROVAL` comes from an entitlement's `otherwise`.
3. "Delegation": what each of the four terms does, from spec sections 5 and 7. The chain comes from nested RFC 8693 `act` claims in a gateway-verified JWT.
4. "Limits": "OpenAPL decides; it does not authenticate. The gateway verifies tokens, and the identity provider issues the act chain." Then one sentence for each of the first two limitations in section 12, and the link.
5. Link buttons and the licence line: "The specification text is by Karthikeyan Sadayamuthu, licensed CC BY 4.0."

- [ ] **Step 4: Verify and commit.** `npm run lint && npm test -- --run`. Expected: PASS.

```bash
git add -A && git commit -m "feat: add spec page"
```

---

### Task 5: Schema page

**Files:**
- Modify: `src/pages/Schema.jsx`
- Create: `src/pages/Schema.test.jsx`

**Interfaces:**
- Consumes: `DocPage`, `DocSection`, `Code`, `LinkButton`, `CodeBlock`, `DataTable`.

- [ ] **Step 1: Write the failing test.** Reading the real schema keeps the table complete.

```jsx
import { readFileSync } from 'node:fs'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Schema from './Schema'

const URL_ = 'https://openapl.org/schema/v0.1/schema.json'
const schema = JSON.parse(readFileSync('public/schema/v0.1/schema.json', 'utf8'))
beforeEach(() => { render(<MemoryRouter><Schema /></MemoryRouter>) })

it('lists every top-level field and marks the required ones', () => {
  const headers = screen.getAllByRole('rowheader')
  expect(headers.map((h) => h.textContent)).toEqual(Object.keys(schema.properties))
  const required = headers.filter((h) => h.parentElement.children[1].textContent === 'Required').map((h) => h.textContent)
  expect(required.sort()).toEqual([...schema.required].sort())
})
it('configures the YAML extension for .apl.yaml files', () => {
  const settings = JSON.parse(document.querySelector('pre').textContent)
  expect(settings).toEqual({ 'yaml.schemas': { [URL_]: '*.apl.yaml' } })
})
it('links to the canonical schema', () => {
  expect(screen.getByRole('link', { name: /Download Schema/ })).toHaveAttribute('href', URL_)
})
```

- [ ] **Step 2: Run it.** `npm test -- --run src/pages/Schema.test.jsx`. Expected: FAIL.

- [ ] **Step 3: Implement**, eyebrow `Schema · v0.1`. Sections: "Canonical URL"; "Editor setup", naming the VS Code YAML extension (`redhat.vscode-yaml`) and `.vscode/settings.json`; "Top-level fields", a `DataTable` with columns Field, Required (`Required` or `Optional`) and Purpose. Write each purpose from the matching part of `SPEC.md`.

- [ ] **Step 4: Verify and commit.** `npm run lint && npm test -- --run`. Expected: PASS.

```bash
git add -A && git commit -m "feat: add schema page"
```

---

### Task 6: SDK page

**Files:**
- Modify: `src/pages/Sdk.jsx`
- Create: `src/pages/Sdk.test.jsx`

**Interfaces:**
- Consumes: `DocPage`, `DocSection`, `Code`, `LinkButton`, `CodeBlock`, `DataTable`.

- [ ] **Step 1: Write the failing test** (Review Focus 2)

```jsx
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Sdk from './Sdk'

beforeEach(() => { render(<MemoryRouter><Sdk /></MemoryRouter>) })

it('installs from a clone and says why', () => {
  expect(document.querySelector('pre').textContent.trim().split('\n')).toEqual([
    'git clone https://github.com/sadayamuthu/openapl', 'cd openapl', 'pip install -e sdk',
  ])
  expect(screen.getByText(/not published to PyPI yet/)).toBeInTheDocument()
  expect(screen.getByText(/Python 3\.11 or newer/)).toBeInTheDocument()
})
it('says where to run the commands', () => {
  expect(screen.getByText(/from the root of the clone/)).toBeInTheDocument()
})
it('documents the four commands', () => {
  const code = [...document.querySelectorAll('pre')].map((p) => p.textContent).join('\n')
  for (const c of ['validate', 'decide', 'explain', 'evidence']) expect(code).toContain(`openapl ${c} `)
})
it('lists the exit codes of decide', () => {
  const rows = within(screen.getByRole('table', { name: /Exit codes/ })).getAllByRole('row').slice(1)
  expect(rows.map((r) => [...r.children].map((c) => c.textContent))).toEqual([['ALLOW', '0'], ['DENY', '3'], ['REQUIRE_APPROVAL', '4']])
})
```

- [ ] **Step 2: Run it.** `npm test -- --run src/pages/Sdk.test.jsx`. Expected: FAIL.

- [ ] **Step 3: Implement**, eyebrow `SDK · Python`. Sections: "Install"; "Use it in Python", the README's Python example verbatim, introduced by "Build the request from the claims your gateway has verified, and log every decision."; "Command line", the README's four commands, one block each with a one-line description, `--json` and `--log`, and the exit code table. Describe the output of `evidence` as observations only. Link to `https://github.com/sadayamuthu/openapl/blob/main/sdk/README.md`.

- [ ] **Step 4: Verify and commit.** `npm run lint && npm test -- --run`. Expected: PASS.

```bash
git add -A && git commit -m "feat: add SDK page"
```

---

### Task 7: Sidecar page

**Files:**
- Modify: `src/pages/Sidecar.jsx`
- Create: `src/pages/Sidecar.test.jsx`

**Interfaces:**
- Consumes: `DocPage`, `DocSection`, `Code`, `LinkButton`, `CodeBlock`, `DataTable`.

- [ ] **Step 1: Write the failing test** (Review Focus 2)

```jsx
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Sidecar from './Sidecar'

const REPO = 'https://github.com/sadayamuthu/openapl'
beforeEach(() => { render(<MemoryRouter><Sidecar /></MemoryRouter>) })

it('builds locally, from the clone, before running', () => {
  const code = [...document.querySelectorAll('pre')].map((p) => p.textContent).join('\n')
  const build = code.indexOf('docker build -f sidecar/Dockerfile -t openapl-sidecar:dev .')
  const run = code.indexOf('docker run -d -p 127.0.0.1:8081:8081')
  expect(build).toBeGreaterThan(-1)
  expect(run).toBeGreaterThan(build)
  expect(code).toContain('http://127.0.0.1:8081/access/v1/evaluation')
  expect(screen.getByText(/No image is published yet/)).toBeInTheDocument()
  expect(screen.getByText(/from the root of the clone/)).toBeInTheDocument()
})
it('warns that only the gateway may reach port 9000', () => {
  expect(screen.getByRole('note')).toHaveTextContent(/Port 9000 \(ext_authz\) must be reachable only by the gateway/)
})
it('lists all eleven configuration variables', () => {
  const names = within(screen.getByRole('table', { name: 'Configuration' })).getAllByRole('rowheader').map((h) => h.textContent)
  expect(names).toHaveLength(11)
  expect(names).toEqual(expect.arrayContaining(['OPENAPL_POLICY_DIR', 'OPENAPL_PDP_TOKEN', 'OPENAPL_EXTAUTHZ_PORT', 'OPENAPL_DIRECTORY_SNAPSHOT']))
})
it.each([
  [/agentgateway integration guide/, `${REPO}/blob/main/docs/integrations/agentgateway.md`],
  [/demo/i, `${REPO}/tree/main/demo/agentgateway`],
])('links %s', (name, href) => {
  expect(screen.getByRole('link', { name })).toHaveAttribute('href', href)
})
```

- [ ] **Step 2: Run it.** `npm test -- --run src/pages/Sidecar.test.jsx`. Expected: FAIL.

- [ ] **Step 3: Implement**, eyebrow `Sidecar · Docker`. Sections:
1. "Build and run": the README's build command, then its run and `curl` commands. Say that `secret` is an example token to replace.
2. The security warning, `role="note"` with an accent border, directly after the run commands.
3. "Two interfaces": Envoy `ext_authz` (gRPC, port 9000) and AuthZEN 1.0 (HTTP, port 8081).
4. "Configuration": the eleven rows of `sidecar/README.md` lines 47-59, columns Variable, Default, Meaning.
5. Links to the guide, the demo and `sidecar/README.md`.

- [ ] **Step 4: Verify and commit.** `npm run lint && npm test -- --run`. Expected: PASS.

```bash
git add -A && git commit -m "feat: add sidecar page"
```

---

### Task 8: Wording rules, deployment and final check

**Files:**
- Create: `src/test/content.test.js`, `README.md`
- Modify: `.github/workflows/deploy.yml`

- [ ] **Step 1: Write `src/test/content.test.js`**

```js
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)])
const files = ['index.html', ...walk('src').filter((f) => /\.jsx?$/.test(f) && !f.includes('.test.'))]
const matching = (re, list = files) => list.filter((f) => re.test(readFileSync(f, 'utf8')))

describe('site wording', () => {
  it('offers no package, image or archive that does not exist', () => {
    expect(matching(/pip install openapl|zenodo|ghcr\.io/i)).toEqual([])
  })
  it('mentions OpenGPL only on the home page', () => {
    expect(matching(/opengpl/i, files.filter((f) => f !== join('src', 'pages', 'Home.jsx')))).toEqual([])
  })
})
```

- [ ] **Step 2: Prove that the test can fail.** Temporarily add `zenodo` to `src/pages/Sdk.jsx`, run `npm test -- --run src/test/content.test.js`, see it FAIL naming that file, then undo the edit and see it PASS.

- [ ] **Step 3: Update `deploy.yml`.** Write `openapl.org` to `dist/CNAME`. Between "Install dependencies" and "Build", add a "Lint" step (`npm run lint`) and a "Test" step (`npm test -- --run`). Change nothing else.

- [ ] **Step 4: Write `README.md`**: what the site is, the `npm` commands, the two pinned source commits, how to refresh the schema (copy the file, update the hash in `src/test/schema.test.js`), and the spec's four launch steps.

- [ ] **Step 5: Full verification**

Run: `npm ci && npm run lint && npm test -- --run && npm run build && grep -n 'openapl.org' .github/workflows/deploy.yml && grep -rniE 'opengpl' .github index.html package.json package-lock.json`
Expected: everything passes, the first `grep` prints the CNAME line, and the last prints nothing (exit code 1).

- [ ] **Step 6: Check it in a browser.** Run `npm run preview`. Look at all five pages at 375px and 1280px wide, beside opengpl.org. Confirm that no page scrolls sideways, that navigation, Cite and the copy buttons work, and that `/schema/v0.1/schema.json` returns the schema. Fix what is wrong and rerun Step 5.

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat: add wording checks and deployment"
```

---

## Launch (owner)

These steps change accounts outside this repository, so they are not part of any task:

1. Merge `feat/website` into `main` and push to GitHub. The workflow builds and creates `gh-pages`.
2. In the repository settings, serve GitHub Pages from the `gh-pages` branch.
3. At Namecheap, replace the parking records for `openapl.org` with A records `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`.
4. Turn on "Enforce HTTPS" once the certificate is issued.
5. Confirm that `curl -s -o /dev/null -w '%{http_code}\n' https://openapl.org/schema/v0.1/schema.json` prints `200`.
