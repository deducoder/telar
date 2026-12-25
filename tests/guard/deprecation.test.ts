import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { lastTag, worktree, type Tree } from './api';
import { aliasProblems, deprecationItems, deprecationProblems, deprecatedNames } from './deprecation';

const root = fileURLToPath(new URL('../../', import.meta.url));
const tree = (files: Record<string, string>): Tree => ({ files: () => Object.keys(files), read: (path) => files[path] });

const changelog = (deprecated: string) => `# Changelog\n\n## Unreleased\n\n### Deprecated\n\n${deprecated}\n\n## v0.8.0\n\n### Deprecated\n\n- Nada.\n`;

describe('what Telar deprecates', () => {
	it('is the props its components deprecate, a whole component by its name, the classes and the tokens of the registries, each with its replacement and the version that removes it', () => {
		const found = deprecatedNames(
			tree({
				'components/Sheet/Sheet.svelte': "<script lang=\"ts\">\n\tdeprecated({ component: 'Sheet', name: 'action', replacement: 'headAction', removedIn: '0.10.0' });\n</script>",
				'components/Fab/Fab.svelte': "<script lang=\"ts\">\n\tdeprecated({ component: 'Fab', name: 'Fab', replacement: 'TabScreen', removedIn: '0.10.0' });\n</script>",
				'components/Sheet/tests/Example.svelte': "deprecated({ component: 'Fixture', name: 'x', replacement: 'y', removedIn: '9.0.0' })",
				'styles/deprecated.json': JSON.stringify({ 't-old': { replacedBy: 't-new', removedIn: '0.10.0' } }),
				'tokens/deprecated.json': JSON.stringify({ '--old': { replacedBy: '--new', removedIn: '0.10.0' } })
			})
		);
		expect(found).toEqual([
			{ name: 'Sheet.action', replacement: 'headAction', removedIn: '0.10.0' },
			{ name: 'Fab', replacement: 'TabScreen', removedIn: '0.10.0' },
			{ name: 't-old', replacement: 't-new', removedIn: '0.10.0' },
			{ name: '--old', replacement: '--new', removedIn: '0.10.0' }
		]);
	});
});

describe('what Telar deprecates without one replacement', () => {
	it('is read with two replacements, with none, and with the component a class leaves with', () => {
		const found = deprecatedNames(
			tree({
				'components/A/A.svelte': "deprecated({ component: 'A', name: 'A', replacement: ['One', 'Two'], removedIn: '0.10.0' });",
				'components/B/B.svelte': "deprecated({ component: 'B', name: 'B', removedIn: '0.10.0' });",
				'styles/deprecated.json': JSON.stringify({ 't-b': { removedIn: '0.10.0', with: 'B' } })
			})
		);
		expect(found).toEqual([
			{ name: 'A', replacement: ['One', 'Two'], removedIn: '0.10.0' },
			{ name: 'B', removedIn: '0.10.0' },
			{ name: 't-b', removedIn: '0.10.0', with: 'B' }
		]);
	});

	const problems = (entry: Parameters<typeof deprecationProblems>[0][number], text: string) => deprecationProblems([entry], deprecationItems(changelog(text)), '0.8.0');

	it('asks the changelog for every replacement, and for none when there is none', () => {
		const two = { name: 'A', replacement: ['One', 'Two'], removedIn: '0.10.0' };
		expect(problems(two, '- `A`: usa `One` y `Two`; se quita en v0.10.0.')).toEqual([]);
		expect(problems(two, '- `A`: usa `One`; se quita en v0.10.0.')).toEqual(['`A` is listed under Deprecated without its replacement `Two`']);
		expect(problems({ name: 'B', removedIn: '0.10.0' }, '- `B`: se quita en v0.10.0.')).toEqual([]);
	});

	it('takes a class that leaves with a component for told in the line of that component, which has to name it', () => {
		const part = { name: 't-b', removedIn: '0.10.0', with: 'B' };
		expect(problems(part, '- `B`: se quita en v0.10.0, con `t-b`.')).toEqual([]);
		expect(problems(part, '- `B`: se quita en v0.10.0, con `t-b--x`.')).toEqual(['`t-b` is deprecated and the changelog does not name it in the line of `B` under Deprecated']);
		expect(problems(part, '- Nada.')).toEqual(['`t-b` is deprecated and the changelog does not name it in the line of `B` under Deprecated']);
	});

	it('asks no shared selector of a class that no class replaces, only that it has a rule', () => {
		const entries = [{ name: 't-old', removedIn: '0.10.0' }, { name: 't-tile', replacement: 'QrCode', removedIn: '0.10.0' }];
		expect(aliasProblems(entries, '.t-old{color:red}\n.t-tile{color:blue}')).toEqual([]);
		expect(aliasProblems(entries, '.t-tile{color:blue}')).toEqual(['`t-old` is deprecated and telar.css has no rule for it']);
	});
});

describe('the changelog of a deprecated name', () => {
	const entry = { name: 't-old', replacement: 't-new', removedIn: '0.10.0' };
	const problems = (text: string) => deprecationProblems([entry], deprecationItems(text), '0.8.0');

	it('lists it under Deprecated with its replacement and the version that removes it', () => {
		expect(problems(changelog('- `t-old`: usa `t-new`; se quita en v0.10.0.'))).toEqual([]);
	});

	it('fails a name the changelog does not list, and names it', () => {
		expect(problems(changelog('- Nada.'))).toEqual(['`t-old` is deprecated and the changelog does not list it under Deprecated']);
	});

	it('fails an item that does not say what replaces it or when it is removed', () => {
		expect(problems(changelog('- `t-old`: se quita en v0.10.0.'))).toEqual(['`t-old` is listed under Deprecated without its replacement `t-new`']);
		expect(problems(changelog('- `t-old`: usa `t-new`.'))).toEqual(['`t-old` is listed under Deprecated without the version that removes it, v0.10.0']);
	});

	it('fails a name that is removed later than the next version, because a name is deprecated in one version and removed in the next', () => {
		expect(deprecationProblems([{ ...entry, removedIn: '0.11.0' }], deprecationItems(changelog('- `t-old`: usa `t-new`; se quita en v0.11.0.')), '0.8.0')).toEqual([
			'`t-old` is deprecated in v0.9.0 and must be removed in v0.10.0, not in v0.11.0'
		]);
	});

	it('counts the version of a section that is already published as the one that deprecates', () => {
		const published = '# Changelog\n\n## Unreleased\n\n### Deprecated\n\n- Nada.\n\n## v0.8.0\n\n### Deprecated\n\n- `t-old`: usa `t-new`; se quita en v0.9.0.\n';
		expect(deprecationProblems([{ ...entry, removedIn: '0.9.0' }], deprecationItems(published), '0.8.0')).toEqual([]);
	});
});

describe('a deprecated class in the CSS', () => {
	const entries = [{ name: 't-old', replacement: 't-new', removedIn: '0.10.0' }];

	it('shares every rule with its replacement, so it looks the same', () => {
		expect(aliasProblems(entries, '.t-new{color:red}\n.t-new:hover,.t-old:hover{color:blue}\n.t-old,.t-new{margin:0}\n@media (max-width:1023px){\n.t-new .t-x,.t-old .t-x{gap:4px}\n}')).toEqual([]);
	});

	it('names a class with a rule of its own, and one that has none', () => {
		expect(aliasProblems(entries, '.t-new{color:red}\n.t-old{color:blue}')).toEqual(['`.t-old` has no `.t-new` next to it']);
		expect(aliasProblems(entries, '.t-new{color:red}')).toEqual(['`t-old` is deprecated and telar.css has no rule for it']);
	});

	it('takes a class replaced by several for an alias of any of them, and leaves out a selector that only excludes it', () => {
		const solid = [{ name: 't-old', replacement: 't-new t-big', removedIn: '0.11.0' }];
		expect(aliasProblems(solid, '.t-new,.t-old{color:red}\n.t-big,.t-old{width:56px}\n.t-x:not(.t-new,.t-old){color:blue}')).toEqual([]);
		expect(aliasProblems(solid, '.t-new{color:red}\n.t-old{width:56px}')).toEqual(['`.t-old` has no `.t-new` next to it']);
		expect(aliasProblems(solid, '.t-new,.t-old{color:red}\n.t-x .t-y:not(.t-old){background:blue}')).toEqual(['`.t-x .t-y:not(.t-old)` excludes `t-old` and not `t-new`']);
	});

	it('checks nothing for a token: the tokens of tokens.css take the value of their replacement', () => {
		expect(aliasProblems([{ name: '--old', replacement: '--new', removedIn: '0.10.0' }], '.t-new{color:red}')).toEqual([]);
	});
});

describe('Telar today', () => {
	it('keeps every name it deprecates in the changelog and in the CSS', () => {
		const entries = deprecatedNames(worktree(root));
		const log = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');
		const css = readFileSync(join(root, 'styles', 'telar.css'), 'utf8');
		expect(deprecationProblems(entries, deprecationItems(log), lastTag(root).slice(1))).toEqual([]);
		expect(aliasProblems(entries, css)).toEqual([]);
	}, 60000);
});

/** What leaves in v0.16.0 for good, class by class: the renames are not here. Taking one from the registry and from the changelog at once would pass every other check. */
const SELLING = ['t-row--sell', 't-row-b', 't-row-n', 't-row-tags', 't-row-price', 't-thumb-empty', 't-card--sell', 't-card-ph', 't-card-tag', 't-card-foot-sell', 't-card-desc', 't-card-price', 't-card--wide', 't-card-plate', 't-card--side', 't-card--side-sm', 't-card-b', 't-cardgrid', 't-detail-price', 't-qrgrid'];
const WITH_A_PIECE: Record<string, string[]> = {
	CodeDisplay: ['t-code', 't-code--compact', 't-code-t', 't-code-v', 't-code-l'],
	Tracker: ['t-tracker', 't-tracker-t', 't-tracker-r'],
	OverviewCard: ['t-card--overview'],
	Scanner: ['t-scanner', 't-scanner-top', 't-scanner-mid', 't-scanner-vf', 't-scanner-hint', 't-scanner-bot'],
	StampCard: ['t-code--card', 't-code-head', 't-code-logo', 't-stamps', 't-stamp', 't-stamp--gift'],
	WalletButton: ['t-wallet'],
	PubHead: ['t-pubhead'],
	SheetDelete: ['t-sheet-delete'],
	CardRow: ['t-cardrow', 't-cardrow--full', 't-cardrow--small', 't-card--feature'],
	ActionSheet: ['t-actsheet']
};

/** The classes of the cards that leave, each alone: the tints, the compact card, the fixed one and where Deshacer goes over a removed card. */
const CARDS = ['t-card--anil', 't-card--teja', 't-card--encino', 't-card--fixed', 't-card-clip', 't-removed-over'];

describe('the classes that leave in v0.16.0', () => {
	it('are all registered, each selling one alone, t-qrtile for QrCode and each one of a piece with it, and no other', () => {
		const registry = JSON.parse(readFileSync(join(root, 'styles', 'deprecated.json'), 'utf8')) as Record<string, { replacedBy?: string; removedIn: string; with?: string }>;
		const told = (name: string, replacedBy?: string, component?: string) => `${name}${replacedBy ? ` -> ${replacedBy}` : ''}${component ? ` with ${component}` : ''}`;
		const registered = Object.entries(registry)
			.filter(([, { removedIn, replacedBy }]) => removedIn === '0.16.0' && !replacedBy?.startsWith('t-'))
			.map(([name, entry]) => told(name, entry.replacedBy, entry.with));
		const leaving = [...SELLING.map((name) => told(name)), told('t-qrtile', 'QrCode'), ...CARDS.map((name) => told(name)), told('t-card--compact', 'Card'), ...Object.entries(WITH_A_PIECE).flatMap(([component, names]) => names.map((name) => told(name, undefined, component)))];
		expect({ missing: leaving.filter((one) => !registered.includes(one)), extra: registered.filter((one) => !leaving.includes(one)) }).toEqual({ missing: [], extra: [] });
	});
});
