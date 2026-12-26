# openapl.org website: design

Status: approved 2026-12-26.

Entries marked **(call)** were chosen by the author of this document, not by the project owner.

## Intent

OpenAPL is an open access policy language for humans and AI agents. It has a repository but no website, and openapl.org is a parked domain.

The owner wants openapl.org to serve the same purpose as opengpl.org, in the same style as opengpl.org and anysql.org. From how opengpl.org is built, that purpose is to be the public home of the language: explain it, let people read about the spec, host the schema at its canonical URL, show how to use the SDK and sidecar, and make it citable.

## Goals

- A visitor understands from the home page what OpenAPL decides and how it differs from OpenGPL.
- A visitor can get from the site to the spec, the schema and a working local install.
- `https://openapl.org/schema/v0.1/schema.json` returns the schema. This is the `$id` already declared in the schema file.
- The site is recognisably a sibling of opengpl.org and anysql.org.

## Non-goals

- Rendering the full `SPEC.md` on the site. The Spec page summarises and links to GitHub, as opengpl.org does.
- A policy playground, search, blog, analytics or dark mode.
- A benchmark page **(call)**. opengpl.org has none.
- Changes to the `openapl` repository, or publishing its packages.

## Anti-goals

The site fails, even if it works technically, if it does any of these:

- Shows an install command that does not work. `openapl` and `openapl-sidecar` are not on PyPI and no container image is published.
- Claims compliance. OpenAPL's evidence export contains observations only: no findings and no compliance determination.
- Claims to be more expressive than Rego or Cedar. The benchmark in the `openapl` repository says its results are not evidence of an advantage over Rego.
- Suggests that OpenAPL authenticates anyone. The gateway verifies tokens and the identity provider issues the `act` chain.
- Shows a DOI, or a Zenodo link, before one exists.

## Constraints

- Content source: `sadayamuthu/openapl` at commit `d9306d6dd4040a44bf96b925812ba7f04e617362`. Commands, policies and tables are copied from it, not rewritten.
- Shell source: `sadayamuthu/opengpl.org` at commit `eb972e78c1d3067185cebf860cc32554c06cbbb3`.
- Target: this repository, `openapl.org`, which has no commits yet.
- The product version is `0.1.0`; the spec is `v0.1.0-draft`.

## Approaches

1. **Copy the opengpl.org shell and replace the content (chosen).** Same stack, theme, components, tests and deploy workflow. Fastest, and the sites stay visually identical. Trade-off: a third copy of the shared components, so a theme change must be made in each repository.
2. **Extract a shared theme package first, then build on it.** Removes the duplication. Trade-off: needs a published package and changes to two live sites before openapl.org can ship.
3. **Use a documentation generator that renders `SPEC.md`.** The full spec would be on the site and stay current. Trade-off: it would not match the sibling sites without substantial theming, which is the main thing the owner asked for.

The owner asked for the opengpl.org style and purpose and then said to go ahead with the spec, without choosing among approaches. Approach 1 is therefore a **(call)**, confirmed or changed when this document is reviewed.

## Architecture

A static single-page app: React 19, Vite, Tailwind, React Router with `HashRouter`, Vitest and ESLint, with the same versions as opengpl.org. There is no backend.

Copied unchanged from opengpl.org: `src/index.css`, `tailwind.config.js`, `postcss.config.js`, `vite.config.js`, `eslint.config.js`, `src/main.jsx`, `src/components/ui.jsx`, `src/test/`.

Copied and adapted: `package.json`, `package-lock.json`, `index.html`, `src/App.jsx`, `DocPage.jsx` (its breadcrumb says "OpenGPL"), `Navbar.jsx`, `Footer.jsx`, `Citation.jsx`, `src/data/cite.js`, the pages, their tests, and `.github/workflows/deploy.yml`.

No OpenGPL text may remain, except where the site deliberately compares the two languages or links to opengpl.org.

### Routes

| Route | Page |
|---|---|
| `#/` | Home |
| `#/spec` | Spec |
| `#/schema` | Schema |
| `#/sdk` | SDK |
| `#/sidecar` | Sidecar |
| `/schema/v0.1/schema.json` | Static file, not a route |

The navigation bar matches opengpl.org: the wordmark `OpenAPL` with `APL` in the accent colour, "An OpenAstra framework ↗", the four page links, Cite, and GitHub.

The footer matches opengpl.org in form, with two differences: it shows no family number or category, and it states both licences (Apache-2.0 for code, schemas and examples; CC BY 4.0 for the specification text).

## Pages

### Home

```
OpenAPL  An OpenAstra framework ↗     Spec Schema SDK Sidecar Cite GitHub↗
===========================================================================
ACCESS POLICY · V0.1 · PUBLIC DRAFT      +-------------------------------+
Who can do what, for whom,               | # refund-delegation.apl.yaml  |
and the proof of it.                     | entitlements:                 |
[intro paragraph]                        |   - id: refund-small-orders   |
[Read the Spec] [Get the Schema]         +-------------------------------+
                                         ALLOW  DENY  REQUIRE_APPROVAL
---------------------------------------------------------------------------
WHY OPENAPL        01             02              03
---------------------------------------------------------------------------
DELEGATION CHAIN   human → support-agent → refund-agent → decision
---------------------------------------------------------------------------
OPENAPL AND OPENGPL     comparison table
---------------------------------------------------------------------------
DOCUMENTATION      01 Spec   02 Schema   03 SDK   04 Sidecar
---------------------------------------------------------------------------
CITE OPENAPL       [citation]              [status: v0.1 public draft]
```

- **Hero.** The headline is the README's tagline. The introduction says that OpenAPL is an open, declarative, vendor-neutral language for access decisions about humans, agents and services, which any gateway can enforce. The code block is the `refund-small-orders` entitlement from `spec/examples/refund-delegation.apl.yaml`, labelled as an excerpt.
- **Eyebrow.** opengpl.org shows its OpenAstra family number ("VI"). No number for OpenAPL was found in the repositories, so none is shown **(call)**.
- **Why OpenAPL.** Three points: it evaluates the whole delegation chain; decisions are deterministic and explainable, with no LLM; every decision is recorded and can be exported as OSCAL observations.
- **Delegation chain.** Replaces opengpl.org's "Control gates" section, in the same visual form. It shows `user:alice@acme.com → support-agent → refund-agent → decision`. Below it are the outcomes from the README table, including `amount: 350` giving `REQUIRE_APPROVAL(role:support-manager)`, a closed account giving `DENY`, and the chain without the support agent giving `DENY`. It states the rule: the origin and the caller must both be granted, every edge must carry the action, and any matching deny at any link wins.
- **OpenAPL and OpenGPL.** The README's comparison table, with a link to opengpl.org. It replaces opengpl.org's compliance badges, which would imply coverage OpenAPL does not claim **(call)**.
- **Documentation** and **Cite.** Same form as opengpl.org.

### Spec

- What a policy set contains: principals, humans, entitlements, denies and delegation, with the full example policy.
- How a decision is made, and the three outcomes.
- Delegation: `acts_for`, `may_delegate`, `max_depth`, `require_human_origin`, and the chain taken from nested RFC 8693 `act` claims in a gateway-verified JWT.
- Known limitations: a short summary linking to section 12 of the spec, and the statement that OpenAPL decides but does not authenticate.
- Links to `SPEC.md`, the changelog and the conformance suites on GitHub.
- The spec text is licensed CC BY 4.0. The page credits it and links to the licence.

### Schema

- The canonical URL and a download link.
- Editor setup for `*.apl.yaml`. Because these files are YAML, the example uses the `yaml.schemas` setting of the VS Code YAML extension, not the `json.schemas` setting.
- A table of the schema's top-level fields, stating that `openapl`, `policy` and `version` are required.

### SDK

- Python 3.11 or newer.
- Install from a clone: `git clone https://github.com/sadayamuthu/openapl`, `cd openapl`, then `pip install -e sdk`. A sentence says that nothing is published to PyPI yet.
- The README's Python example.
- A CLI reference for `validate`, `decide`, `explain` and `evidence`, including the exit codes of `decide`: 0 for `ALLOW`, 3 for `DENY`, 4 for `REQUIRE_APPROVAL`.

### Sidecar

- Build the image locally, then run it, with the README's commands. A sentence says that no image is published yet.
- The two interfaces: Envoy `ext_authz` (gRPC, port 9000) and AuthZEN 1.0 (HTTP, port 8081).
- The configuration table from `sidecar/README.md`.
- A visible security note: port 9000 must be reachable only by the gateway.
- Links to the agentgateway integration guide and the demo.

## Citation

The text comes from `CITATION.cff`: Karthikeyan Sadayamuthu, 2026, "OpenAPL: Access Policy Language for humans and AI agents", version 0.1.0.

There is no DOI yet, so the citation and the BibTeX entry use the GitHub repository URL, and the Zenodo link is absent. The DOI-specific code from opengpl.org is removed rather than kept behind a condition. Adding a DOI later is a small edit **(call)**.

## Schema file

`public/schema/v0.1/schema.json` is a byte-for-byte copy of `spec/schemas/openapl-v0.1.json` at the pinned commit. A test checks that its `$id` equals the canonical URL. When the schema changes, it is copied again by hand, as on opengpl.org.

## Deployment and launch

- The workflow matches opengpl.org: a push to `main` builds the site, writes `openapl.org` to `dist/CNAME`, and publishes to the `gh-pages` branch. Lint and tests run before the build **(call)**.
- openapl.org currently uses Namecheap parking. The owner must do these steps, because they change accounts outside this repository:
  1. Push this repository to GitHub.
  2. Set GitHub Pages to serve the `gh-pages` branch.
  3. Point the domain's DNS at GitHub Pages: A records `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`.
  4. Turn on "Enforce HTTPS" once the certificate is issued.

## Testing

- Component and page tests in the style of opengpl.org: each route renders its heading, and links go to the right places.
- Content tests for the anti-goals: no page contains `pip install openapl`, `zenodo` or `ghcr.io`, and OpenGPL appears only on the home page and in links to it.
- Schema test: the file parses and its `$id` is the canonical URL.
- Lint, tests and production build all pass.
- A manual check of every page at phone and desktop width, beside opengpl.org.
- After launch: the canonical schema URL returns 200 over HTTPS.

## Left to the builder

Exact body copy within the facts above, test names, component boundaries inside pages, and the wording of the page descriptions in `index.html`.
