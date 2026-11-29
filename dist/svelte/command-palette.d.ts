/** What a command palette looks in: the title of an entry and its other names. `kind` is the group its results are read in. */
export interface Searchable {
    title: string;
    names?: string[];
    kind?: string;
}
/** The text as it is compared: no accents, no case, no spaces around or repeated. */
export declare const fold: (text: string) => string;
/**
 * The entries and actions with the text in one of their names: first the ones with a name that starts with it. Among equals, the
 * kinds go in the order the entries give them, the actions go last, and each keeps the order it was given in.
 */
export declare function find<T extends Searchable>(entries: T[], actions: T[], text: string): T[];
/** A title in three parts: what is before the text, the part that matches it, as the title writes it, and what is after. */
export declare function mark(title: string, text: string): [string, string, string];
