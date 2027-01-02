import type { Status } from '../shared/status';
import type { Chosen, Filter } from './filter';
export type { Filter } from './filter';
/** What a cell of a `status` column holds: its symbol and tone come from `status`, and `label` is its name. */
export interface CellStatus {
    status: Status;
    label: string;
}
export interface Column<R = any> {
    /** The property of each row that it shows. */
    key: string;
    /** Its header. */
    label: string;
    /** A `number` goes at the right. A `status` holds `{ status, label }`. */
    type?: 'text' | 'number' | 'status';
    /** How its value is written: `$1,450`. The rows are sorted by the value, not by this text. */
    format?: (value: any, row: R) => string;
}
/** By the `key` of which column, and whether from the last one to the first. */
export interface Sort {
    by: string;
    down?: boolean;
}
/** What it says by itself. */
export interface Texts {
    /** The button that sorts, on a phone. */
    sort: string;
    /** The button that starts choosing, on a phone. */
    pick: string;
    /** The checkbox of all, seen on a phone while none is chosen. */
    all: string;
    /** The checkbox of a row, by its name. */
    one: (name: string) => string;
    /** How many are chosen of how many there are. */
    chosen: (count: number, of: number) => string;
    /** The button that ends choosing, on a phone. */
    done: string;
    /** The X that leaves none chosen. */
    stop: string;
    /** What a screen reader calls the actions of what is chosen. */
    actions: string;
    /** The button that opens the other actions, when they are four or more. */
    more: string;
    /** The button that goes back to the start of the table, on a phone, by what the table is called. */
    top: (name: string) => string;
    /** How many rows the filters leave of how many there are, in the place of `count`. */
    left: (count: number, of: number) => string;
    /** The button that filters, on a phone. */
    filter: string;
    /** The same button while a filter is on. */
    filtering: string;
    /** When the filters leave no row. */
    nothing: string;
    /** The button that takes every filter off, when they leave no row. */
    clear: string;
    /** The header of what can be done with each row, which is only heard. */
    does: string;
    /** The ⋮ of a row on a phone, which has all that can be done with it: receives its name. */
    act: (name: string) => string;
    /** The X of what opens in a sheet. */
    close: string;
    /** The button that applies the filters of a sheet: receives how many rows they leave. */
    see: (count: number) => string;
}
/** Something that can be done with what is chosen, as in `ActionBar`. */
export interface Action {
    label: string;
    /** Path data of a 960-unit icon, as in `t-ico`. */
    icon: string;
    onclick?: () => void;
    /** It does not apply to what is chosen: it is drawn off in its place. */
    disabled?: boolean;
}
/** Something that can be done with one row, without opening it. */
export interface RowAction extends Action {
    /** It removes something: in the color of danger. */
    danger?: boolean;
}
import { type Snippet } from 'svelte';
import '../shared/hold.js';
declare function $$render<R extends {
    id: string;
    [key: string]: any;
}>(): {
    props: {
        /** The first one is the name of each row. */
        columns: Column<R>[];
        /** The data of the product, each one with its `id`. */
        rows: R[];
        /** `rows` for what is on its own, as products or people. `group` for records of one same thing, as the sales of a day. */
        kind?: "rows" | "group";
        /** Over the table, which it also names for a screen reader. */
        title?: string;
        /** What a screen reader calls it when it has no `title`. */
        label?: string;
        /** How many there are: «5 en total». Only in `rows`. */
        count?: string;
        /** The sum, as the last row, under the last column of numbers. Only in `group`. With filters, `value` is a function of the rows they leave. */
        total?: {
            label: string;
            value: string | ((rows: R[]) => string);
        };
        /** By what it is filtered, the same as in `Toolbar`: only the rows they leave are seen. */
        filters?: Filter<R>[];
        /** What is chosen in each filter, by its `key`; `null` or nothing while all are seen. */
        chosen?: Chosen;
        /** Where the detail of a row is: the whole row is touched, and has an arrow at its end. A row without it opens nothing. */
        href?: (row: R) => string | undefined;
        /** When a row is touched, instead of following its link. Without `href`, each row is a button. */
        onopen?: (row: R) => void;
        /** The `id` of the row that is open now, as beside a `SidePanel`. */
        current?: string;
        /** How it is sorted. Without it, the rows are in the order of the product until a header is touched. */
        sort?: Sort;
        /** The `id` of the rows that are chosen. With it, each row has its checkbox. */
        selected?: string[];
        /** What can be done with what is chosen: in the line of the title when there is room, and in an `ActionBar` on a phone. */
        actions?: Action[];
        /** What can be done with each row, at its end: each one is its icon, with its name when it is pointed at. On a phone they are in one menu. */
        rowActions?: (row: R) => RowAction[];
        /** With a mouse, what can be done with a row is seen only when it is pointed at, or when the keyboard is in it. */
        quiet?: boolean;
        /** How what its buttons open comes on a phone: a menu beside the button, or a sheet from below. With more room it is always a menu. */
        menus?: "menu" | "sheet";
        /** Its data is on its way: with no rows yet it shows the form of four. The ones it already has stay. */
        loading?: boolean;
        /** What it says with no rows: why there are none and what to do. Without them there is nothing to sort nor to choose. */
        empty?: Snippet;
        /** It takes the height of its place and only its list scrolls, under a title and headers that stay: for a screen of a computer that is all the table. Its place has a height. */
        fill?: boolean;
        /** Its own texts, each one apart. */
        texts?: Partial<Texts>;
    };
    exports: {};
    bindings: "chosen" | "sort" | "selected";
    slots: {};
    events: {};
};
declare class __sveltets_Render<R extends {
    id: string;
    [key: string]: any;
}> {
    props(): ReturnType<typeof $$render<R>>['props'];
    events(): ReturnType<typeof $$render<R>>['events'];
    slots(): ReturnType<typeof $$render<R>>['slots'];
    bindings(): "chosen" | "sort" | "selected";
    exports(): {};
}
interface $$IsomorphicComponent {
    new <R extends {
        id: string;
        [key: string]: any;
    }>(options: import('svelte').ComponentConstructorOptions<ReturnType<__sveltets_Render<R>['props']>>): import('svelte').SvelteComponent<ReturnType<__sveltets_Render<R>['props']>, ReturnType<__sveltets_Render<R>['events']>, ReturnType<__sveltets_Render<R>['slots']>> & {
        $$bindings?: ReturnType<__sveltets_Render<R>['bindings']>;
    } & ReturnType<__sveltets_Render<R>['exports']>;
    <R extends {
        id: string;
        [key: string]: any;
    }>(internal: unknown, props: ReturnType<__sveltets_Render<R>['props']> & {}): ReturnType<__sveltets_Render<R>['exports']>;
    z_$$bindings?: ReturnType<__sveltets_Render<any>['bindings']>;
}
declare const Table: $$IsomorphicComponent;
type Table<R extends {
    id: string;
    [key: string]: any;
}> = InstanceType<typeof Table<R>>;
export default Table;
