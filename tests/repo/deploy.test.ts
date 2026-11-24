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

	it('runs on every push to develop and by hand, and never from main', () => {
		expect(workflow).toMatch(/^on:\n {2}push:\n {4}branches: \[develop\]\n {2}workflow_dispatch:/m);
		expect(workflow).toMatch(/^ {4}if: github\.ref_name == 'develop'$/m);
		// Only the branches of the triggers matter: no other event can start it and no filter names main
		expect(workflow).not.toMatch(/^\s*(pull_request|pull_request_target|schedule|issue_comment)/m);
		expect(workflow.match(/^ {4}branches: .*$/gm)).toEqual(['    branches: [develop]']);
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
