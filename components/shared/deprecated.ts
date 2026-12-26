/** A public name that leaves and keeps working for one version: what the warning tells the product. */
export interface Deprecation {
	component: string;
	/** The prop that is deprecated. */
	name: string;
	/** What to use instead, one name or several used together. Without it, nothing replaces what leaves. */
	replacement?: string | string[];
	/** A word more than the name of the replacement, when the change needs it: `create lives in the header`. */
	note?: string;
	/** The version that removes it, `0.10.0`: the next one after the version that deprecates it. */
	removedIn: string;
}

const told = new Set<string>();

/** Whether the product runs in development, the only place where a deprecated prop warns. The tests of production turn it off. */
export const mode = { development: Boolean((import.meta as { env?: { DEV?: boolean } }).env?.DEV) };

/** The names one after the other: `A`, `A and B`, `A, B and C`. */
const listed = (names: string[]) => names.join(', ').replace(/, ([^,]*)$/, ' and $1');

/** Warns, once and only in development, that a prop is deprecated. The component keeps working with the old name. */
export function deprecated({ component, name, replacement, note, removedIn }: Deprecation): void {
	if (!mode.development) return;
	const key = `${component}.${name}`;
	if (told.has(key)) return;
	told.add(key);
	const use = listed([replacement ?? []].flat().map((one) => `\`${one}\``));
	console.warn(`${component}: \`${name}\` is deprecated${use ? `, use ${use}` : ''}${note ? `: ${note}` : ''}; it is removed in v${removedIn}.`);
}

/** Warns, once and only in development, that a component was given something it cannot use: `Card: …`. */
export function warnOnce(component: string, what: string): void {
	const text = `${component}: ${what}`;
	if (!mode.development || told.has(text)) return;
	told.add(text);
	console.warn(text);
}

/** Lets everything warn again: for the tests, which share one page. */
export const forgetDeprecations = (): void => told.clear();
