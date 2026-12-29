import '../shared/hold.js';
declare function $$render<V extends number | string = number>(): {
    props: {
        /** What is chosen, over the bar. */
        label: string;
        /** The value chosen. Bindable. Without it, it starts at the least one. */
        value?: V;
        /** The least and the most it can be. */
        min?: number;
        max?: number;
        /** How far apart the values where it stops are. With `any` it stays where it is let go. */
        step?: number | "any";
        /** The values it goes through, as far from one another whatever they are, instead of `min`, `max` and `step`. One can have its name. */
        values?: (V | {
            value: V;
            label?: string;
        })[];
        /** How its value is written, as in `Field`. */
        type?: "number" | "money" | "percent";
        /** How many decimals it shows. An amount shows the ones of its currency. */
        decimals?: number;
        /** The currency of an amount, like `MXN`. */
        currency?: string;
        /** The words of a value that is not only a number, like «45 min»: they are seen and heard. */
        valueText?: (value: V) => string;
        help?: string;
        /** What is wrong, in the words of the product. It shows at once. */
        error?: string;
        /** It is seen but not moved. */
        disabled?: boolean;
        /** A person let it go in another value: the moment to save it. */
        onchange?: (value: V) => void;
    };
    exports: {};
    bindings: "value";
    slots: {};
    events: {};
};
declare class __sveltets_Render<V extends number | string = number> {
    props(): ReturnType<typeof $$render<V>>['props'];
    events(): ReturnType<typeof $$render<V>>['events'];
    slots(): ReturnType<typeof $$render<V>>['slots'];
    bindings(): "value";
    exports(): {};
}
interface $$IsomorphicComponent {
    new <V extends number | string = number>(options: import('svelte').ComponentConstructorOptions<ReturnType<__sveltets_Render<V>['props']>>): import('svelte').SvelteComponent<ReturnType<__sveltets_Render<V>['props']>, ReturnType<__sveltets_Render<V>['events']>, ReturnType<__sveltets_Render<V>['slots']>> & {
        $$bindings?: ReturnType<__sveltets_Render<V>['bindings']>;
    } & ReturnType<__sveltets_Render<V>['exports']>;
    <V extends number | string = number>(internal: unknown, props: ReturnType<__sveltets_Render<V>['props']> & {}): ReturnType<__sveltets_Render<V>['exports']>;
    z_$$bindings?: ReturnType<__sveltets_Render<any>['bindings']>;
}
declare const Slider: $$IsomorphicComponent;
type Slider<V extends number | string = number> = InstanceType<typeof Slider<V>>;
export default Slider;
