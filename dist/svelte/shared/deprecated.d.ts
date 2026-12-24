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
/** Whether the product runs in development, the only place where a deprecated prop warns. The tests of production turn it off. */
export declare const mode: {
    development: boolean;
};
/** Warns, once and only in development, that a prop is deprecated. The component keeps working with the old name. */
export declare function deprecated({ component, name, replacement, note, removedIn }: Deprecation): void;
/** Warns, once and only in development, that a component was given something it cannot use: `Card: …`. */
export declare function warnOnce(component: string, what: string): void;
/** Lets everything warn again: for the tests, which share one page. */
export declare const forgetDeprecations: () => void;
