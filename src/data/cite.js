export const CITE = {
  name: 'OpenAPL',
  key: 'openapl',
  title: 'OpenAPL: Access Policy Language for humans and AI agents',
  version: '0.1.0',
  year: 2026,
  url: 'https://github.com/sadayamuthu/openapl',
}

export const AUTHOR = 'Sadayamuthu, K.'
export const versionLabel = (v = CITE.version) => (/^\d/.test(v) ? `v${v}` : v)

export function citationText(c = CITE) {
  return `${AUTHOR} (${c.year}). ${c.title} (${versionLabel(c.version)}) [Software]. ${c.url}`
}

export function bibtex(c = CITE) {
  return [
    `@software{sadayamuthu${c.year}${c.key},`,
    `  author = {Sadayamuthu, Karthikeyan},`,
    `  title = {${c.title}},`,
    `  year = {${c.year}},`,
    `  version = {${c.version}},`,
    `  url = {${c.url}}`,
    `}`,
  ].join('\n')
}
