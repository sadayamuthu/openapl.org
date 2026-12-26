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

it('writes the decision log in decide that evidence then reads', () => {
  const blocks = [...document.querySelectorAll('pre')].map((p) => p.textContent)
  const decide = blocks.findIndex((t) => t.includes('openapl decide'))
  const evidence = blocks.findIndex((t) => t.includes('openapl evidence decisions.jsonl'))
  expect(blocks[decide]).toContain('--log decisions.jsonl')
  expect(evidence).toBeGreaterThan(decide)
})
