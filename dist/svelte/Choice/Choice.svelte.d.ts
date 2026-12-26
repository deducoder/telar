import { type Snippet } from 'svelte';
import '../shared/hold.js';
declare function $$render<M extends boolean = false>(): {
    props: {
        options: {
            value: string;
            label: string;
            /** A second line under the name: what the option does, or why it cannot be chosen. */
            detail?: string;
            disabled?: boolean;
            /** What else it asks for: they open under its row while it is chosen. With them the options always stay in sight. */
            fields?: Snippet;
        }[];
        /** Several can be chosen: each option takes a square in place of a circle, and the value is a list. */
        multiple?: M;
        /** The value chosen; `null` while nothing is. With `multiple`, the ones chosen, in the order of `options`. It can start as `undefined`. */
        value?: M extends true ? string[] : string | null;
        /** The name of the group, over it. */
        label: string;
        /** Only with `multiple`: the text of a first row that marks every option, like `Todos`. It is not an option: it is not sent. */
        all?: string;
        help?: string;
        /** What is wrong, in the words of the product. It shows after leaving the group or when its form is sent. */
        error?: string;
        /** The product sets it when the form is sent, so the error shows even if nobody touched the group. */
        submitted?: boolean;
        /** Sends what is chosen in a form, also without JavaScript. */
        name?: string;
        /** With more than six options, what their row says while nothing is chosen. */
        placeholder?: string;
        /** With more than six options and `multiple`, the first line of their row: the names of the ones chosen. */
        summary?: (chosen: {
            value: string;
            label: string;
            /** A second line under the name: what the option does, or why it cannot be chosen. */
            detail?: string;
            disabled?: boolean;
            /** What else it asks for: they open under its row while it is chosen. With them the options always stay in sight. */
            fields?: Snippet;
        }[]) => string;
        /** With more than six options and `multiple`, the second line of their row: how many are chosen. */
        count?: (chosen: number, total: number) => string;
        doneLabel?: string;
        closeLabel?: string;
        onchange?: (value: M extends true ? string[] : string) => void;
    };
    exports: {};
    bindings: "value";
    slots: {};
    events: {};
};
declare class __sveltets_Render<M extends boolean = false> {
    props(): ReturnType<typeof $$render<M>>['props'];
    events(): ReturnType<typeof $$render<M>>['events'];
    slots(): ReturnType<typeof $$render<M>>['slots'];
    bindings(): "value";
    exports(): {};
}
interface $$IsomorphicComponent {
    new <M extends boolean = false>(options: import('svelte').ComponentConstructorOptions<ReturnType<__sveltets_Render<M>['props']>>): import('svelte').SvelteComponent<ReturnType<__sveltets_Render<M>['props']>, ReturnType<__sveltets_Render<M>['events']>, ReturnType<__sveltets_Render<M>['slots']>> & {
        $$bindings?: ReturnType<__sveltets_Render<M>['bindings']>;
    } & ReturnType<__sveltets_Render<M>['exports']>;
    <M extends boolean = false>(internal: unknown, props: ReturnType<__sveltets_Render<M>['props']> & {}): ReturnType<__sveltets_Render<M>['exports']>;
    z_$$bindings?: ReturnType<__sveltets_Render<any>['bindings']>;
}
declare const Choice: $$IsomorphicComponent;
type Choice<M extends boolean = false> = InstanceType<typeof Choice<M>>;
export default Choice;
