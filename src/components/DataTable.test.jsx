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
