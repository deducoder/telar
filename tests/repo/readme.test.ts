import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../', import.meta.url));

/** The text under a `## <heading>` of the README, up to the next `## `. */
function section(readme: string, heading: string): string {
	const start = readme.indexOf(`\n## ${heading}\n`);
	if (start === -1) return '';
	const rest = readme.slice(start + heading.length + 5);
	const end = rest.indexOf('\n## ');
	return end === -1 ? rest : rest.slice(0, end);
}

describe('README says how a piece is created or edited', () => {
	const text = section(readme(), 'How to create or edit a piece');

	function readme(): string {
		return readFileSync(join(root, 'README.md'), 'utf8');
	}

	it('has its own section', () => {
		expect(text).not.toBe('');
	});

	it('says it is decided first in the Telar canvas', () => {
		expect(text).toMatch(/primero en el canvas de Telar/i);
	});

	it('says it then enters a new version of Telar, declared in Jira', () => {
		expect(text).toMatch(/versión nueva de Telar/i);
		expect(text).toMatch(/Jira/);
	});

	it('says it is never done directly in the product', () => {
		expect(text).toMatch(/nunca se hace directo en el producto/i);
	});

	it('says only what is approved enters the canvas', () => {
		expect(text).toMatch(/lo aprobado entra al canvas/i);
		expect(text).toMatch(/propuestas y opciones rechazadas no/i);
	});
});

describe('README says how a product installs and uses Telar', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');
	const install = section(readme, 'Install');
	const usage = section(readme, 'Use');

	it('installs by Git tag with the read-only deploy key and its GitHub Actions secret', () => {
		expect(install).toMatch(/git\+ssh:\/\/git@github\.com\/deducoder\/telar\.git#v\d+\.\d+\.\d+/);
		expect(install).toMatch(/deploy key de solo lectura/i);
		expect(install).toMatch(/secret de GitHub Actions/i);
		expect(install).toMatch(/TELAR_DEPLOY_KEY/);
	});

	it('says how to load tokens.css, telar.css and the fonts of the pairs in use', () => {
		expect(usage).toMatch(/telar\/tokens\.css/);
		expect(usage).toMatch(/telar\/telar\.css/);
		expect(usage).toMatch(/fuentes de los pares que usa/i);
		expect(usage).toMatch(/solo nombra las familias/i);
	});

	it('says how to set data-accent, data-type and data-theme and what happens without them', () => {
		for (const attr of ['data-accent', 'data-type', 'data-theme']) expect(usage).toContain(attr);
		expect(usage).toMatch(/sin `data-accent`[^.]*Añil/i);
		expect(usage).toMatch(/sin `data-type`[^.]*Sobria/i);
		expect(usage).toMatch(/sin `data-theme`[^.]*claro/i);
	});

	it('lists every accent and every type pair that tokens.css defines', () => {
		const css = readFileSync(join(root, 'dist/tokens.css'), 'utf8');
		const accents = [...css.matchAll(/^\.telar\[data-accent="([^"]+)"\]\{/gm)].map((m) => m[1]);
		const pairs = [...css.matchAll(/^\.telar\[data-type="([^"]+)"\]\{/gm)].map((m) => m[1]);
		expect(accents.length).toBeGreaterThan(0);
		expect(pairs.length).toBeGreaterThan(0);
		for (const id of [...accents, ...pairs]) expect(usage).toContain(`\`${id}\``);
	});

	it('says the accent applies to the whole product and the pair only to its content', () => {
		expect(usage).toMatch(/acento[^.]*todo el producto/i);
		expect(usage).toMatch(/par tipográfico[^.]*solo[^.]*contenido/i);
	});
});
