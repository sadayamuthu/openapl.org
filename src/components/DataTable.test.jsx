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

it('forces a minimum width only when there are more than two columns', () => {
  const { rerender } = render(<DataTable caption="T" columns={['A', 'B']} rows={[['1', '2']]} />)
  expect(screen.getByRole('table')).not.toHaveClass('min-w-[36rem]')
  rerender(<DataTable caption="T" columns={['A', 'B', 'C']} rows={[['1', '2', '3']]} />)
  expect(screen.getByRole('table')).toHaveClass('min-w-[36rem]')
})
