/** The eight statuses and their symbols: one source for the Badge, the Notice, the Toast and the manual. The shape says the status and the tone reinforces it. */
export type Status = 'done' | 'running' | 'waiting' | 'scheduled' | 'paused' | 'failed' | 'attention' | 'disabled';
export type StatusTone = 'success' | 'info' | 'warning' | 'danger' | 'muted';
export interface Shape {
    tag: 'path' | 'circle' | 'rect';
    d?: string;
    cx?: number;
    cy?: number;
    r?: number;
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    fill?: string;
    stroke?: string;
    'stroke-width'?: number;
    'stroke-opacity'?: number;
    'stroke-linecap'?: string;
}
export interface StatusSymbol {
    tone: StatusTone;
    viewBox: string;
    shapes: Shape[];
    /** What the symbol is, to tell it in the manual. */
    form: string;
    /** Whether it comes from Material Symbols (outlined) or is drawn with the same stroke. */
    source: 'material' | 'drawn';
}
export declare const STATUS_SYMBOLS: Record<Status, StatusSymbol>;
/** The status whose symbol a message carries in each tone. `ok` and `error` are the names that success and danger had: they go in v0.16.0. `info` has a symbol of its own. */
export declare const TONE_STATUS: {
    readonly success: "done";
    readonly warning: "attention";
    readonly danger: "failed";
    readonly ok: "done";
    readonly error: "failed";
};
/** The inside of the `svg` of a status: its shapes as markup. They are the constants above, never text of a person. */
export declare function symbolMarkup(status: Status): string;
