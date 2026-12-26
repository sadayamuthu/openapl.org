# openapl.org

Source of [openapl.org](https://openapl.org), the website of [OpenAPL](https://github.com/sadayamuthu/openapl), and host of its JSON Schema at `https://openapl.org/schema/v0.1/schema.json`.

## Develop

Needs Node 20 or newer.

```sh
npm ci
npm run dev         # local server
npm run lint
npm test -- --run
npm run build       # output in dist/
```

## Sources

- Site shell: `sadayamuthu/opengpl.org` at `eb972e78c1d3067185cebf860cc32554c06cbbb3`
- Content, schema and example policy: `sadayamuthu/openapl` at `d9306d6dd4040a44bf96b925812ba7f04e617362`

To refresh the schema, copy `spec/schemas/openapl-v0.1.json` from the `openapl` repository to `public/schema/v0.1/schema.json`, then update the hash in `src/test/schema.test.js`. `src/data/refund-delegation.apl.yaml` is a copy of the file of the same name in `spec/examples/`.

## Deploy

A push to `main` runs lint, tests and the build, then publishes `dist/` to the `gh-pages` branch.

First launch:

1. Push `main` to GitHub and wait for the workflow to create `gh-pages`.
2. In the repository settings, serve GitHub Pages from the `gh-pages` branch.
3. At the domain registrar, replace the parking records for `openapl.org` with A records `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`.
4. Turn on "Enforce HTTPS" once the certificate is issued.
