export type Rule = { line: number; selector: string; body: string; forced: boolean };

/** Every rule of a stylesheet with the line it is in, also the ones inside `@media` and the like; `forced`, the ones only for the colors of the system. */
export function rules(code: string): Rule[] {
	const text = code.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '));
	const found: Rule[] = [];
	const heads: string[] = [];
	let start = 0;
	let quote = '';
	for (let i = 0; i < text.length; i++) {
		if (quote) {
			if (text[i] === quote) quote = '';
		} else if (text[i] === '"' || text[i] === "'") quote = text[i];
		else if (text[i] === '{') {
			heads.push(text.slice(start, i));
			start = i + 1;
		} else if (text[i] === '}') {
			const head = heads.pop() ?? '';
			const at = start - head.trimStart().length - 1;
			if (!head.trim().startsWith('@') && text.slice(start, i).trim()) found.push({ line: text.slice(0, at).split('\n').length, selector: head.trim(), body: text.slice(start, i).trim(), forced: heads.some((one) => one.includes('forced-colors')) });
			start = i + 1;
		} else if (text[i] === ';' && !heads.length) start = i + 1;
	}
	return found;
}
