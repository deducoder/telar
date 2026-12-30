import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { breaks, classesLeaving, lastTag, publicApi, readChangelog, tagged, unannounced, worktree, type Tree } from './api';
import { scratchDir } from './scratch';

const root = fileURLToPath(new URL('../../', import.meta.url));

/** A tree made of the files it is given, so each case writes only the part of the package it is about. */
const tree = (files: Record<string, string>): Tree => ({ files: () => Object.keys(files), read: (path) => files[path] });

const tokens = (accents: string[], pairs: string[]) =>
	JSON.stringify({
		...(JSON.parse(readFileSync(join(root, 'tokens', 'tokens.json'), 'utf8')) as object),
		color: { ...(JSON.parse(readFileSync(join(root, 'tokens', 'tokens.json'), 'utf8')) as { color: object }).color, accents: accents.map((name) => ({ ...(JSON.parse(readFileSync(join(root, 'tokens', 'tokens.json'), 'utf8')) as { color: { accents: object[] } }).color.accents[0], name })) },
		type: { ...(JSON.parse(readFileSync(join(root, 'tokens', 'tokens.json'), 'utf8')) as { type: object }).type, pairs: pairs.map((name) => ({ ...(JSON.parse(readFileSync(join(root, 'tokens', 'tokens.json'), 'utf8')) as { type: { pairs: object[] } }).type.pairs[0], name })) }
	});
const component = (props: string) => `<script lang="ts">\n\tinterface Props {\n${props}\n\t}\n\tlet {}: Props = $props();\n</script>\n`;

const before = publicApi(
	tree({
		'styles/pieces.json': JSON.stringify({ 't-old': 'public', 't-kept': 'public', 't-hidden': 'internal' }),
		'tokens/tokens.json': readFileSync(join(root, 'tokens', 'tokens.json'), 'utf8'),
		'package.json': JSON.stringify({ exports: { './telar.css': 'x', './hold.js': 'y' } }),
		'components/Sheet.svelte': component('\t\taction?: string;\n\t\tsize: "medium" | "full";')
	})
);

describe('what a product can rely on', () => {
	it('is the public classes, the tokens, the props, the exports of the package and the ids of the accents and the type pairs', () => {
		expect([...before.keys()]).toEqual(expect.arrayContaining(['t-old', 't-kept', '--surface', 'accent:anil', 'pair:sobria', './hold.js', 'Sheet.action', 'Sheet.size']));
		expect(before.get('t-hidden')).toBe('class:internal');
		expect(before.get('Sheet.size')).toBe('prop:"medium" | "full"');
		expect(before.get('Sheet.action')).toBe('prop:?string');
	});

	it('counts every class of a list, which says nothing of the scope, and only the public ones of a map', () => {
		const list = publicApi(tree({ 'styles/pieces.json': JSON.stringify(['t-a', 't-b']) }));
		expect([...list]).toEqual([['t-a', 'class:unscoped'], ['t-b', 'class:unscoped']]);
		const map = publicApi(tree({ 'styles/pieces.json': JSON.stringify({ 't-a': 'public', 't-b': 'internal' }) }));
		expect([...map]).toEqual([['t-a', 'class:public'], ['t-b', 'class:internal']]);
	});

	it('does not take a class that turns internal for a class that is gone, nor a class that was internal for something to keep', () => {
		const scoped = (scopes: object) => publicApi(tree({ 'styles/pieces.json': JSON.stringify(scopes) }));
		expect(breaks(scoped(['t-a']), scoped({ 't-a': 'internal' }))).toEqual([]);
		expect(breaks(scoped(['t-a']), scoped({}))).toEqual([{ name: 't-a', kind: 'removed' }]);
		expect(breaks(scoped({ 't-a': 'public', 't-b': 'internal' }), scoped({ 't-a': 'internal' }))).toEqual([{ name: 't-a', kind: 'removed' }]);
	});
});

describe('a change that breaks a product', () => {
	const after = (override: Record<string, string>) =>
		publicApi(
			tree({
				'styles/pieces.json': JSON.stringify({ 't-old': 'public', 't-kept': 'public', 't-hidden': 'internal' }),
				'tokens/tokens.json': readFileSync(join(root, 'tokens', 'tokens.json'), 'utf8'),
				'package.json': JSON.stringify({ exports: { './telar.css': 'x', './hold.js': 'y' } }),
				'components/Sheet.svelte': component('\t\taction?: string;\n\t\tsize: "medium" | "full";'),
				...override
			})
		);

	it('keeps a deprecated token, which goes on working as the one that replaces it', () => {
		const files = { 'tokens/tokens.json': readFileSync(join(root, 'tokens', 'tokens.json'), 'utf8') };
		expect(publicApi(tree(files)).has('--size-old')).toBe(false);
		expect(publicApi(tree({ ...files, 'tokens/deprecated.json': JSON.stringify({ '--size-old': { replacedBy: '--size-touch-min', removedIn: '0.10.0' } }) })).get('--size-old')).toBe('token');
	});

	it('is a public class, a token, a prop, an export or an id that is gone', () => {
		const gone = after({
			'styles/pieces.json': JSON.stringify({ 't-kept': 'public' }),
			'package.json': JSON.stringify({ exports: { './telar.css': 'x' } }),
			'components/Sheet.svelte': component('\t\tsize: "medium" | "full";'),
			'tokens/tokens.json': tokens(['jade'], ['sobria'])
		});
		const names = breaks(before, gone).map((one) => one.name);
		expect(names).toEqual(expect.arrayContaining(['t-old', './hold.js', 'Sheet.action', 'accent:anil']));
		expect(names).not.toContain('t-kept');
	});

	it('is a prop that changes its type', () => {
		const retyped = after({ 'components/Sheet.svelte': component('\t\taction?: string;\n\t\tsize: number;') });
		expect(breaks(before, retyped)).toEqual([{ name: 'Sheet.size', kind: 'retyped' }]);
	});

	it('lets a prop take more than it took: another type beside its own, or an object with a new key that is optional', () => {
		const at = (type: string) => after({ 'components/Sheet.svelte': component(`\t\taction?: ${type};`) });
		for (const [was, is] of [
			['Snippet', '{ label: string; onclick?: () => void }[] | Snippet'],
			['{ href: string; label: string }', '{ href: string; label: string; name?: string }']
		]) expect(breaks(at(was), at(is)), is).toEqual([]);
		for (const [was, is] of [
			['Snippet | string', 'Snippet'],
			['{ href: string }', '{ href: string; label: string }'],
			['{ href: string; label?: string }', '{ href: string }'],
			['{ href: string }', '{ href: number }'],
			['string', 'string[]']
		]) expect(breaks(at(was), at(is)), is).toEqual([{ name: 'Sheet.action', kind: 'retyped' }]);
	});

	it('is not a prop whose type only gains an option, as a product that passes one it had still works', () => {
		const wider = after({ 'components/Sheet.svelte': component("\t\taction?: string;\n\t\tsize: 'medium' | 'large' | 'full';") });
		expect(breaks(before, wider)).toEqual([]);
		const narrower = after({ 'components/Sheet.svelte': component('\t\taction?: string;\n\t\tsize: "medium" | "large";') });
		expect(breaks(before, narrower)).toEqual([{ name: 'Sheet.size', kind: 'retyped' }]);
	});

	it('is not a callback that only gains a last argument, as a product that passes one without it still works', () => {
		const at = (action: string) => after({ 'components/Sheet.svelte': component(`\t\taction?: ${action};\n\t\tsize: "medium" | "full";`) });
		const was = at('() => boolean');
		expect(breaks(was, at("(by: 'veil' | 'escape') => boolean"))).toEqual([]);
		expect(breaks(at('(a: string) => void'), at('(a: string, b: number) => void'))).toEqual([]);
		expect(breaks(was, at('() => string'))).toEqual([{ name: 'Sheet.action', kind: 'retyped' }]);
		expect(breaks(at('(a: string) => void'), at('(a: number) => void'))).toEqual([{ name: 'Sheet.action', kind: 'retyped' }]);
		expect(breaks(at('(a: string, b: number) => void'), at('(a: string) => void'))).toEqual([{ name: 'Sheet.action', kind: 'retyped' }]);
	});

	it('is not a required prop that turns optional, as a product that passes it still works', () => {
		const at = (props: string) => after({ 'components/Sheet.svelte': component(props) });
		expect(breaks(before, at('\t\taction?: string;\n\t\tsize?: "medium" | "full";'))).toEqual([]);
		// Any type, not only one made of options: a number or one taken from another component
		expect(breaks(at('\t\tcount: number;\n\t\ttabs: Bar[\'tabs\'];'), at('\t\tcount?: number;\n\t\ttabs?: Bar[\'tabs\'];'))).toEqual([]);
		expect(breaks(at('\t\tcount: number;'), at('\t\tcount?: string;'))).toEqual([{ name: 'Sheet.count', kind: 'retyped' }]);
	});

	it('is an optional prop that turns required, as a product may not be passing it', () => {
		const required = after({ 'components/Sheet.svelte': component('\t\taction: string;\n\t\tsize: "medium" | "full";') });
		expect(breaks(before, required)).toEqual([{ name: 'Sheet.action', kind: 'retyped' }]);
	});

	it('is a prop that turns optional and takes less than before, or is gone', () => {
		const narrower = after({ 'components/Sheet.svelte': component('\t\taction?: string;\n\t\tsize?: "medium";') });
		expect(breaks(before, narrower)).toEqual([{ name: 'Sheet.size', kind: 'retyped' }]);
		const gone = after({ 'components/Sheet.svelte': component('\t\taction?: string;') });
		expect(breaks(before, gone)).toEqual([{ name: 'Sheet.size', kind: 'removed' }]);
	});

	it('is not an addition, nor a change to something internal', () => {
		const added = after({
			'styles/pieces.json': JSON.stringify({ 't-old': 'public', 't-kept': 'public', 't-new': 'public' }),
			'package.json': JSON.stringify({ exports: { './telar.css': 'x', './hold.js': 'y', './testing.js': 'z' } }),
			'components/Sheet.svelte': component('\t\taction?: string;\n\t\tsize: "medium" | "full";\n\t\theadAction?: string;')
		});
		expect(breaks(before, added)).toEqual([]);
	});
});

describe('the changelog of a version', () => {
	const text = [
		'# Changelog',
		'## Unreleased',
		'### Breaking',
		'- `t-old` se quita.',
		'### Deprecated',
		'- Nada.',
		'## v0.8.0',
		'### Deprecated',
		'- `t-old`: usa `t-new`.',
		'## v0.7.0',
		'### Breaking',
		'- `t-ancient` se quitó.'
	].join('\n');
	const log = readChangelog(text);

	it('names what each version lists under Breaking and under Deprecated', () => {
		expect(log).toEqual([
			{ version: 'unreleased', breaking: ['t-old'], deprecated: [] },
			{ version: '0.8.0', breaking: [], deprecated: ['t-old'] },
			{ version: '0.7.0', breaking: ['t-ancient'], deprecated: [] }
		]);
	});

	it('lets a removal pass when the next version lists it under Breaking and an earlier one under Deprecated', () => {
		expect(unannounced([{ name: 't-old', kind: 'removed' }], log, '0.8.0')).toEqual([]);
	});

	it('fails a removal the changelog does not list under Breaking, and names it', () => {
		expect(unannounced([{ name: 't-other', kind: 'removed' }, { name: 't-old', kind: 'removed' }], log, '0.8.0')).toEqual([
			'`t-other` is removed and the changelog does not list it under Breaking',
			'`t-other` is removed and no earlier version listed it under Deprecated'
		]);
	});

	it('does not take for announced a Breaking list of a version that is already released', () => {
		expect(unannounced([{ name: 't-ancient', kind: 'removed' }], log, '0.8.0')[0]).toContain('does not list it under Breaking');
	});

	it('fails a removal that no earlier version deprecated, even when Breaking lists it', () => {
		const same = readChangelog('## Unreleased\n### Breaking\n- `t-x`\n### Deprecated\n- `t-x`\n');
		expect(unannounced([{ name: 't-x', kind: 'removed' }], same, '0.8.0')).toEqual(['`t-x` is removed and no earlier version listed it under Deprecated']);
	});

	it('takes a component listed by its name for every one of its props, so removing it does not ask for each prop', () => {
		const removed = readChangelog('## Unreleased\n### Breaking\n- `Fab`\n## v0.8.0\n### Deprecated\n- `Fab`: usa crear en la cabecera\n');
		expect(unannounced([{ name: 'Fab.label', kind: 'removed' }, { name: 'Fab.href', kind: 'removed' }], removed, '0.8.0')).toEqual([]);
		expect(unannounced([{ name: 'Sheet.size', kind: 'removed' }], removed, '0.8.0')).toHaveLength(2);
	});

	const leaving = readChangelog(
		'## Unreleased\n### Breaking\n- `t-part`\n### Deprecated\n- `Late`\n## v0.8.0\n### Deprecated\n- `Fab`: usa crear en la cabecera\n- `t-old`: usa `t-new`\n'
	);
	// What `classesLeaving` hands over: the components this change removes, each with the classes only it named
	const left = new Map([['Fab', new Set(['t-part', 't-other'])]]);
	const gone = (removed: Record<string, { with?: string }>, classes = left) => unannounced([{ name: 't-part', kind: 'removed' }], leaving, '0.8.0', removed, classes);
	const never = ['`t-part` is removed and no earlier version listed it under Deprecated'];

	it('takes a class for announced when it leaves with a component an earlier version listed under Deprecated', () => {
		expect(gone({ 't-part': { with: 'Fab' } })).toEqual([]);
	});

	it('fails a class that leaves with no component, with one nobody deprecated or with one deprecated only now', () => {
		const all = new Map(['Fab', 'Sheet', 'Late'].map((name) => [name, new Set(['t-part'])]));
		expect(gone({})).toEqual(never);
		expect(gone({ 't-part': {} })).toEqual(never);
		expect(gone({ 't-part': { with: 'Sheet' } }, all)).toEqual(never);
		expect(gone({ 't-part': { with: 'Late' } }, all)).toEqual(never);
		// A deprecated class announces only itself: what it goes with is a component
		expect(gone({ 't-part': { with: 't-old' } })).toEqual(never);
	});

	it('fails a class that goes with a component this change does not remove, deprecated long ago as it may be', () => {
		expect(gone({ 't-part': { with: 'Fab' } }, new Map())).toEqual(never);
	});

	it('fails a class that goes with a component that never had it for its own', () => {
		expect(gone({ 't-part': { with: 'Fab' } }, new Map([['Fab', new Set(['t-other'])]]))).toEqual(never);
	});

	it('lets only a class go with a component: a token or a prop was to be deprecated by its name', () => {
		const names = ['--part', 'Sheet.size'];
		const removed = Object.fromEntries(names.map((name) => [name, { with: 'Fab' }]));
		const log = readChangelog('## Unreleased\n### Breaking\n- `--part`\n- `Sheet.size`\n## v0.8.0\n### Deprecated\n- `Fab`: usa otra cosa\n');
		expect(unannounced(names.map((name) => ({ name, kind: 'removed' as const })), log, '0.8.0', removed, new Map([['Fab', new Set(names)]]))).toEqual(
			names.map((name) => `\`${name}\` is removed and no earlier version listed it under Deprecated`)
		);
	});

	it('still asks a class that leaves with a component for its own Breaking item', () => {
		expect(unannounced([{ name: 't-other', kind: 'removed' }], leaving, '0.8.0', { 't-other': { with: 'Fab' } }, left)).toEqual([
			'`t-other` is removed and the changelog does not list it under Breaking'
		]);
	});

	it('takes for the classes of a component that goes the ones only it named, and none of a component that stays', () => {
		const sources = {
			'components/Fab/Fab.svelte': '<div class="t-fab-wrap" class:t-fab-wrap--tabs={tabs}><button class="t-btn t-fab">',
			'components/Fab/tests/Fab.svelte': '<i class="t-only-in-a-test">',
			'components/Menu/Menu.svelte': '<button class="t-btn t-menu">',
			'components/Menu/README.md': '`t-fab`'
		};
		const { 'components/Menu/Menu.svelte': menu, 'components/Menu/README.md': readme } = sources;
		expect(classesLeaving(tree(sources), tree({ 'components/Menu/Menu.svelte': menu, 'components/Menu/README.md': readme }))).toEqual(
			new Map([['Fab', new Set(['t-fab-wrap', 't-fab-wrap--tabs', 't-fab'])]])
		);
		expect(classesLeaving(tree(sources), tree(sources))).toEqual(new Map());
	});

	it('asks a changed type for Breaking only, because the name stays', () => {
		expect(unannounced([{ name: 'Sheet.size', kind: 'retyped' }], readChangelog('## Unreleased\n### Breaking\n- `Sheet.size`\n'), '0.8.0')).toEqual([]);
		expect(unannounced([{ name: 'Sheet.size', kind: 'retyped' }], log, '0.8.0')).toEqual(['`Sheet.size` is retyped and the changelog does not list it under Breaking']);
	});
});

describe('the files of the working tree', () => {
	it('are those of the repository, committed or not: none that Git ignores and none that is gone from the disk', () => {
		const dir = scratchDir('tree');
		const write = (path: string) => {
			mkdirSync(dirname(join(dir, path)), { recursive: true });
			writeFileSync(join(dir, path), path === '.gitignore' ? '.claude/worktrees/\n.svelte-kit/\n' : '');
		};
		try {
			execFileSync('git', ['init', '--quiet'], { cwd: dir });
			['.gitignore', 'components/Añil/Añil.svelte', 'components/Gone/Gone.svelte'].forEach(write);
			execFileSync('git', ['add', '.'], { cwd: dir });
			['components/New/New.svelte', '.claude/worktrees/other/components/Other/Other.svelte', '.svelte-kit/temporary.js'].forEach(write);
			rmSync(join(dir, 'components/Gone/Gone.svelte'));
			expect(worktree(dir).files().sort()).toEqual(['.gitignore', 'components/Añil/Añil.svelte', 'components/New/New.svelte']);
		} finally {
			rmSync(dir, { recursive: true, force: true });
		}
	});
});

describe('Telar since its last tag', () => {
	it('removes or changes nothing a product relies on that the changelog does not list under Breaking, and nothing it did not deprecate first', () => {
		const tag = lastTag(root);
		const changes = breaks(publicApi(tagged(root, tag)), publicApi(worktree(root)));
		const changelog = readChangelog(readFileSync(join(root, 'CHANGELOG.md'), 'utf8'));
		const removed = JSON.parse(readFileSync(join(root, 'check', 'removed.json'), 'utf8')) as Record<string, { with?: string }>;
		expect(unannounced(changes, changelog, tag.slice(1), removed, classesLeaving(tagged(root, tag), worktree(root)))).toEqual([]);
	}, 120000);
});
