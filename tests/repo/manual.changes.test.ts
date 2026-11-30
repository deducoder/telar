import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { inline, parseChangelog } from './playground/manual/changelog';

const root = fileURLToPath(new URL('../../', import.meta.url));

describe('the reader of the changelog, for the manual', () => {
	it('reads the introduction, each version, its lists, their items and what is told under each one', () => {
		const text = '# Changelog\n\nUno.\n\nDos.\n\n## v0.8.0\n\n### Changed\n\n- `a`: cambia.\n  - Antes: así.\n  - Después: asá.\n- Otro.\n\n### Breaking\n\n- Nada.\n';
		expect(parseChangelog(text)).toEqual({
			intro: ['Uno.', 'Dos.'],
			versions: [
				{
					title: 'v0.8.0',
					lists: [
						{ title: 'Changed', items: [{ text: '`a`: cambia.', details: ['Antes: así.', 'Después: asá.'] }, { text: 'Otro.', details: [] }] },
						{ title: 'Breaking', items: [{ text: 'Nada.', details: [] }] }
					]
				}
			]
		});
	});

	it('fails what it does not know how to show, and names the line, so nothing is left out of the page unseen', () => {
		for (const line of ['#### Aparte', '1. Primero', '* Con asterisco', '    - Más adentro', '> Cita', '| a | b |', '```'])
			expect(() => parseChangelog(`# Changelog\n\n## v0.8.0\n\n### Added\n\n${line}\n`), line).toThrow(line);
		expect(() => parseChangelog('# Changelog\n\n## v0.8.0\n\n- Sin lista.\n')).toThrow('- Sin lista.');
	});

	it('fails marks it would show as they are written, outside code', () => {
		for (const line of ['- **Importante:** revisa.', '- ![imagen](a.png)', '- Ver <https://example.com>.'])
			expect(() => parseChangelog(`# Changelog\n\n## v0.8.0\n\n### Added\n\n${line}\n`), line).toThrow(line);
		expect(() => parseChangelog('# Changelog\n\n## v0.8.0\n\n### Added\n\n- El código `a ** b` y `<div>` sí se muestra.\n')).not.toThrow();
	});

	it('tells the text from the code and the links of a line', () => {
		expect(inline('Usa `t-new`, o ``- `x`: y.``, ver [las notas](https://example.com/n).')).toEqual([
			{ text: 'Usa ' },
			{ code: 't-new' },
			{ text: ', o ' },
			{ code: '- `x`: y.' },
			{ text: ', ver ' },
			{ text: 'las notas', href: 'https://example.com/n' },
			{ text: '.' }
		]);
	});

	it('reads the whole changelog of the repository', () => {
		const read = parseChangelog(readFileSync(join(root, 'CHANGELOG.md'), 'utf8'));
		expect(read.versions.map((one) => one.title)).toEqual(expect.arrayContaining(['v0.8.0', 'v0.7.0']));
	});
});
