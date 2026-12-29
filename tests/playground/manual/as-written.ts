/**
 * A function given to a prop by a control, with the code that a person reads and copies: the published manual is minified, and there the text of
 * a function is no longer the one of its file. `manual.as-written.test.ts` proves that both say the same.
 */
export const asWritten = <F extends (...given: never[]) => unknown>(run: F, code: string): F => Object.assign(run, { toString: () => code });
