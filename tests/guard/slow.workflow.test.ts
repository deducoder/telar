import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (...path: string[]) => readFileSync(join(root, ...path), 'utf8');
const workflow = () => read('.github', 'workflows', 'slow.yml');

describe('the Slow workflow', () => {
	it('runs only when it is launched by hand, on no push or any other event', () => {
		expect(workflow()).toMatch(/^name: Slow$/m);
		expect(workflow()).toMatch(/^on:\n {2}workflow_dispatch:\n\npermissions:/m);
	});

	it('runs the whole suite as a slow machine, in the two engines and in three shares, with the command of the project', () => {
		expect(workflow()).toMatch(/^ {8}engine: \[chromium, webkit\]$/m);
		expect(workflow()).toMatch(/^ {8}shard: \[1, 2, 3\]$/m);
		expect(workflow()).toContain('- run: npm run test:slow -- --engine=${{ matrix.engine }} --shard=${{ matrix.shard }}/3\n');
		expect(workflow()).toMatch(/^ {6}fail-fast: false$/m);
		expect(workflow()).not.toMatch(/--retry|continue-on-error/);
	});

	it('prepares the machine as the Deploy workflow does, so what fails in one fails in the other', () => {
		const steps = (text: string) => /^ {4}steps:\n([\s\S]*?)(?=^ {6}(?:# One browser|- run: npm run test:slow))/m.exec(text)![1];
		expect(steps(workflow())).toBe(steps(read('.github', 'workflows', 'deploy.yml')));
	});

	it('reads the repository only, has a time limit, sees no secret and publishes nothing', () => {
		expect(workflow()).toMatch(/^permissions:\n {2}contents: read$/m);
		expect(workflow()).toMatch(/^ {4}timeout-minutes: 90$/m);
		expect(workflow()).not.toMatch(/secrets\.|wrangler|npm publish/i);
	});

	it('is in the release plan of the project, before the day of the release', () => {
		expect(read('CLAUDE.md')).toMatch(/^- Slow machine: `npm run test:slow`, or `\.github\/workflows\/slow\.yml` by hand, before the release day\.$/m);
	});
});
