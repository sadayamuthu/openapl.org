import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Sidecar from './Sidecar'

const REPO = 'https://github.com/sadayamuthu/openapl'
beforeEach(() => { render(<MemoryRouter><Sidecar /></MemoryRouter>) })

it('builds locally, from the clone, before running', () => {
  const code = [...document.querySelectorAll('pre')].map((p) => p.textContent).join('\n')
  const build = code.indexOf('docker build -f sidecar/Dockerfile -t openapl-sidecar:dev .')
  const run = code.indexOf('docker run -d -p 127.0.0.1:8081:8081')
  expect(build).toBeGreaterThan(-1)
  expect(run).toBeGreaterThan(build)
  expect(code).toContain('http://127.0.0.1:8081/access/v1/evaluation')
  expect(screen.getByText(/No image is published yet/)).toBeInTheDocument()
  expect(screen.getByText(/from the root of the clone/)).toBeInTheDocument()
})
it('warns that only the gateway may reach port 9000', () => {
  expect(screen.getByRole('note')).toHaveTextContent(/Port 9000 \(ext_authz\) must be reachable only by the gateway/)
})
it('lists all eleven configuration variables', () => {
  const names = within(screen.getByRole('table', { name: 'Configuration' })).getAllByRole('rowheader').map((h) => h.textContent)
  expect(names).toHaveLength(11)
  expect(names).toEqual(expect.arrayContaining(['OPENAPL_POLICY_DIR', 'OPENAPL_PDP_TOKEN', 'OPENAPL_EXTAUTHZ_PORT', 'OPENAPL_DIRECTORY_SNAPSHOT']))
})
it.each([
  [/agentgateway integration guide/, `${REPO}/blob/main/docs/integrations/agentgateway.md`],
  [/demo/i, `${REPO}/tree/main/demo/agentgateway`],
])('links %s', (name, href) => {
  expect(screen.getByRole('link', { name })).toHaveAttribute('href', href)
})

it('warns that dev mode is unsafe outside local development', () => {
  const row = screen.getByRole('rowheader', { name: 'OPENAPL_DEV_MODE' }).closest('tr')
  expect(row).toHaveTextContent(/callers can state their own chain/)
  expect(row).toHaveTextContent(/AuthZEN needs no token/)
  expect(row).toHaveTextContent(/Local development only/)
})
