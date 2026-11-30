/** What a piece of code is, as the syntax classes of telar.css name it: `kw` keyword, `t` tag, `attr` attribute, `str` string, `p` bracket of a tag, `pun` sign, `com` comment. Text with no kind has no color. */
export type Kind = 'kw' | 't' | 'attr' | 'str' | 'p' | 'pun' | 'com';
export interface Token {
    kind?: Kind;
    text: string;
}
/**
 * Splits the code of a Svelte or HTML file into the pieces telar.css paints (`t-sx-*`), one list of tokens per line. It
 * reads what a Svelte component shows (tags, attributes, braces, a script, comments), not the whole language, and
 * never fails: what it does not know stays as text. The text of the tokens, joined, is the code as it came.
 */
export declare function highlight(code: string): Token[][];
