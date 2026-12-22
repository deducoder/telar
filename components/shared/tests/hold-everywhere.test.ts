import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { components, relativeImports } from '../../../tests/guard/components';

const root = fileURLToPath(new URL('../../../', import.meta.url));

describe('hold.js in the components', () => {
	// A product that uses the components sees the pressed state on an iPhone with nothing more to load: each one brings hold.js
	it('is imported by every component of the package', () => {
		const missing = components(root)
			.filter(({ name, path }) => path === `${name}/${name}.svelte`)
			.filter(({ path }) => !relativeImports(readFileSync(join(root, 'components', path), 'utf8')).includes('../shared/hold.js'))
			.map(({ name }) => name);
		expect(missing).toEqual([]);
	});
});
