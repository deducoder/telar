import { CALL, publicName, replacementsOf } from '../../check/names.js';
import type { Tree } from './api';

/** A public name that is deprecated: how the changelog names it, what replaces it and the version that removes it. */
export interface Deprecated {
	name: string;
	/** A name, several used together or nothing. */
	replacement?: string | string[];
	removedIn: string;
	/** For a class that leaves with a component: the changelog tells it in the line of that component. */
	with?: string;
}

/** The props that the components deprecate (`deprecated({ component, name, replacement, removedIn })`) the classes of `styles/deprecated.json` and the tokens of `tokens/deprecated.json`. */
export function deprecatedNames(tree: Tree): Deprecated[] {
	const props = tree
		.files()
		.filter((path) => path.startsWith('components/') && /\.(svelte|ts)$/.test(path) && !path.split('/').includes('tests') && !path.endsWith('.d.ts') && !path.endsWith('/deprecated.ts'))
		.flatMap((path) => [...(tree.read(path) ?? '').matchAll(CALL)])
		.map(([, component, name, written, removedIn]) => {
			const names = replacementsOf(written);
			return { name: publicName(component, name), ...(names.length && { replacement: names.length > 1 ? names : names[0] }), removedIn };
		});
	const listed = (path: string) =>
		Object.entries(JSON.parse(tree.read(path) ?? '{}') as Record<string, { replacedBy?: string; removedIn: string; with?: string }>).map(([name, { replacedBy, removedIn, with: component }]) => ({
			name,
			...(replacedBy && { replacement: replacedBy }),
			removedIn,
			...(component && { with: component })
		}));
	return [...props, ...listed('styles/deprecated.json'), ...listed('tokens/deprecated.json')];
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
 * A class that leaves with a component is told in the line of that component, which names it.
 */
export function deprecationProblems(entries: Deprecated[], items: Item[], released: string): string[] {
	return entries.flatMap(({ name, replacement, removedIn, with: component }) => {
		const item = items.find((one) => one.name === (component ?? name) && (!component || one.text.includes(`\`${name}\``)));
		if (!item)
			return [component ? `\`${name}\` is deprecated and the changelog does not name it in the line of \`${component}\` under Deprecated` : `\`${name}\` is deprecated and the changelog does not list it under Deprecated`];
		const problems: string[] = [];
		for (const one of [replacement ?? []].flat()) if (!item.text.includes(`\`${one}\``)) problems.push(`\`${name}\` is listed under Deprecated without its replacement \`${one}\``);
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

/** Whether a text names a class, and not one that only starts with it. */
const names = (text: string, name: string) => new RegExp(`\\.${name}(?![\\w-])`).test(text);

/** Where a deprecated class does not look like its replacement: it has no rule at all, or has a selector that its replacement does not share. Only a replacement that is a class (`t-…`) shares rules: a class that a component or nothing replaces only has to keep a rule of its own. A class replaced by several (`t-a t-b`) may share each rule with any of them; a selector that only excludes it (`:not(.t-old)`) is not a rule for it, but has to exclude a replacement with it. */
export function aliasProblems(entries: Deprecated[], css: string): string[] {
	const lists = selectorLists(css);
	return entries
		.filter(({ name }) => name.startsWith('t-'))
		.flatMap(({ name, replacement }) => {
			const old = new RegExp(`\\.${name}(?![\\w-])`, 'g');
			const replacements = [replacement ?? []].flat().join(' ').split(/\s+/);
			const alias = replacements.every((one) => one.startsWith('t-'));
			const styles = (selector: string) => names(selector.replace(/:not\([^()]*\)/g, ''), name);
			const using = lists.filter((list) => list.some(styles));
			if (!using.length) return [`\`${name}\` is deprecated and telar.css has no rule for it`];
			if (!alias) return [];
			// What leaves the old class out has to leave its replacement out too, or the two look different there
			const excluded = lists
				.flat()
				.filter((selector) => [...selector.matchAll(/:not\(([^()]*)\)/g)].some(([, inside]) => names(inside, name) && !replacements.some((one) => names(inside, one))))
				.map((selector) => `\`${selector}\` excludes \`${name}\` and not \`${replacements[0]}\``);
			return [...excluded, ...using.flatMap((list) =>
				list
					.filter(styles)
					.filter((selector) => !replacements.some((one) => list.includes(selector.replace(old, `.${one}`))))
					.map((selector) => `\`${selector}\` has no \`${selector.replace(old, `.${replacements[0]}`)}\` next to it`)
			)];
		});
}
