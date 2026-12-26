import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AppRoutes } from './App'

const renderAt = (path) => render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>)

describe('routes', () => {
  it.each([
    ['/', 'Who can do what, for whom — and the proof of it.'],
    ['/spec', 'The OpenAPL Specification'],
    ['/schema', 'OpenAPL JSON Schema'],
    ['/sdk', 'OpenAPL Python SDK'],
    ['/sidecar', 'OpenAPL Sidecar'],
    ['/nope', 'Who can do what, for whom — and the proof of it.'],
  ])('%s renders %s', (path, h1) => {
    renderAt(path)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(h1)
  })

  it('scrolls to #cite when linked from another page', () => {
    const spy = vi.spyOn(Element.prototype, 'scrollIntoView')
    renderAt('/#cite')
    expect(spy).toHaveBeenCalled()
    spy.mockRestore()
  })
})
