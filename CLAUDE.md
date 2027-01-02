## Gemba

- Jira Project: TELAR
- Jira Site: deducoder.atlassian.net
- Confluence Space: Telar
- Integration: merge
- Language: es-MX

## Code layout

El código se agrupa en tres dominios con dependencia en una sola dirección: `components` usa las clases de `styles`, `styles` usa las variables de `tokens`, y ninguno usa al que está encima.

- `tokens`, domain, `tokens/`
- `styles`, domain, `styles/`
- `components`, domain, `components/`
- `package`, technical, `package.json`
- `docs`, technical, `README.md`
- `manual`, technical, `tests/playground/`
- `harness`, technical, `tests/browser/`
- `visual`, technical, `tests/visual/`
- `guard`, technical, `tests/guard/`
- `testing`, technical, `testing/`
- `check`, technical, `check/`

Reglas:

- Lo que cambia junto vive junto: cada dominio guarda sus pruebas junto a sus archivos.
- Un dominio depende de otro solo por su entrada pública y en una sola dirección.

Validator: `npm test`

## Release

- Version: `version` in `package.json` and `package-lock.json`, the checks of `tests/guard/layout.test.ts` and `tests/guard/readme.test.ts`, the heading `## Unreleased` of `CHANGELOG.md`, and the day of the version in the `dates` of `tests/playground/manual/releases.ts`.
- Slow machine: `npm run test:slow`, or `.github/workflows/slow.yml` by hand, before the release day.
- Bump: `chore(package): bump telar to vX.Y.Z`.
- Tag: `vX.Y.Z`.
- Deploy: `.github/workflows/deploy.yml`, on push to main.
- Publish: `.github/workflows/publish.yml`, on push of the tag.
