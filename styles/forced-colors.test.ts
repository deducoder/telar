import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const SYSTEM = /(?<![\w-])(?:AccentColor|AccentColorText|ActiveText|ButtonBorder|ButtonFace|ButtonText|Canvas|CanvasText|Field|FieldText|GrayText|Highlight|HighlightText|LinkText|Mark|MarkText|SelectedItem|SelectedItemText|VisitedText)(?![\w-])/i;

/** The declarations of a stylesheet that name a color of the system and are in no query for forced colors, each with its selector. */
function outside(css: string): string[] {
	const found: string[] = [];
	const open: string[] = [];
	let text = '';
	const declare = () => {
		const [name, ...value] = text.split(':');
		if (value.length && SYSTEM.test(value.join(':')) && !open.some((one) => /^@media\b.*\(forced-colors:\s*active\)/.test(one))) found.push(`${open.at(-1)}{${name.trim()}:${value.join(':').trim()}}`);
		text = '';
	};
	// Neither a comment nor a string holds a brace that opens a rule or a color
	for (const char of css.replace(/\/\*[\s\S]*?\*\/|"[^"]*"|'[^']*'/g, '')) {
		if (char === '{') {
			open.push(text.trim());
			text = '';
		} else if (char === ';') declare();
		else if (char === '}') {
			declare();
			open.pop();
		} else text += char;
	}
	return found;
}

describe('the colors of the system in telar.css', () => {
	it('are found when a rule out of the query for forced colors names one', () => {
		const css = '.t-a{color:red;outline:1px solid CanvasText}\n@media (hover:hover){.t-b{background:highlight!important}}\n@media (forced-colors:active){.t-c{color:GrayText}@container (max-width:1px){.t-c{color:Canvas}}}\n.t-mark{--field:1;color:var(--mark)}/* Canvas */';
		expect(outside(css)).toEqual(['.t-a{outline:1px solid CanvasText}', '.t-b{background:highlight!important}']);
	});

	it('are only in the queries for forced colors, so without them no piece changes', () => {
		const css = readFileSync(fileURLToPath(new URL('./telar.css', import.meta.url)), 'utf8');
		expect(SYSTEM.test(css)).toBe(true);
		expect(outside(css)).toEqual([]);
	});
});
