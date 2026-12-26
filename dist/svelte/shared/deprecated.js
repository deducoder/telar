const told = new Set();
/** Whether the product runs in development, the only place where a deprecated prop warns. The tests of production turn it off. */
export const mode = { development: Boolean(import.meta.env?.DEV) };
/** The names one after the other: `A`, `A and B`, `A, B and C`. */
const listed = (names) => names.join(', ').replace(/, ([^,]*)$/, ' and $1');
/** Warns, once and only in development, that a prop is deprecated. The component keeps working with the old name. */
export function deprecated({ component, name, replacement, note, removedIn }) {
    if (!mode.development)
        return;
    const key = `${component}.${name}`;
    if (told.has(key))
        return;
    told.add(key);
    const use = listed([replacement ?? []].flat().map((one) => `\`${one}\``));
    console.warn(`${component}: \`${name}\` is deprecated${use ? `, use ${use}` : ''}${note ? `: ${note}` : ''}; it is removed in v${removedIn}.`);
}
/** Warns, once and only in development, that a component was given something it cannot use: `Card: …`. */
export function warnOnce(component, what) {
    const text = `${component}: ${what}`;
    if (!mode.development || told.has(text))
        return;
    told.add(text);
    console.warn(text);
}
/** Lets everything warn again: for the tests, which share one page. */
export const forgetDeprecations = () => told.clear();
