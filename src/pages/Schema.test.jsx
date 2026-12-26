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
