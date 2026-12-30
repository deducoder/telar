import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { buildTokensCss } from '../../tokens/css';
import { declaredProps } from './components-readme';

/** Where the files of the package are read from: the working tree or a tag. */
export interface Tree {
	files(): string[];
	read(path: string): string | undefined;
}

/** The files of the repository as they are on disk, committed or not. Git says which: reading the folders would also read what it ignores. */
export const worktree = (root: string): Tree => ({
	files: () =>
		execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 })
			.split('\0')
			.filter((path) => path && !path.startsWith('dist/') && lstatSync(join(root, path), { throwIfNoEntry: false })?.isFile()),
	read: (path) => (existsSync(join(root, path)) ? readFileSync(join(root, path), 'utf8') : undefined)
});

export const tagged = (root: string, tag: string): Tree => ({
	files: () => execFileSync('git', ['ls-tree', '-r', '--name-only', tag], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean),
	read: (path) => {
		try {
			return execFileSync('git', ['show', `${tag}:${path}`], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] });
		} catch {
			return undefined;
		}
	}
});

/** The highest `vX.Y.Z` tag of the repository: what the next version is compared with. */
export function lastTag(root: string): string {
	const tags = execFileSync('git', ['tag', '--list', 'v*'], { cwd: root, encoding: 'utf8' }).split('\n').filter((one) => /^v\d+\.\d+\.\d+$/.test(one));
	if (!tags.length) throw new Error('The repository has no version tag to compare the public API with: fetch the tags (`git fetch --tags`)');
	return tags.sort((a, b) => { const [x, y] = [a, b].map((one) => one.slice(1).split('.').map(Number)); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; }).at(-1)!;
}

const isComponent = (path: string) => path.startsWith('components/') && path.endsWith('.svelte') && !path.split('/').includes('tests');

/**
 * The components `before` has and `after` does not, each with the classes of Telar only it named: the ones in its source and in the source
 * of no component that stays.
 */
export function classesLeaving(before: Tree, after: Tree): Map<string, Set<string>> {
	const stay = new Set(after.files().filter(isComponent));
	const classes = (path: string) => (before.read(path) ?? '').match(/(?<![\w-])t-[a-z0-9_-]*[a-z0-9](?![\w-])/g) ?? [];
	const components = before.files().filter(isComponent);
	const kept = new Set(components.filter((path) => stay.has(path)).flatMap(classes));
	return new Map(components.filter((path) => !stay.has(path)).map((path) => [basename(path, '.svelte'), new Set(classes(path).filter((name) => !kept.has(name)))]));
}

/**
 * What a product can rely on, one line per name (the internal classes too, as such, so that a class that turns internal is told apart from one that is gone): the name is how a changelog says it, and the value is what a change of type shows in.
 * `t-btn` is a class, `--surface` a token, `Sheet.onsubmit` a prop of a component, `./hold.js` an export of the package and
 * `accent:jade` and `pair:sobria` the ids of an accent and of a type pair.
 */
export function publicApi(tree: Tree): Map<string, string> {
	const api = new Map<string, string>();
	const pieces = tree.read('styles/pieces.json');
	if (pieces) {
		const scopes = JSON.parse(pieces) as string[] | Record<string, 'public' | 'internal'>;
		// A list says nothing of the scope: its classes only have to stay. A map says which ones a product can rely on and which are internal
		for (const name of Array.isArray(scopes) ? scopes : Object.keys(scopes)) api.set(name, Array.isArray(scopes) ? 'class:unscoped' : `class:${scopes[name]}`);
	}
	const tokens = tree.read('tokens/tokens.json');
	if (tokens) {
		// A deprecated token still works, as the one that replaces it
		const deprecated = JSON.parse(tree.read('tokens/deprecated.json') ?? '{}') as Record<string, { replacedBy: string }>;
		const aliases = Object.fromEntries(Object.entries(deprecated).map(([old, { replacedBy }]) => [old, replacedBy]));
		for (const found of buildTokensCss(JSON.parse(tokens) as never, aliases).matchAll(/(--[a-z0-9-]+):/g)) api.set(found[1], 'token');
		const parsed = JSON.parse(tokens) as { color: { accents: { name: string }[] }; type: { pairs: { name: string }[] } };
		for (const accent of parsed.color.accents) api.set(`accent:${accent.name}`, 'accent');
		for (const pair of parsed.type.pairs) api.set(`pair:${pair.name}`, 'pair');
	}
	const pack = tree.read('package.json');
	if (pack) for (const name of Object.keys((JSON.parse(pack) as { exports?: Record<string, unknown> }).exports ?? {})) api.set(name, 'export');
	for (const path of tree.files()) {
		if (!isComponent(path)) continue;
		const component = basename(path, '.svelte');
		for (const prop of declaredProps(tree.read(path) ?? '')) api.set(`${component}.${prop.name}`, `prop:${prop.optional ? '?' : ''}${prop.type}`);
	}
	return api;
}

export interface Change {
	name: string;
	kind: 'removed' | 'retyped';
}

/** The options of a type made only of literals (`'a' | "b"`), with their quotes made the same; none when it has anything else. */
function options(type: string): Set<string> | undefined {
	const parts = type.split('|').map((part) => part.trim().replace(/^"(.*)"$/, "'$1'"));
	return parts.every((part) => /^'[^']*'$/.test(part)) ? new Set(parts) : undefined;
}

/** The arguments and the result of a callback type (`(a: string) => void`); none when it is not one. */
function callback(type: string): { args: string[]; returns: string } | undefined {
	const found = /^\((.*)\)\s*=>\s*(.+)$/s.exec(type.trim());
	if (!found) return undefined;
	const args: string[] = [];
	let depth = 0;
	let part = '';
	for (const char of found[1]) {
		if ('([{<'.includes(char)) depth++;
		if (')]}>'.includes(char)) depth--;
		if (char === ',' && depth === 0) {
			args.push(part.trim());
			part = '';
		} else part += char;
	}
	if (part.trim()) args.push(part.trim());
	return { args, returns: found[2].trim() };
}

/** A type cut by a mark that is out of every bracket: the options of a union (`|`), or the keys of an object (`;`). */
function cut(type: string, mark: string): string[] {
	const parts = [''];
	let depth = 0;
	for (const [at, char] of [...type].entries()) {
		if ('([{<'.includes(char)) depth++;
		if (')]}'.includes(char) || (char === '>' && type[at - 1] !== '=')) depth--;
		if (char === mark && depth === 0) parts.push('');
		else parts[parts.length - 1] += char;
	}
	return parts.map((part) => part.trim()).filter(Boolean);
}

/** The keys of an object type (`{ a: string; b?: number }`), each one with its type; none when it is not one. */
function keys(type: string): string[] | undefined {
	return /^\{.*\}$/s.test(type) && cut(type, '|').length === 1 ? cut(type.slice(1, -1), ';') : undefined;
}

/** What took the first type takes the second: it has each option it had, and an object that is one of them only gained optional keys. */
function widens(was: string, is: string): boolean {
	const now = cut(is, '|');
	return cut(was, '|').every((option) => {
		if (now.includes(option)) return true;
		const had = keys(option);
		return !!had && now.some((one) => {
			const has = keys(one);
			return !!has && had.every((key) => has.includes(key)) && has.every((key) => had.includes(key) || /^\w+\?:/.test(key));
		});
	});
}

/** A prop is still what it was when it does not turn required, only takes more than it took and keeps every option it had, or, a callback, its result and its arguments
 * with only new ones after them: a product that passed one, or left it out, still can. */
function keeps(before: string, after: string | undefined): boolean {
	if (after === undefined || before === after) return before === after;
	const optional = (kind: string) => kind.startsWith('prop:?');
	const type = (kind: string) => kind.replace(/^prop:\??/, '');
	if (optional(before) && !optional(after)) return false;
	// The same type, and only optional now
	if (type(before) === type(after)) return true;
	const was = callback(type(before));
	const is = callback(type(after));
	if (was && is) return was.returns === is.returns && was.args.length <= is.args.length && was.args.every((arg, at) => arg === is.args[at]);
	if (!was && !is && widens(type(before), type(after))) return true;
	const had = options(type(before));
	const has = options(type(after));
	return !!had && !!has && [...had].every((option) => has.has(option));
}

/** What a product could have relied on and no longer can: a name that is gone, or a prop that is another type. */
export function breaks(before: Map<string, string>, after: Map<string, string>): Change[] {
	return [...before].flatMap(([name, kind]): Change[] => {
		if (kind === 'class:internal') return [];
		if (!after.has(name) || (kind === 'class:public' && after.get(name) !== 'class:public')) return [{ name, kind: 'removed' }];
		return kind.startsWith('prop:') && !keeps(kind, after.get(name)) ? [{ name, kind: 'retyped' }] : [];
	});
}

/** One version of the changelog: the name each item of its lists starts with, between backticks. */
export interface Entry {
	version: string | 'unreleased';
	breaking: string[];
	deprecated: string[];
}

/** The `## vX.Y.Z` (or `## Unreleased`) sections of a changelog, with the names of its `### Breaking` and `### Deprecated` lists. */
export function readChangelog(text: string): Entry[] {
	return text
		.split(/^## /m)
		.slice(1)
		.map((part): Entry => {
			const heading = part.slice(0, part.indexOf('\n')).trim();
			const names = (list: string) => {
				const body = part.split(/^### /m).find((one) => one.startsWith(`${list}\n`)) ?? '';
				return [...body.matchAll(/^[-*] `([^`]+)`/gm)].map((found) => found[1]);
			};
			return { version: /^unreleased$/i.test(heading) ? 'unreleased' : heading.replace(/^v/, '').split(/\s/)[0], breaking: names('Breaking'), deprecated: names('Deprecated') };
		});
}

/** What fails when the version of the package has no section in the changelog: a release that would not say what it changes. */
export const missingVersion = (changelog: string, version: string): string | undefined =>
	readChangelog(changelog).some((one) => one.version === version) ? undefined : `package.json is at v${version} and CHANGELOG.md has no \`## v${version}\` section`;

const newer = (a: string, b: string) => {
	const [x, y] = [a, b].map((one) => one.split('.').map(Number));
	return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};

/**
 * Where a release would break a product without saying so: what it removes or changes and the changelog of the version does not list under
 * Breaking, and what it removes and no earlier version listed under Deprecated. `released` is the version of the tag it is compared with:
 * the Breaking list that counts is the one of `unreleased` and of every version after it, and the Deprecated lists that count are the ones of
 * the versions up to it. A component listed by its name (`Fab`) stands for every one of its props (`Fab.label`). It stands for a class too,
 * as a class has nothing in its name that says whose it is, when all of this holds: `check/removed.json` says the class leaves `with` it
 * (`"t-fab": { "with": "Fab" }`), this same change removes the component, and the class was only its own (`leaving`, from `classesLeaving`).
 */
export function unannounced(changes: Change[], changelog: Entry[], released: string, removed: Record<string, { with?: string }> = {}, leaving: Map<string, Set<string>> = new Map()): string[] {
	const breaking = new Set(changelog.filter((one) => one.version === 'unreleased' || newer(one.version, released) > 0).flatMap((one) => one.breaking));
	const deprecated = new Set(changelog.filter((one) => one.version !== 'unreleased' && newer(one.version, released) <= 0).flatMap((one) => one.deprecated));
	const listed = (list: Set<string>, name: string) => list.has(name) || list.has(name.split('.')[0]);
	// Only a class goes with a component, and only a component that leaves now takes it: a name deprecated long ago announces no other
	const goesWith = (name: string) => {
		const component = removed[name]?.with ?? '';
		return name.startsWith('t-') && deprecated.has(component) && !!leaving.get(component)?.has(name);
	};
	return changes.flatMap(({ name, kind }) => [
		...(listed(breaking, name) ? [] : [`\`${name}\` is ${kind} and the changelog does not list it under Breaking`]),
		...(kind === 'removed' && !listed(deprecated, name) && !goesWith(name) ? [`\`${name}\` is removed and no earlier version listed it under Deprecated`] : [])
	]);
}
