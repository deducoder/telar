type Numeric = 'quantity' | 'number' | 'money' | 'percent';
import '../shared/hold.js';
import type { Snippet } from 'svelte';
import type { HTMLInputAttributes } from 'svelte/elements';
declare function $$render<T extends Numeric | (HTMLInputAttributes['type'] & string) = 'text'>(): {
    props: {
        /** The datum both boxes ask for: it brings its icon or its sign, its format and what it opens. */
        type?: T;
        /** The two ends: a number in `quantity`, `number`, `money` and `percent`, where emptied it is `null`; a text in the others, where emptied it is `''`. */
        start?: (T extends Numeric ? number | (T extends "number" ? string : never) : string) | null;
        end?: (T extends Numeric ? number | (T extends "number" ? string : never) : string) | null;
        /** The name of the period, over its two boxes. */
        label?: string;
        /** The id of the name, when the product draws it, as in a line with an action. */
        labelledby?: string;
        help?: string;
        /** That it can be left empty, in the words of the product: `opcional`. */
        optional?: string;
        /** The name of each box, for a screen reader. */
        startLabel: string;
        endLabel: string;
        /** The word between the two boxes, e.g. "to". */
        separator: string;
        /** What is wrong, said by the product: the end goes before the start. */
        error: string;
        /** The product sets it when the form is sent, so the error shows even if nobody left a box. */
        submitted?: boolean;
        /** What is wrong for a reason only the product knows, such as two shifts that overlap. While it is set, both boxes are red and it is the message under them, over any other. */
        invalid?: string;
        /** What is wrong with what one box does not take, in the words of the product. */
        invalidText?: (why: "format" | "decimals" | "min" | "max" | "step") => string;
        /** The limits of both boxes. */
        min?: T extends Numeric ? number : string;
        max?: T extends Numeric ? number : string;
        /** The name the start is sent with in its form, also without JavaScript. */
        startName?: string;
        /** The name the end is sent with in its form, also without JavaScript. */
        endName?: string;
        /** The id of its form, when it is not inside it. */
        form?: string;
        required?: boolean;
        disabled?: boolean;
        /** How many decimals a number, an amount or a percentage takes. An amount takes the ones of its currency. */
        decimals?: number;
        /** The currency of an amount, like `MXN`. */
        currency?: string;
        /** Writes the key of the currency at the end, where there is more than one. */
        showCurrency?: boolean;
        /** The names of the buttons of a quantity, which asks for them. */
        decreaseLabel?: string;
        increaseLabel?: string;
        /** How much a press of a quantity moves, or every how many minutes there is a time to choose: 1, 5, 10, 15, 20 or 30. */
        step?: number;
        /** Whether an hour goes from 00 to 23, or has its am or its pm. */
        hourCycle?: 12 | 24;
        /** The names of the columns of a time. */
        hourLabel?: string;
        minuteLabel?: string;
        /** What a box says without a day or a time. */
        placeholder?: string;
        /** The name of the button that leaves a box empty, which only an `optional` period has where the panel is the one of Telar. */
        clearLabel?: string;
        /** The language and the names of the calendar, as in `DatePicker`. */
        locale?: string;
        yearsLabel?: string;
        prevLabel?: (step: "month" | "year" | "years") => string;
        nextLabel?: (step: "month" | "year" | "years") => string;
        /** What the browser hears of a day a box cannot take, when `invalidText` does not say it. */
        refusedText?: string;
        /** Optional icon drawn inside both fields. */
        icon?: Snippet;
    };
    exports: {};
    bindings: "start" | "end";
    slots: {};
    events: {};
};
declare class __sveltets_Render<T extends Numeric | (HTMLInputAttributes['type'] & string) = 'text'> {
    props(): ReturnType<typeof $$render<T>>['props'];
    events(): ReturnType<typeof $$render<T>>['events'];
    slots(): ReturnType<typeof $$render<T>>['slots'];
    bindings(): "start" | "end";
    exports(): {};
}
interface $$IsomorphicComponent {
    new <T extends Numeric | (HTMLInputAttributes['type'] & string) = 'text'>(options: import('svelte').ComponentConstructorOptions<ReturnType<__sveltets_Render<T>['props']>>): import('svelte').SvelteComponent<ReturnType<__sveltets_Render<T>['props']>, ReturnType<__sveltets_Render<T>['events']>, ReturnType<__sveltets_Render<T>['slots']>> & {
        $$bindings?: ReturnType<__sveltets_Render<T>['bindings']>;
    } & ReturnType<__sveltets_Render<T>['exports']>;
    <T extends Numeric | (HTMLInputAttributes['type'] & string) = 'text'>(internal: unknown, props: ReturnType<__sveltets_Render<T>['props']> & {}): ReturnType<__sveltets_Render<T>['exports']>;
    z_$$bindings?: ReturnType<__sveltets_Render<any>['bindings']>;
}
declare const RangeField: $$IsomorphicComponent;
type RangeField<T extends Numeric | (HTMLInputAttributes['type'] & string) = 'text'> = InstanceType<typeof RangeField<T>>;
export default RangeField;
