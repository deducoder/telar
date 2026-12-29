import '../shared/hold.js';
declare function $$render<V extends number | string = number>(): {
    props: (Omit<{
        /** What is chosen, over the bar. With the value over the circle it is only heard. */
        label: string;
        /** The value chosen. Bindable. Without it, it starts at the least one. */
        value?: V;
        /** Two circles, for what is between a start and an end. */
        range?: boolean;
        /** The two ends of a range. Bindable. Without them, it is all of the bar. */
        start?: V;
        end?: V;
        /** The least distance between the two ends. With a list, in places of it. */
        minGap?: number;
        /** The name of each circle of a range, for a screen reader. */
        startLabel?: string;
        endLabel?: string;
        /** The word between the two values of a range. */
        separator?: string;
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
        /** A dot in each place where it stops or, with a list, only in those values. One can have a text under it. */
        marks?: boolean | (V | {
            value: V;
            label?: string;
        })[];
        /** Where the color comes from instead of the start, for more and less: the 0 of -50 to 50. Not in a range. */
        origin?: V;
        /** What each end of the bar means, under it. */
        startText?: string;
        endText?: string;
        /** How its value is written, as in `Field`. */
        type?: "number" | "money" | "percent";
        /** How many decimals it shows. An amount shows the ones of its currency. */
        decimals?: number;
        /** The currency of an amount, like `MXN`. */
        currency?: string;
        /** The words of a value that is not only a number, like «45 min»: they are seen and heard. */
        valueText?: (value: V) => string;
        /** Where its value is read, always: next to the name, or over the circle, where there is no name over the bar. */
        valuePlace?: "label" | "thumb";
        /** One button at each side, less and more, to go little by little. */
        buttons?: boolean;
        decreaseLabel?: string;
        increaseLabel?: string;
        /** A circle of 16 and a bar of 4, for a tight place. A finger still has 44. */
        size?: "small" | "default";
        help?: string;
        /** What is wrong, in the words of the product. It shows at once. */
        error?: string;
        /** The name its value is sent with in a form. In a range each end has its own. */
        name?: string;
        startName?: string;
        endName?: string;
        /** It is seen but not moved, and not sent. */
        disabled?: boolean;
        /** A person let it go in another value: the moment to save it. A range gives its start and its end. */
        onchange?: ((value: V) => void) | ((start: V, end: V) => void);
    }, "onchange" | ("start" | "end" | "range" | "minGap" | "startLabel" | "endLabel" | "separator" | "startName" | "endName")> & {
        start?: undefined;
        end?: undefined;
        range?: undefined;
        minGap?: undefined;
        startLabel?: undefined;
        endLabel?: undefined;
        separator?: undefined;
        startName?: undefined;
        endName?: undefined;
    } & {
        onchange?: (value: V) => void;
    }) | (Omit<{
        /** What is chosen, over the bar. With the value over the circle it is only heard. */
        label: string;
        /** The value chosen. Bindable. Without it, it starts at the least one. */
        value?: V;
        /** Two circles, for what is between a start and an end. */
        range?: boolean;
        /** The two ends of a range. Bindable. Without them, it is all of the bar. */
        start?: V;
        end?: V;
        /** The least distance between the two ends. With a list, in places of it. */
        minGap?: number;
        /** The name of each circle of a range, for a screen reader. */
        startLabel?: string;
        endLabel?: string;
        /** The word between the two values of a range. */
        separator?: string;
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
        /** A dot in each place where it stops or, with a list, only in those values. One can have a text under it. */
        marks?: boolean | (V | {
            value: V;
            label?: string;
        })[];
        /** Where the color comes from instead of the start, for more and less: the 0 of -50 to 50. Not in a range. */
        origin?: V;
        /** What each end of the bar means, under it. */
        startText?: string;
        endText?: string;
        /** How its value is written, as in `Field`. */
        type?: "number" | "money" | "percent";
        /** How many decimals it shows. An amount shows the ones of its currency. */
        decimals?: number;
        /** The currency of an amount, like `MXN`. */
        currency?: string;
        /** The words of a value that is not only a number, like «45 min»: they are seen and heard. */
        valueText?: (value: V) => string;
        /** Where its value is read, always: next to the name, or over the circle, where there is no name over the bar. */
        valuePlace?: "label" | "thumb";
        /** One button at each side, less and more, to go little by little. */
        buttons?: boolean;
        decreaseLabel?: string;
        increaseLabel?: string;
        /** A circle of 16 and a bar of 4, for a tight place. A finger still has 44. */
        size?: "small" | "default";
        help?: string;
        /** What is wrong, in the words of the product. It shows at once. */
        error?: string;
        /** The name its value is sent with in a form. In a range each end has its own. */
        name?: string;
        startName?: string;
        endName?: string;
        /** It is seen but not moved, and not sent. */
        disabled?: boolean;
        /** A person let it go in another value: the moment to save it. A range gives its start and its end. */
        onchange?: ((value: V) => void) | ((start: V, end: V) => void);
    }, "onchange" | "value" | "name" | "range" | "startLabel" | "endLabel" | "origin" | "valuePlace" | "buttons" | "decreaseLabel" | "increaseLabel"> & {
        range: true;
        value?: undefined;
        name?: undefined;
        origin?: undefined;
        valuePlace?: "label";
        buttons?: false;
        decreaseLabel?: undefined;
        increaseLabel?: undefined;
        startLabel: string;
        endLabel: string;
        onchange?: (start: V, end: V) => void;
    });
    exports: {};
    bindings: "value" | "start" | "end";
    slots: {};
    events: {};
};
declare class __sveltets_Render<V extends number | string = number> {
    props(): ReturnType<typeof $$render<V>>['props'];
    events(): ReturnType<typeof $$render<V>>['events'];
    slots(): ReturnType<typeof $$render<V>>['slots'];
    bindings(): "value" | "start" | "end";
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
