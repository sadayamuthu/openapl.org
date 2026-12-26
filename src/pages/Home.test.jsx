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
