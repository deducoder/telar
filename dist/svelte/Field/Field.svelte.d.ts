type Numeric = 'number' | 'money' | 'percent';
type FieldType = 'text' | 'email' | 'url' | 'tel' | 'password' | 'search' | Numeric;
import type { HTMLInputAttributes } from 'svelte/elements';
import '../shared/hold.js';
import { type Why } from '../shared/number';
declare function $$render<T extends FieldType = 'text'>(): {
    props: Omit<HTMLInputAttributes, "class" | "prefix" | "type" | "value" | "max" | "min"> & {
        /** What is written: it brings its keyboard, its format and what goes inside. */
        type?: T;
        /** A number in `number`, `money` and `percent`, where 15 is 15 %; a text in the others. Emptied, it is `null`; it can start as `undefined`. */
        value?: (T extends Numeric ? number : string) | null;
        label: string;
        /** 32 on a computer with a mouse, for a tool bar or the filters of a table. On a screen that is touched it stays as any field. */
        small?: boolean;
        help?: string;
        /** That it can be left empty, in the words of the product: `opcional`. */
        optional?: string;
        /** How many characters it has, in the words of the product, from how many are written and its `maxlength`. */
        count?: (written: number, max: number | undefined) => string;
        /** What is wrong, in the words of the product. It shows after leaving the field or when its form is sent. */
        error?: string;
        /** What it is doing while the product checks what was written: `Revisando el código…`. */
        checking?: string;
        /** What the product found when it checked, only when the person could not know. It goes when the field is typed in again. */
        success?: string;
        /** The product sets it when the form is sent, so the error shows even if nobody touched the field. */
        submitted?: boolean;
        /** How many decimals a number, an amount or a percentage takes. An amount takes the ones of its currency. */
        decimals?: number;
        /** The least and the most a number can be. Under zero, the field takes the minus sign. */
        min?: number;
        max?: number;
        /** What is wrong with a number the field cannot take, in the words of the product: it cannot be read, it has more decimals than it takes, or it is under `min` or over `max`. It wins over `error`. */
        invalidText?: (why: Why) => string;
        /** The currency of an amount, like `MXN`: its sign goes at the start. */
        currency?: string;
        /** Writes the key of the currency at the end, where there is more than one. */
        showCurrency?: boolean;
        /** The drawing of an icon at the start. */
        icon?: string;
        /** A text at the start, like `+52`. It goes instead of the icon. */
        prefix?: string;
        /** A unit at the end, like `kg`. */
        suffix?: string;
        /** One button of the product at the end. It goes instead of the unit. */
        action?: {
            icon: string;
            label: string;
            onclick: () => void;
        };
        /** The names of the button that clears a search and of the one that shows and hides a password. */
        clearLabel?: string;
        showLabel?: string;
        hideLabel?: string;
    };
    exports: {};
    bindings: "value";
    slots: {};
    events: {};
};
declare class __sveltets_Render<T extends FieldType = 'text'> {
    props(): ReturnType<typeof $$render<T>>['props'];
    events(): ReturnType<typeof $$render<T>>['events'];
    slots(): ReturnType<typeof $$render<T>>['slots'];
    bindings(): "value";
    exports(): {};
}
interface $$IsomorphicComponent {
    new <T extends FieldType = 'text'>(options: import('svelte').ComponentConstructorOptions<ReturnType<__sveltets_Render<T>['props']>>): import('svelte').SvelteComponent<ReturnType<__sveltets_Render<T>['props']>, ReturnType<__sveltets_Render<T>['events']>, ReturnType<__sveltets_Render<T>['slots']>> & {
        $$bindings?: ReturnType<__sveltets_Render<T>['bindings']>;
    } & ReturnType<__sveltets_Render<T>['exports']>;
    <T extends FieldType = 'text'>(internal: unknown, props: ReturnType<__sveltets_Render<T>['props']> & {}): ReturnType<__sveltets_Render<T>['exports']>;
    z_$$bindings?: ReturnType<__sveltets_Render<any>['bindings']>;
}
declare const Field: $$IsomorphicComponent;
type Field<T extends FieldType = 'text'> = InstanceType<typeof Field<T>>;
export default Field;
