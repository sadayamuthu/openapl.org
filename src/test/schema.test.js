import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const raw = readFileSync('public/schema/v0.1/schema.json')

describe('hosted schema', () => {
  it('declares the canonical URL as its $id', () => {
    expect(JSON.parse(raw).$id).toBe('https://openapl.org/schema/v0.1/schema.json')
  })
  it('is byte-for-byte the pinned openapl schema', () => {
    expect(createHash('sha256').update(raw).digest('hex'))
      .toBe('22a0cc729775f06705a895cfa8c20918a42778c5070c6fb2c4e768a556444a4f')
  })
})
