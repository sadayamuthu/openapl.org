import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)])
const files = ['index.html', ...walk('src').filter((f) => /\.jsx?$/.test(f) && !f.includes('.test.'))]
const matching = (re, list = files) => list.filter((f) => re.test(readFileSync(f, 'utf8')))

describe('site wording', () => {
  it('offers no package, image or archive that does not exist', () => {
    expect(matching(/pip install openapl|zenodo|ghcr\.io/i)).toEqual([])
  })
  it('mentions OpenGPL only on the home page', () => {
    expect(matching(/opengpl/i, files.filter((f) => f !== join('src', 'pages', 'Home.jsx')))).toEqual([])
  })
})
