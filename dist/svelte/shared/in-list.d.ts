/** A List says to what is written in it that it is one of its rows. */
export declare const holdRows: () => void;
/** What opens over the page or beside it is no row, though it is written in a List with the row that opens it: nor is what it holds. */
export declare const holdNoRows: () => void;
/**
 * Whether a component is a row of a List: it goes in an `li` then. What is written inside the row, as in the box of a popover, is no row of
 * that list. Asked once, while the component is created.
 */
export declare function isRow(): boolean;
