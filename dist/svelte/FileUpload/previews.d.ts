/** The address to draw a chosen picture. Each piece that takes it gives it back with `release`. */
export declare function hold(file: File): string;
/** Whether nobody draws it any more: its address no longer leads anywhere. */
export declare function release(file: File): boolean;
/** Whether an address was made here for that file, also one that is already released. */
export declare const isPreview: (file: File, url: string) => boolean;
export declare const previewOf: (file: File) => string | undefined;
