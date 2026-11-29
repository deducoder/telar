import type { Tree } from './api';

/** A public name that is deprecated: how the changelog names it, what replaces it and the version that removes it. */
export interface Deprecated {
	name: string;
	replacement: string;
	removedIn: string;
}

/** The props that the components deprecate (`deprecated({ component, name, replacement, removedIn })`) and the classes and tokens of `styles/deprecated.json`. */
export function deprecatedNames(tree: Tree): Deprecated[] {
	const props = tree
		.files()
		.filter((path) => path.startsWith('components/') && /\.(svelte|ts)$/.test(path) && !path.split('/').includes('tests') && !path.endsWith('.d.ts') && !path.endsWith('/deprecated.ts'))
		.flatMap((path) => [...(tree.read(path) ?? '').matchAll(/deprecated\(\{\s*component: '([^']+)',\s*name: '([^']+)',\s*replacement: '([^']+)',\s*removedIn: '([^']+)'\s*\}\)/g)])
		.map(([, component, name, replacement, removedIn]) => ({ name: `${component}.${name}`, replacement, removedIn }));
	const registry = JSON.parse(tree.read('styles/deprecated.json') ?? '{"classes":{},"tokens":{}}') as Record<'classes' | 'tokens', Record<string, { replacedBy: string; removedIn: string }>>;
	const listed = (names: Record<string, { replacedBy: string; removedIn: string }>) => Object.entries(names).map(([name, { replacedBy, removedIn }]) => ({ name, replacement: replacedBy, removedIn }));
	return [...props, ...listed(registry.classes), ...listed(registry.tokens)];
}

export interface Item {
	/** The version of the section, or `unreleased`. */
	version: string;
	name: string;
	text: string;
}

/** The items of every `### Deprecated` list of a changelog, each with the name it starts with and its whole text. */
export function deprecationItems(text: string): Item[] {
	return text
		.split(/^## /m)
		.slice(1)
		.flatMap((part) => {
			const heading = part.slice(0, part.indexOf('\n')).trim();
			const body = part.split(/^### /m).find((one) => one.startsWith('Deprecated\n')) ?? '';
			const version = /^unreleased$/i.test(heading) ? 'unreleased' : heading.replace(/^v/, '').split(/\s/)[0];
			return [...body.matchAll(/^[-*] `([^`]+)`([^\n]*)/gm)].map((found) => ({ version, name: found[1], text: found[0] }));
		});
}

const nextMinor = (version: string) => {
	const [major, minor] = version.split('.').map(Number);
	return `${major}.${minor + 1}.0`;
};

/**
 * Where a deprecated name is not told as the changelog must tell it: listed under Deprecated, with what replaces it and the version that
 * removes it, which is the next one after the version that deprecates it. The section `unreleased` deprecates in the version after the last tag.
 */
export function deprecationProblems(entries: Deprecated[], items: Item[], released: string): string[] {
	return entries.flatMap(({ name, replacement, removedIn }) => {
		const item = items.find((one) => one.name === name);
		if (!item) return [`\`${name}\` is deprecated and the changelog does not list it under Deprecated`];
		const problems: string[] = [];
		if (!item.text.includes(`\`${replacement}\``)) problems.push(`\`${name}\` is listed under Deprecated without its replacement \`${replacement}\``);
		if (!item.text.includes(`v${removedIn}`)) problems.push(`\`${name}\` is listed under Deprecated without the version that removes it, v${removedIn}`);
		const deprecatedIn = item.version === 'unreleased' ? nextMinor(released) : item.version;
		if (removedIn !== nextMinor(deprecatedIn)) problems.push(`\`${name}\` is deprecated in v${deprecatedIn} and must be removed in v${nextMinor(deprecatedIn)}, not in v${removedIn}`);
		return problems;
	});
}

/** The selectors of every rule of a stylesheet, one list per rule. */
function selectorLists(css: string): string[][] {
	return [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{};]+)\{/g)]
		.map((found) => found[1].trim())
		.filter((list) => !list.startsWith('@'))
		.map((list) => {
			const selectors: string[] = [];
			let depth = 0;
			let current = '';
			for (const char of list) {
				if (char === '(' || char === '[') depth++;
				if (char === ')' || char === ']') depth--;
				if (char === ',' && depth === 0) {
					selectors.push(current.trim());
					current = '';
				} else current += char;
			}
			return [...selectors, current.trim()];
		});
}

/** Where a deprecated class does not look like its replacement: it has no rule at all, or has a selector that its replacement does not share. */
export function aliasProblems(entries: Deprecated[], css: string): string[] {
	const lists = selectorLists(css);
	return entries
		.filter(({ name }) => name.startsWith('t-'))
		.flatMap(({ name, replacement }) => {
			const old = new RegExp(`\\.${name}(?![\\w-])`, 'g');
			const using = lists.filter((list) => list.some((selector) => new RegExp(`\\.${name}(?![\\w-])`).test(selector)));
			if (!using.length) return [`\`${name}\` is deprecated and telar.css has no rule for it`];
			return using.flatMap((list) =>
				list
					.filter((selector) => new RegExp(`\\.${name}(?![\\w-])`).test(selector))
					.map((selector) => selector.replace(old, `.${replacement}`))
					.filter((twin) => !list.includes(twin))
					.map((twin) => `\`${list.find((selector) => selector.replace(old, `.${replacement}`) === twin)}\` has no \`${twin}\` next to it`)
			);
		});
}
