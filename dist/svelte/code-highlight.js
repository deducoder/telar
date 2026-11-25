const KEYWORDS = new Set(`import export from default as const let var function return if else for while of in new typeof instanceof void delete await async class extends type interface enum
	true false null undefined this try catch finally throw switch case break continue yield
	$state $derived $effect $props $bindable $inspect $host`.split(/\s+/));
const SIGNS = new Set(';,.:()[]{}=<>+-*/%!&|?^~'.split(''));
/**
 * Splits the code of a Svelte or HTML file into the pieces telar.css paints (`t-sx-*`), one list of tokens per line. It
 * reads what a Svelte component shows (tags, attributes, braces, a script, comments), not the whole language, and
 * never fails: what it does not know stays as text. The text of the tokens, joined, is the code as it came.
 */
export function highlight(code) {
    const tokens = [];
    const end = code.length;
    const push = (kind, text) => {
        if (!text)
            return;
        const last = tokens[tokens.length - 1];
        if (!kind && last && !last.kind)
            last.text += text;
        else
            tokens.push(kind ? { kind, text } : { text });
    };
    const until = (from, close) => {
        const found = code.indexOf(close, from);
        return found < 0 ? end : found + close.length;
    };
    /** A string of code that ends at its quote, or at the end of its line when the quote never comes (a template string may span lines). */
    function string(from, stop) {
        const quote = code[from];
        let at = from + 1;
        while (at < stop && code[at] !== quote && (quote === '`' || code[at] !== '\n'))
            at += code[at] === '\\' ? 2 : 1;
        return Math.min(at < stop && code[at] === quote ? at + 1 : at, stop);
    }
    /** The code of a script or of a brace of the markup, from `from` up to `stop`; with `braced` it also stops at the brace that closes. Returns where it stopped. */
    function script(from, stop, braced) {
        let at = from;
        let depth = 0;
        while (at < stop) {
            const char = code[at];
            const next = code[at + 1];
            if (char === '/' && next === '/') {
                const line = code.indexOf('\n', at);
                const to = line < 0 || line > stop ? stop : line;
                push('com', code.slice(at, to));
                at = to;
            }
            else if (char === '/' && next === '*') {
                const to = Math.min(until(at + 2, '*/'), stop);
                push('com', code.slice(at, to));
                at = to;
            }
            else if (char === "'" || char === '"' || char === '`') {
                const to = string(at, stop);
                push('str', code.slice(at, to));
                at = to;
            }
            else if (/[A-Za-z_$]/.test(char)) {
                let to = at + 1;
                while (to < stop && /[\w$]/.test(code[to]))
                    to++;
                const word = code.slice(at, to);
                push(KEYWORDS.has(word) ? 'kw' : undefined, word);
                at = to;
            }
            else if (SIGNS.has(char)) {
                if (braced && char === '}' && depth === 0)
                    return at;
                if (char === '{')
                    depth++;
                if (char === '}')
                    depth--;
                push('pun', char);
                at++;
            }
            else {
                let to = at + 1;
                while (to < stop && !/[A-Za-z_$'"`/;,.:()[\]{}=<>+\-*%!&|?^~]/.test(code[to]))
                    to++;
                push(undefined, code.slice(at, to));
                at = to;
            }
        }
        return at;
    }
    /** A brace of the markup (`{value}`, `{#if on}`, `{...rest}`) from its `{`. Returns where it ends. */
    function brace(from) {
        push('pun', '{');
        let at = from + 1;
        const block = /^[#:/@][a-z]+/.exec(code.slice(at, at + 12));
        if (block) {
            push('kw', block[0]);
            at += block[0].length;
        }
        at = script(at, end, true);
        if (at < end) {
            push('pun', '}');
            at++;
        }
        return at;
    }
    /** A tag from its `<`: the name, the attributes and the closing bracket. Returns where it ends and the name it opens (for a script or a style). */
    function tag(from) {
        const closing = code[from + 1] === '/';
        push('p', closing ? '</' : '<');
        let at = from + (closing ? 2 : 1);
        const name = /^[A-Za-z][\w:.-]*/.exec(code.slice(at))[0];
        push('t', name);
        at += name.length;
        while (at < end) {
            const char = code[at];
            if (char === '>') {
                push('p', '>');
                return { at: at + 1, opens: closing ? undefined : name.toLowerCase() };
            }
            if (char === '/' && code[at + 1] === '>') {
                push('p', '/>');
                return { at: at + 2 };
            }
            if (/\s/.test(char)) {
                let to = at + 1;
                while (to < end && /\s/.test(code[to]))
                    to++;
                push(undefined, code.slice(at, to));
                at = to;
            }
            else if (char === '{') {
                at = brace(at);
            }
            else if (char === '=') {
                push('pun', '=');
                at++;
            }
            else if (char === '"' || char === "'") {
                const to = until(at + 1, char);
                push('str', code.slice(at, to));
                at = to;
            }
            else {
                const to = at + (/^[^\s=>{}"'/]+/.exec(code.slice(at))?.[0].length ?? 1);
                push('attr', code.slice(at, to));
                at = to;
            }
        }
        return { at };
    }
    let at = 0;
    while (at < end) {
        if (code.startsWith('<!--', at)) {
            const to = until(at + 4, '-->');
            push('com', code.slice(at, to));
            at = to;
        }
        else if (code[at] === '<' && /[A-Za-z]/.test(code[at + 1] ?? '') || code.startsWith('</', at) && /[A-Za-z]/.test(code[at + 2] ?? '')) {
            const found = tag(at);
            at = found.at;
            if (found.opens === 'script' || found.opens === 'style') {
                const close = code.toLowerCase().indexOf(`</${found.opens}`, at);
                const stop = close < 0 ? end : close;
                if (found.opens === 'script')
                    script(at, stop, false);
                else
                    push(undefined, code.slice(at, stop));
                at = stop;
            }
        }
        else if (code[at] === '{') {
            at = brace(at);
        }
        else {
            let to = at + 1;
            while (to < end && code[to] !== '<' && code[to] !== '{')
                to++;
            push(undefined, code.slice(at, to));
            at = to;
        }
    }
    const lines = [[]];
    for (const token of tokens) {
        token.text.split('\n').forEach((part, index) => {
            if (index > 0)
                lines.push([]);
            if (part)
                lines[lines.length - 1].push(token.kind ? { kind: token.kind, text: part } : { text: part });
        });
    }
    return lines;
}
