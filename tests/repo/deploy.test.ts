import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../', import.meta.url));
const workflow = readFileSync(join(root, '.github', 'workflows', 'deploy.yml'), 'utf8');
const scripts = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).scripts;

/** Where a step of the job is, by a text of its line: the order of the steps is the order of the lines. */
const at = (text: string) => {
	const index = workflow.indexOf(text);
	expect(index, text).toBeGreaterThan(-1);
	return index;
};

describe('the Deploy workflow', () => {
	it('is named Deploy, as the one of the other products', () => {
		expect(workflow).toMatch(/^name: Deploy$/m);
		expect(workflow).toMatch(/^run-name: Deploy$/m);
	});

	it('runs only by hand and only from develop, never from main', () => {
		expect(workflow).toMatch(/^on:\n {2}workflow_dispatch:\n\npermissions:/m);
		expect(workflow).toMatch(/^ {4}if: github\.ref_name == 'develop'$/m);
		// No other event can start it: not a push, not a pull request, not a schedule
		expect(workflow).not.toMatch(/^\s*(push|pull_request|pull_request_target|schedule|issue_comment|branches)\b/m);
	});

	it('reads the repository only, never cancels a deploy in progress and has a time limit', () => {
		expect(workflow).toMatch(/^permissions:\n {2}contents: read$/m);
		expect(workflow).toMatch(/^concurrency:\n {2}group: deploy\n {2}cancel-in-progress: false$/m);
		expect(workflow).toMatch(/^ {4}timeout-minutes: \d+$/m);
		// Both engines, the playground pass over every piece and the builds do not fit in less than the half an hour of a cold runner
		expect(Number(workflow.match(/^ {4}timeout-minutes: (\d+)$/m)![1])).toBeGreaterThanOrEqual(30);
	});

	it('installs both engines, runs every test in them and builds before it publishes', () => {
		const order = ['npm ci', 'playwright install --with-deps chromium webkit', 'npm test', 'npm run test:webkit', 'npm run build\n', 'npm run build:playground', 'cloudflare/wrangler-action@v3'];
		const places = order.map(at);
		expect(places).toEqual([...places].sort((a, b) => a - b));
	});

	it('seeds the npm cache with the dependencies of the package after npm ci and before the tests that install offline', () => {
		const dependencies = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).dependencies as Record<string, string>;
		const specs = Object.entries(dependencies).map(([name, version]) => `${name}@${version}`);
		expect(specs.length).toBeGreaterThan(0);
		const seed = `npm cache add ${specs.join(' ')}`;
		expect(workflow).toContain(`- run: ${seed}\n`);
		expect(at('npm ci')).toBeLessThan(at(seed));
		expect(at(seed)).toBeLessThan(at('npm test'));
	});

	it('publishes the playground to Cloudflare Pages with the secrets of the repository', () => {
		expect(workflow).toContain('apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}');
		expect(workflow).toContain('accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}');
		expect(workflow).toMatch(/command: pages deploy playground-dist --project-name=telar-playground/);
	});

	it('has the script that runs the browser tests in WebKit', () => {
		expect(scripts['test:webkit']).toBe('TELAR_ENGINE=webkit vitest run .browser.test');
	});
});

describe('the keys of the deploy', () => {
	it('stay out of Git, so a `git add .` never publishes them', () => {
		const ignored = (path: string) => {
			try {
				execFileSync('git', ['check-ignore', '--quiet', path], { cwd: fileURLToPath(new URL('../../', import.meta.url)) });
				return true;
			} catch {
				return false;
			}
		};
		expect(ignored('telar_deploy')).toBe(true);
		expect(ignored('telar_deploy.pub')).toBe(true);
	});
});
