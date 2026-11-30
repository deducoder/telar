import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (...path: string[]) => readFileSync(join(root, ...path), 'utf8');
const workflow = () => read('.github', 'workflows', 'visual.yml');
const scripts = JSON.parse(read('package.json')).scripts as Record<string, string>;
const playwright = (createRequire(import.meta.url)('playwright/package.json') as { version: string }).version;
const image = `mcr.microsoft.com/playwright:v${playwright}-noble`;

describe('the Visual workflow', () => {
	it('runs only when it is launched by hand, on no push or any other event', () => {
		expect(workflow()).toMatch(/^name: Visual$/m);
		expect(workflow()).toMatch(/^on:\n {2}workflow_dispatch:\n\npermissions:/m);
	});

	it('compares inside the image of the installed Playwright, the same one the captures are approved in', () => {
		expect(workflow()).toContain(`      image: ${image}\n`);
		for (const name of ['test:visual', 'test:visual:update']) expect(scripts[name], name).toContain(` ${image} npm run test:visual:image`);
		expect(workflow()).toMatch(/^ {6}- run: npm ci\n {6}- run: npm run test:visual:image$/m);
	});

	it('only compares: it never approves a capture', () => {
		expect(workflow()).not.toMatch(/TELAR_APPROVE|test:visual:update/);
		expect(scripts['test:visual']).not.toContain('TELAR_APPROVE');
		expect(scripts['test:visual:update']).toContain('-e TELAR_APPROVE=1 ');
	});

	it('keeps the differences of a comparison that fails, to look at each piece and mode', () => {
		expect(workflow()).toMatch(/^ {6}- if: failure\(\)\n {8}uses: actions\/upload-artifact@v4\n {8}with:\n {10}name: differences\n {10}path: tests\/repo\/visual\/differences\/$/m);
	});

	it('reads the repository only, has a time limit, sees no secret and publishes nothing', () => {
		expect(workflow()).toMatch(/^permissions:\n {2}contents: read$/m);
		expect(workflow()).toMatch(/^ {4}timeout-minutes: 15$/m);
		expect(workflow()).not.toMatch(/secrets\.|wrangler|deploy/i);
	});
});
