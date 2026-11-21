import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const here = fileURLToPath(new URL('.', import.meta.url));
const tokens = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));
const base: { name: string; path: string }[] = tokens.icons.base;

describe('icon set', () => {
	it('has the icons of the state head (canvas v135)', () => {
		const names = base.map((icon) => icon.name);
		for (const name of ['mark_email_read', 'link_off', 'block', 'cloud_off']) expect(names, name).toContain(name);
	});

	it('has no icon twice and every icon has a path', () => {
		const names = base.map((icon) => icon.name);
		expect(new Set(names).size).toBe(names.length);
		for (const icon of base) expect(icon.path, icon.name).toMatch(/^[Mm][\d\s.,a-zA-Z-]+$/);
	});
});
