import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../', import.meta.url));
// What a product or a reader gets: every versioned file but the built ones, the tests and the instructions of the repository
const files = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' })
	.split('\n')
	.filter((file) => file && file !== 'CLAUDE.md' && !file.startsWith('dist/') && !file.endsWith('.test.ts'));

describe('Telar presents itself as its own system (TELAR-246)', () => {
	it('names DEDU only in the rights notice of the foot of the manual; the address of the repository stays', () => {
		expect(files.length).toBeGreaterThan(100);
		const named = files.flatMap((file) =>
			readFileSync(join(root, file), 'utf8')
				.split('\n')
				.filter((line) => /dedu/i.test(line.replaceAll('deducoder', '')))
				.map((line) => `${file}: ${line.trim()}`)
		);
		expect(named).toEqual(['tests/repo/playground/manual/ManualFoot.svelte: <span>© 2026 DEDU</span>']);
	});

	it('describes telar.css as the pieces of Telar, with the prefix their classes have', () => {
		expect(readFileSync(join(root, 'styles/telar.css'), 'utf8')).toContain('The pieces of Telar (.t-*), one stylesheet for every product.');
	});
});
