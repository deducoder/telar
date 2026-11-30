export declare const EXPAND_DISTANCE = 80;
export declare const CLOSE_SPEED = 0.5;
/** What a drag of `dy` px (down is positive) that lasted `elapsed` ms does to a sheet of `height` px. */
export declare function release(dy: number, height: number, elapsed: number): 'close' | 'expand' | 'stay';
