import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { familyName, modes, tokens, voices, type FoundationTokens } from './playground/manual/foundations/foundations';

const here = fileURLToPath(new URL('.', import.meta.url));
const copy = (): FoundationTokens => JSON.parse(JSON.stringify(tokens));

describe('the type of the manual is the tokens of the repository', () => {
	it('reads the three voices with the font stack each one holds, resolving the role to its family', () => {
		const found = voices(tokens);
		expect(found.map((one) => one.token)).toEqual(['--font-title', '--font-text', '--font-mono']);
		expect(found[0].value).toBe(tokens.type.families.serif);
		expect(found[1].value).toBe(tokens.type.families.sans);
		expect(found[2].value).toBe(tokens.type.families.mono);
		expect(found.map((one) => one.name)).toEqual(['IBM Plex Serif', 'IBM Plex Sans', 'IBM Plex Mono']);
		expect(familyName('"Fraunces", Georgia, serif')).toBe('Fraunces');
	});

	it('shows a new family of a token with no copy: the page follows the token', () => {
		const changed = copy();
		changed.type.families.serif = '"Fraunces", Georgia, serif';
		expect(voices(changed)[0]).toMatchObject({ value: '"Fraunces", Georgia, serif', name: 'Fraunces' });
		expect(modes).toEqual(['light', 'dark']);
	});

	it('never writes a color or a font of its own: the pages and their pieces carry no hex literal and no family name in their code', () => {
		const root = join(here, 'playground/manual');
		const files = ['foundations/Modes.svelte', 'foundations/foundations.ts', 'pages/foundations/typography.svelte'];
		for (const file of files.filter((one) => existsSync(join(root, one)))) {
			const code = readFileSync(join(root, file), 'utf8').replace(/<\/?code>/g, '');
			expect(code, file).not.toMatch(/#[0-9a-f]{6}\b/i);
			expect(code.replace(/^.*(?:lede=|<p>|<li>|Plex).*$/gm, ''), file).not.toMatch(/"IBM Plex (Serif|Sans|Mono)"/);
		}
	});
});
