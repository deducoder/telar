/** The type of a file, as the browser says it or, when it does not know it, as the end of its name does. */
export declare const typeOf: (file: File) => string;
/** Whether a file is one of the types of an `accept`, as a file input reads it, and weighs no more than `maxBytes`: a drop, or the «all files» of a picker, brings any file. Without types, any one is. */
export declare function accepts(file: File, accept?: string, maxBytes?: number): boolean;
