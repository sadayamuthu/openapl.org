import { render, screen, fireEvent, act } from '@testing-library/react'
import Citation from './Citation'
import { citationText, bibtex } from '../data/cite'

const REPO = 'https://github.com/sadayamuthu/openapl'

const mockClipboard = () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
  return writeText
}

describe('Citation', () => {
  const original = navigator.clipboard
  afterEach(() => Object.defineProperty(navigator, 'clipboard', { value: original, configurable: true }))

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

  it('copies the citation and BibTeX', async () => {
    const writeText = mockClipboard()
    render(<Citation />)
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Copy citation for OpenAPL' })) })
    expect(writeText).toHaveBeenCalledWith(citationText())
    expect(screen.getByRole('status')).toHaveTextContent('Citation copied')
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Copy BibTeX for OpenAPL' })) })
    expect(writeText).toHaveBeenCalledWith(bibtex())
  })

  it('reveals and selects the text when the clipboard is unavailable', async () => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true })
    render(<Citation />)
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Copy BibTeX for OpenAPL' })) })
    const box = screen.getByRole('textbox', { name: 'BibTeX' })
    expect(box).toHaveValue(bibtex())
    expect(box.selectionEnd - box.selectionStart).toBe(bibtex().length)
  })
})
