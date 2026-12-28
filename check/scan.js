// What a product has to change for a version of Telar: its files are read line by line and nothing is written. It is plain
// JavaScript because it runs from `node_modules` of the product, where Node does not run TypeScript.
import { readdir, readFile, realpath, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { PACKAGE, groupedFields, messageValues, passedProps, readCode, readSvelte } from './props.js';

/**
 * A public name that is gone or is going: `t-x` a class, `--x` a token, `accent:x` and `pair:x` ids, `./x.js` a file of
 * the package, `Component` a component, `Component.prop` a prop, `Component.prop.value` one of the values of a prop and `helper` a
 * function of `@deducoder/telar/testing`.
 * @typedef {{ name: string, replacedBy?: string, removedIn: string, state: 'removed' | 'deprecated' }} Gone
 * A prop that stays and takes less: `only` these texts, or a number and no text with these types.
 * @typedef {{ name: string, since: string, only?: string[], number?: string[] }} Narrowed
 * @typedef {{ gone: Gone[], internal: string[], narrowed?: Narrowed[] }} Names
 * @typedef {{ file: string, line: number, name: string, reason: string }} Use
 * @typedef {{ file: string, why: string }} Unreadable
 */

const READ = /\.(svelte|html|css|scss|sass|less|pcss|postcss|styl|[cm]?[jt]sx?|vue|astro|svx|mdx)$/;
/** What a product installs or generates, which it does not write. */
const SKIPPED = new Set(['node_modules', '.svelte-kit', '.git']);
/** What a package builds, beside its `package.json`. Anywhere else the name is of its own code: a route `routes/build`. */
const BUILT = new Set(['dist', 'build']);

/**
 * The files of a folder, through its links too: code shared between packages is often linked in. Each folder is read once.
 * @returns {Promise<string[]>}
 */
async function filesOf(path, seen = new Set()) {
	if (!(await stat(path)).isDirectory()) return [path];
	const real = await realpath(path);
	if (seen.has(real)) return [];
	seen.add(real);
	const found = [];
	const entries = await readdir(path, { withFileTypes: true });
	const isPackage = entries.some((entry) => entry.name === 'package.json');
	// The folders of the tree before the links, so a file is named by its own place when it has one
	for (const entry of entries.sort((a, b) => Number(a.isSymbolicLink()) - Number(b.isSymbolicLink()))) {
		const at = join(path, entry.name);
		const target = entry.isSymbolicLink() ? await stat(at).catch(() => undefined) : entry;
		if (!target) continue;
		if (!target.isDirectory()) {
			if (READ.test(entry.name)) found.push(at);
		} else if (!SKIPPED.has(entry.name) && !(BUILT.has(entry.name) && isPackage)) found.push(...(await filesOf(at, seen)));
	}
	return found;
}

/** A whole component, which has the name of its file. */
const COMPONENT = /^[A-Z]\w*$/;

const literal = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** How a product writes a name: whole, so a class of its own that only contains it does not count. */
function written(name) {
	const [kind, id] = name.split(':');
	// An id is the value of its attribute: in markup, in `setAttribute` and as a property of an object
	if (id !== undefined) {
		const key = kind === 'accent' ? '(?:data-accent|(?<![\\w-])accent)' : '(?:data-type|dataset\\.type)';
		const value = `${literal(id)}(?![\\w-])`;
		// Given or compared, or one of the two of a condition
		const given = `\\s*(?:[=!]==?|[=:,])\\s*[{\\s]*["'\`]?${value}`;
		const chosen = `\\s*[=:,]\\s*\\{?[^;,{}\\n]*\\?[^;,}\\n]*["'\`]${value}`;
		return new RegExp(`${key}["'\\]]*(?:${given}|${chosen})`);
	}
	// A component of Telar is used where it is imported; another one with its name is of the product
	if (COMPONENT.test(name)) return new RegExp(`(?<![\\w-])${PACKAGE}/components/${name}\\.svelte(?![\\w-])`);
	if (name.startsWith('./')) return new RegExp(`(?<![\\w-])${PACKAGE}/${literal(name.slice(2))}(?![\\w-])`);
	return new RegExp(`(?<![\\w-])${literal(name)}(?![\\w-])`);
}

const PROP = /^[A-Z]\w*\.\w+$/;

/** One of the values of a prop: `Notice.tone.ok` is `tone="ok"` of a Notice. */
const VALUE = /^([A-Z]\w*)\.(\w+)\.(\w+)$/;

/** A helper of `@deducoder/telar/testing` and its method: `ToastHelper.action` is the `action()` of what `toast(page)` gives. */
const HELPER = /^([A-Z]\w*)Helper\.(\w+)$/;

/** A whole helper of `@deducoder/telar/testing`, as `menu`. No other name starts in lowercase and has neither a dot nor a hyphen. */
const WHOLE_HELPER = /^[a-z]\w*$/;

/** The lists of names an `import`, an `export` or an `await import()` takes from the helpers, and the name of the whole module. */
const TAKEN = [new RegExp(`(?:import|export)\\s*\\{([^}]*)\\}\\s*from\\s*['"]${PACKAGE}/testing['"]`, 'dg'), new RegExp(`\\{([^}]*)\\}\\s*=\\s*(?:await\\s+)?(?:import|require)\\(\\s*['"]${PACKAGE}/testing['"]`, 'dg')];
const WHOLE = new RegExp(`import\\s*\\*\\s*as\\s+([\\w$]+)\\s+from\\s*['"]${PACKAGE}/testing['"]`);

/** Where a source takes a helper from `@deducoder/telar/testing`: its place in each list of names, or after the name of the module. */
function helperUses(source, name) {
	const word = new RegExp(`(?<![\\w$])${name}(?![\\w$])`);
	const places = TAKEN.flatMap((list) => [...source.matchAll(list)]).flatMap((one) => {
		const at = one[1].search(word);
		return at < 0 ? [] : [one.indices[1][0] + at];
	});
	const whole = WHOLE.exec(source)?.[1];
	return whole ? [...places, ...[...source.matchAll(new RegExp(`(?<![\\w$.])${literal(whole)}\\.${name}(?![\\w$])`, 'g'))].map((one) => one.index)] : places;
}

/** The names one after the other: `a, b or c`. */
const either = (names) => names.join(', ').replace(/, ([^,]*)$/, ' or $1');

/** A component that takes its texts in one object, and the key that tells that object apart: a Toast gets `{ id, tone, text }`. */
const MESSAGE = { Toast: 'tone' };

/** The files of code that are read whole for the values of a message, and the ones of them that have types. */
const CODE = /\.[cm]?[jt]s$/;
const TYPED = /\.[cm]?ts$/;

/** The line of a place in a source. */
const lineAt = (source, index) => source.slice(0, index).split('\n').length;

/** The object literal around a place in a source, or nothing when the place is not inside braces. */
function around(source, index) {
	let start = index;
	for (let depth = 0; start-- > 0; ) {
		if (source[start] === '}') depth++;
		else if (source[start] === '{' && depth-- === 0) break;
	}
	if (start < 0) return undefined;
	let end = index;
	for (let depth = 0; end < source.length; end++) {
		if (source[end] === '{') depth++;
		else if (source[end] === '}' && depth-- === 0) break;
	}
	return source.slice(start, end + 1);
}

/** How a field of the message of a component is written: as a key of an object that has the key of that message. */
function fieldOf(component, field) {
	return { mark: new RegExp(`(?<![\\w$.])${MESSAGE[component]}\\s*:`), key: new RegExp(`(?<![\\w$.'"-])${literal(field)}\\s*:(?!:)`, 'g') };
}

/** How a method of a helper of `@deducoder/telar/testing` is called: the function that makes the helper, and the method. */
function callOf(helper, method) {
	return { factory: new RegExp(`(?<![\\w$.])${helper[0].toLowerCase() + helper.slice(1)}\\(`), call: new RegExp(`\\.${literal(method)}\\(`, 'g') };
}

const TESTING = new RegExp(`from\\s*['"]${PACKAGE}/testing['"]`);

const INTERNAL = 'is an internal piece of Telar: take it out of your markup, CSS and tests';

const GROUPED = 'is a field inside a group: put it loose or in a Card (t-card); a field inside a group is removed in v0.11.0';

const reasonOf = ({ state, removedIn, replacedBy }) => `${state === 'removed' ? 'is removed' : 'is deprecated and removed'} in v${removedIn}${replacedBy ? `: use ${replacedBy}` : ''}`;

const narrowedReason = ({ since, only, number }) => (only ? `takes only ${either(only)} since v${since}` : `is a number with type ${either(number)} since v${since}: write it between braces, without quotes`);

/** Whether a prop is given a text it no longer takes. A value with a name of its own among the ones that are gone is told by that name. */
const isRefused = ({ name, only, number }, { values = [], types = [] }, told) => (only ? values.some((value) => !only.includes(value) && !told.has(`${name}.${value}`)) : values.length > 0 && types.some((type) => number.includes(type)));

/**
 * The uses in `paths` (files or folders) of what Telar removes or deprecates and of its internal pieces, and the files that
 * could not be read.
 * @param {string[]} paths
 * @param {Names} names
 * @returns {Promise<{ uses: Use[], unreadable: Unreadable[] }>}
 */
export async function scan(paths, names) {
	const files = [...new Set((await Promise.all(paths.map((path) => filesOf(path)))).flat())].sort();
	// A class that is both internal and going is told once, as going: that one has a replacement
	const going = new Set(names.gone.map((one) => one.name));
	const wanted = [
		...names.gone.filter((one) => !PROP.test(one.name) && !VALUE.test(one.name) && !WHOLE_HELPER.test(one.name)).map((one) => ({ name: one.name, reason: reasonOf(one) })),
		...names.internal.filter((name) => !going.has(name)).map((name) => ({ name, reason: INTERNAL }))
	].map((one) => ({ ...one, pattern: written(one.name) }));
	// A field of the message of a component, and a method of a helper of the tests: written in code, not passed as a prop
	const fields = [];
	const helpers = [];
	const wholeHelpers = names.gone.filter((one) => WHOLE_HELPER.test(one.name)).map((one) => ({ name: one.name, reason: reasonOf(one) }));
	const narrowed = new Map((names.narrowed ?? []).map((one) => [one.name, one]));
	const props = new Map();
	for (const one of names.gone.filter((one) => PROP.test(one.name))) {
		const [component, part] = one.name.split('.');
		const helper = HELPER.exec(one.name);
		if (helper) helpers.push({ name: one.name, reason: reasonOf(one), ...callOf(helper[1], helper[2]) });
		else if (component in MESSAGE) fields.push({ name: one.name, reason: reasonOf(one), ...fieldOf(component, part) });
		else props.set(one.name, reasonOf(one));
	}
	// A value of a field of a message is what its object gives, which only its syntax tells: it is not looked for as text
	const values = [];
	for (const one of names.gone.filter((one) => VALUE.test(one.name))) {
		const [, component, field, value] = VALUE.exec(one.name);
		if (component in MESSAGE) values.push({ name: one.name, reason: reasonOf(one), field, value, key: new RegExp(`(?<![\\w$.-])(["']?)${literal(field)}\\1\\s*\\??\\s*:`), quoted: new RegExp(`(["'\`])${literal(value)}\\1`) });
		else props.set(one.name, reasonOf(one));
	}
	/** @type {Use[]} */
	const uses = [];
	/** @type {Unreadable[]} */
	const unreadable = [];
	for (const file of files) {
		const source = await readFile(file, 'utf8');
		/** @type {Use[]} */
		const here = [];
		source.split('\n').forEach((text, at) => {
			for (const { name, reason, pattern } of wanted) if (pattern.test(text)) here.push({ file, line: at + 1, name, reason });
		});
		for (const { name, reason, mark, key } of fields)
			for (const one of source.matchAll(key)) if (mark.test(around(source, one.index) ?? '')) here.push({ file, line: lineAt(source, one.index), name, reason });
		for (const { name, reason } of wholeHelpers) for (const index of helperUses(source, name)) here.push({ file, line: lineAt(source, index), name, reason });
		if (TESTING.test(source))
			for (const { name, reason, factory, call } of helpers)
				if (factory.test(source)) for (const one of source.matchAll(call)) here.push({ file, line: lineAt(source, one.index), name, reason });
		// Markup is read as Svelte once, for the props it passes and for the fields it puts inside a group. A file read for its
		// props that Svelte cannot read is unreadable; one read only for its groups (a template of another tool) is not checked
		// for fields, and what it is read for by line is checked all the same
		const passing = (props.size > 0 || narrowed.size > 0) && file.endsWith('.svelte');
		const grouping = /\.(svelte|html)$/.test(file) && /(?<![\w-])t-group(?![\w-])/.test(source);
		// Code is only read whole when it writes the field as a key and the value between quotes: code of a product that the
		// reader does not know has to stop the check only when it may give one of those values
		const giving = values.length > 0 && (file.endsWith('.svelte') || (CODE.test(file) && values.some(({ key, quoted }) => key.test(source) && quoted.test(source))));
		if (passing || grouping || giving) {
			const svelte = await (CODE.test(file) ? readCode(source, TYPED.test(file)) : readSvelte(source)).catch((error) => {
				if (passing || giving) unreadable.push({ file, why: error.message.split('\n')[0] });
			});
			if (svelte && passing)
				for (const passed of passedProps(svelte)) {
					const { name: prop, line, values: texts = [] } = passed;
					for (const name of [prop, ...texts.map((value) => `${prop}.${value}`)]) if (props.has(name)) here.push({ file, line, name, reason: props.get(name) });
					const less = narrowed.get(prop);
					if (less && isRefused(less, passed, props)) here.push({ file, line, name: prop, reason: narrowedReason(less) });
				}
			if (svelte && giving)
				for (const { name, reason, field, value } of values)
					for (const given of messageValues(svelte, field)) if (given.value === value) here.push({ file, line: given.line, name, reason });
			if (svelte && grouping) for (const { name, line } of groupedFields(svelte)) here.push({ file, line, name, reason: GROUPED });
		}
		uses.push(...here.sort((a, b) => a.line - b.line));
	}
	return { uses, unreadable };
}
