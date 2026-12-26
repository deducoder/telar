/** What a command palette looks in: the title of an entry and its other names. `kind` is the group its results are read in. */
export interface Searchable {
    title: string;
    names?: string[];
    kind?: string;
}
/**
 * The entries and actions with the text in one of their names: first the ones with a name that starts with it. Among equals, the
 * kinds go in the order the entries give them, the actions go last, and each keeps the order it was given in.
 */
export declare function find<T extends Searchable>(entries: T[], actions: T[], text: string): T[];
