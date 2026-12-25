import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../', import.meta.url));
const workflow = readFileSync(join(root, '.github', 'workflows', 'publish.yml'), 'utf8');
const [token, publish] = workflow.split(/^ {2}publish:$/m);
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

describe('the package in npm', () => {
	it('is @deducoder/telar, open to everyone and no longer private', () => {
		expect(pkg.name).toBe('@deducoder/telar');
		expect(pkg).not.toHaveProperty('private');
		expect(pkg.publishConfig).toEqual({ access: 'public' });
		expect(pkg.repository.url).toBe('git+https://github.com/deducoder/telar.git');
		const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
		expect([lock.name, lock.packages[''].name]).toEqual([pkg.name, pkg.name]);
	});

	it('is the same by hand and from the workflow: every file is in Git already built, and no script changes it on the way', () => {
		for (const script of ['prepare', 'prepack', 'postpack', 'prepublishOnly', 'prepublish']) expect(pkg.scripts, script).not.toHaveProperty(script);
		const [{ files }] = JSON.parse(execFileSync('npm', ['pack', '--dry-run', '--json'], { cwd: root, encoding: 'utf8' }));
		const inGit = new Set(execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' }).split('\n'));
		expect(files.length).toBeGreaterThan(100);
		expect(files.map(({ path }: { path: string }) => path).filter((path: string) => !inGit.has(path))).toEqual([]);
	});
});

describe('the Publish workflow', () => {
	it('runs on the tag of a version and by hand, and publishes only from a tag', () => {
		expect(workflow).toMatch(/^on:\n {2}push:\n {4}tags: \['v\*'\]\n {2}workflow_dispatch:\n\npermissions:\n {2}contents: read$/m);
		expect(publish).toMatch(/^ {4}needs: token\n {4}if: github\.event_name == 'push' && github\.ref_type == 'tag'$/m);
		expect(token).not.toContain('npm publish');
	});

	it('publishes nothing when the tag is not the version of the package', () => {
		const check = publish.indexOf(`test "$GITHUB_REF_NAME" = "v$(node -p "require('./package.json').version")"`);
		expect(check).toBeGreaterThan(-1);
		expect(publish.indexOf('- run: npm publish')).toBeGreaterThan(check);
	});

	it('takes the token from the secret of the repository, and no file carries one', () => {
		expect([...workflow.matchAll(/NODE_AUTH_TOKEN: (.*)/g)].map((found) => found[1])).toEqual(['${{ secrets.NPM_TOKEN }}', '${{ secrets.NPM_TOKEN }}']);
		expect(token).toContain('npm whoami > /dev/null');
		// `git grep` ends with 1 when it finds nothing
		expect(spawnSync('git', ['grep', '-lE', 'npm_[A-Za-z0-9]{36}'], { cwd: root }).status).toBe(1);
	});

	it('is the one that the release plan of the project names', () => {
		expect(readFileSync(join(root, 'CLAUDE.md'), 'utf8')).toMatch(/^- Publish: `\.github\/workflows\/publish\.yml`, on push of the tag\.$/m);
	});
});
