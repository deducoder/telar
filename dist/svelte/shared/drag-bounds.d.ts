/**
 * Where a row dragged by `dy` from its natural place stays inside its list: its top never goes above `min` nor its
 * bottom below `max`. `top` and `height` are the row where it is naturally, without the drag.
 */
export declare function keepInside(dy: number, top: number, height: number, min: number, max: number): number;
