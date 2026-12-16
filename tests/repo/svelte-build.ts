import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const here = new URL('../../', import.meta.url).pathname;

/** Every file under `dir` as `relative path -> content`; a missing folder has none. */
function filesOf(dir: string): Record<string, string> {
	if (!existsSync(dir)) return {};
	return Object.fromEntries(
		readdirSync(dir, { recursive: true, withFileTypes: true })
			.filter((entry) => entry.isFile())
			.map((entry) => {
				const path = join(entry.parentPath, entry.name);
				return [path.slice(dir.length + 1), readFileSync(path, 'utf8')];
			})
			.sort(([a], [b]) => (a < b ? -1 : 1)),
	);
}

/** A scratch copy of what the package needs to build and pack: the manifest, the compiler options, the stylesheets and `components/`, with Telar's own `node_modules`. */
export function scratchCopy(root: string, extra: Record<string, string> = {}): string {
	const copy = mkdtempSync(join(tmpdir(), 'telar-svelte-'));
	for (const path of ['package.json', 'tsconfig.json', 'README.md', 'dist/tokens.css', 'styles/telar.css', 'components', 'dist/svelte']) {
		if (!existsSync(join(root, path))) continue;
		mkdirSync(dirname(join(copy, path)), { recursive: true });
		cpSync(join(root, path), join(copy, path), { recursive: true });
	}
	for (const [path, content] of Object.entries(extra)) {
		mkdirSync(dirname(join(copy, path)), { recursive: true });
		writeFileSync(join(copy, path), content);
	}
	symlinkSync(join(here, 'node_modules'), join(copy, 'node_modules'));
	return copy;
}

/** What `svelte-package` makes of `components/` in `dir`, into `dist/svelte`, without the tests that live beside the components. */
export function buildSvelte(dir: string, outDir = 'dist/svelte'): void {
	mkdirSync(join(dir, 'components'), { recursive: true });
	execFileSync(join(here, 'node_modules/.bin/svelte-package'), ['-i', 'components', '-o', outDir], { cwd: dir, stdio: 'pipe' });
	for (const entry of readdirSync(join(dir, outDir), { recursive: true, withFileTypes: true })) {
		if (entry.isFile() && entry.name.includes('.test.')) rmSync(join(entry.parentPath, entry.name));
	}
}

/** Differences between the `dist/svelte` of `root` and what `svelte-package` generates now from its `components/`; none when they match. */
export function svelteBuildDifferences(root: string): string[] {
	const copy = scratchCopy(root);
	try {
		const committed = filesOf(join(copy, 'dist/svelte'));
		buildSvelte(copy, 'generated');
		const generated = filesOf(join(copy, 'generated'));
		const names = [...new Set([...Object.keys(committed), ...Object.keys(generated)])].sort();
		return names.flatMap((name) => {
			if (!(name in generated)) return [`extra: ${name}`];
			if (!(name in committed)) return [`missing: ${name}`];
			return committed[name] === generated[name] ? [] : [`changed: ${name}`];
		});
	} finally {
		// The copy weighs as much as components/ and dist/svelte together, and the temporary folder may live in memory
		rmSync(copy, { recursive: true, force: true });
	}
}
