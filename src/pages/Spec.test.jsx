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
