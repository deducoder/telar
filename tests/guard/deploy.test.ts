import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../', import.meta.url));
const workflow = readFileSync(join(root, '.github', 'workflows', 'deploy.yml'), 'utf8');
const scripts = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).scripts;

/** The text of one job of the workflow, from its name to the next job: its steps are in the order of its lines. */
const job = (name: string) => {
	const start = workflow.search(new RegExp(`^ {2}${name}:$`, 'm'));
	expect(start, `job ${name}`).toBeGreaterThan(-1);
	const rest = workflow.slice(start + 1);
	const next = rest.search(/^ {2}\w[\w-]*:$/m);
	return next === -1 ? rest : rest.slice(0, next);
};
const inOrder = (text: string, steps: string[]) => {
	const places = steps.map((step) => {
		const index = text.indexOf(step);
		expect(index, step).toBeGreaterThan(-1);
		return index;
	});
	expect(places).toEqual([...places].sort((a, b) => a - b));
};

describe('the Deploy workflow', () => {
	it('is named Deploy, as the one of the other products', () => {
		expect(workflow).toMatch(/^name: Deploy$/m);
		expect(workflow).toMatch(/^run-name: Deploy$/m);
	});

	it('runs on every push to main and by hand, and publishes only from main', () => {
		expect(workflow).toMatch(/^on:\n {2}push:\n {4}branches: \[main\]\n {2}workflow_dispatch:\n\npermissions:/m);
		expect(workflow).toMatch(/^ {4}if: github\.ref_name == 'main'$/m);
		// No other event can start it, and no job names another branch: not a pull request, not a schedule, never develop
		expect(workflow).not.toMatch(/^\s*(pull_request|pull_request_target|schedule|issue_comment)\b/m);
		expect(workflow).not.toContain("== 'develop'");
	});

	it('is the deploy that the release plan of the project names, on push to main', () => {
		const plan = readFileSync(join(root, 'CLAUDE.md'), 'utf8');
		expect(plan).toMatch(/^- Deploy: `?\.github\/workflows\/deploy\.yml`?, on push to main\.$/m);
	});

	it('reads the repository only, never cancels a deploy in progress and gives every job a time limit', () => {
		expect(workflow).toMatch(/^permissions:\n {2}contents: read$/m);
		expect(workflow).toMatch(/^concurrency:\n {2}group: deploy\n {2}cancel-in-progress: false$/m);
		for (const name of ['test', 'deploy']) {
			const limit = Number(job(name).match(/^ {4}timeout-minutes: (\d+)$/m)?.[1]);
			expect(limit, name).toBeGreaterThan(0);
			expect(limit, name).toBeLessThanOrEqual(30);
		}
	});

	it('runs the tests in a matrix of the two engines and three shards, and starts only from main', () => {
		const tests = job('test');
		expect(tests).toMatch(/^ {4}if: github\.ref_name == 'main'$/m);
		expect(tests).toMatch(/^ {8}engine: \[chromium, webkit\]$/m);
		expect(tests).toMatch(/^ {8}shard: \[1, 2, 3\]$/m);
		// Chromium runs everything, WebKit only the tests of the browser, each one in its own part of the files
		expect(tests).toMatch(/^ {10}- engine: chromium\n {12}filter: ''$/m);
		expect(tests).toMatch(/^ {10}- engine: webkit\n {12}filter: \.browser\.test$/m);
		expect(tests).toContain('TELAR_ENGINE: ${{ matrix.engine }}');
		expect(tests).toContain('npx vitest run ${{ matrix.filter }} ${{ matrix.skip }} --maxWorkers=2 --shard=${{ matrix.shard }}/3');
		// Some tests of the harness open both engines whatever the one of the run, so every part has both installed
		expect(tests).toContain('npx playwright install --with-deps chromium webkit');
	});

	it('opens one browser per core of the runner and never retries a test that fails', () => {
		const tests = job('test');
		expect(tests).toMatch(/^ {4}runs-on: ubuntu-latest$/m);
		expect(tests).toContain('--maxWorkers=2 ');
		expect(workflow).not.toMatch(/--retry/);
	});

	it('runs the manual and the playground in Chromium only, and every other test of the browser in WebKit too', () => {
		const tests = job('test');
		expect(tests).toMatch(/^ {10}- engine: chromium\n {12}filter: ''\n {12}skip: ''$/m);
		expect(tests).toMatch(/^ {10}- engine: webkit\n {12}filter: \.browser\.test\n {12}skip: --exclude 'tests\/playground\/manual\.\*' --exclude 'tests\/playground\/playground\.\*'$/m);
	});

	it('keeps the browsers of Playwright between runs, by the version of Playwright that downloads them', () => {
		const tests = job('test');
		expect(tests).toContain('uses: actions/cache@v4');
		expect(tests).toContain('path: ~/.cache/ms-playwright');
		expect(tests).toContain("key: playwright-${{ runner.os }}-${{ steps.playwright.outputs.version }}");
		inOrder(tests, ['npm ci', 'id: playwright', 'actions/cache@v4', 'playwright install', 'npx vitest run']);
	});

	it('checks out the whole history with its tags in every part, because the guard of the public API compares with the last tag', () => {
		expect(job('test')).toMatch(/uses: actions\/checkout@v4\n {8}with:\n {10}fetch-depth: 0\n/);
	});

	it('lets every part of the tests finish when one fails, so each one shows its own error', () => {
		expect(job('test')).toMatch(/^ {6}fail-fast: false$/m);
	});

	it('installs, seeds the cache and runs the tests of each part in that order', () => {
		inOrder(job('test'), ['npm ci', 'npm cache add', 'playwright install', 'npx vitest run']);
	});

	it('builds and publishes only after every part of the tests passed, and only the deploy sees the secrets', () => {
		const deploy = job('deploy');
		expect(deploy).toMatch(/^ {4}needs: test$/m);
		expect(deploy).toMatch(/^ {4}if: github\.ref_name == 'main'$/m);
		// The playground reads dist/tokens.css and the components from their folder; dist/svelte comes with the checkout
		inOrder(deploy, ['npm ci', 'node tokens/build.ts', 'npm run build:playground', 'cloudflare/wrangler-action@v3']);
		expect(deploy).not.toMatch(/npm run build\n/);
		expect(deploy).not.toMatch(/npx (vitest|playwright)|npm (test|run test)/);
		expect(job('test')).not.toMatch(/secrets\./);
	});

	it('seeds the npm cache with the dependencies of the package after npm ci and before the tests that install offline', () => {
		const dependencies = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).dependencies as Record<string, string>;
		const specs = Object.entries(dependencies).map(([name, version]) => `${name}@${version}`);
		expect(specs.length).toBeGreaterThan(0);
		const seed = `npm cache add ${specs.join(' ')}`;
		expect(job('test')).toContain(`- run: ${seed}\n`);
		inOrder(job('test'), ['npm ci', seed, 'npx vitest run']);
	});

	it('publishes the manual as the Worker telar with the secrets of the repository, and no longer to Pages', () => {
		expect(workflow).toContain('apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}');
		expect(workflow).toContain('accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}');
		expect(workflow).toMatch(/^ {10}command: deploy$/m);
		expect(workflow).not.toMatch(/pages deploy|telar-playground/);
	});

	it('publishes with a fixed Wrangler of 4 or later, since the 3.90 the action installs on its own asks a Worker of static files for an entry point', () => {
		const version = workflow.match(/^ {10}wranglerVersion: '(\d+)\.(\d+)\.(\d+)'$/m);
		expect(version, 'wranglerVersion').not.toBeNull();
		expect(Number(version![1])).toBeGreaterThanOrEqual(4);
	});

	it('has the Worker telar serve what the playground build writes, on telar.deducoder.com as its own domain', () => {
		const worker = readFileSync(join(root, 'wrangler.jsonc'), 'utf8');
		expect(worker).toMatch(/"name": "telar"/);
		expect(worker).toMatch(/"routes": \[\{ "pattern": "telar\.deducoder\.com", "custom_domain": true \}\]/);
		expect(worker).toMatch(/"directory": "\.\/playground-dist"/);
		expect(scripts['build:playground']).toMatch(/ playground-dist$/);
	});

	it('has the script that runs the browser tests in WebKit', () => {
		expect(scripts['test:webkit']).toBe('TELAR_ENGINE=webkit vitest run .browser.test');
	});
});

/** Whether Git ignores a path of the repository, by the rules of its .gitignore. */
const ignored = (path: string) => {
	try {
		execFileSync('git', ['check-ignore', '--quiet', path], { cwd: root });
		return true;
	} catch {
		return false;
	}
};

describe('the keys of the deploy', () => {
	it('stay out of Git, so a `git add .` never publishes them', () => {
		expect(ignored('telar_deploy')).toBe(true);
		expect(ignored('telar_deploy.pub')).toBe(true);
	});
});

describe('the local state of Wrangler', () => {
	it('stays out of Git, so a `git add .` never publishes what wrangler writes when it runs here', () => {
		expect(ignored('.wrangler/state/v3/cache.sqlite')).toBe(true);
		expect(ignored('.wrangler/tmp/bundle.js')).toBe(true);
	});
});
