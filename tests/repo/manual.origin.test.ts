import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const manual = fileURLToPath(new URL('./playground/manual/', import.meta.url));
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((one) => (one.isDirectory() ? files(join(dir, one.name)) : /\.(svelte|ts)$/.test(one.name) ? [join(dir, one.name)] : []));

describe('the manual tells where Telar is made only as Chiapas', () => {
	it('names no city and no communities in any page, example or frame', () => {
		for (const file of files(manual)) expect(readFileSync(file, 'utf8'), file).not.toMatch(/San Cristóbal|comunidades/);
	});

	it('says «Hecho en Chiapas» in the example of the type scale', () => {
		expect(readFileSync(join(manual, 'pages/foundations/type-scale.svelte'), 'utf8')).toContain("small: 'Hecho en Chiapas'");
	});
});
