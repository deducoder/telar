import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const here = fileURLToPath(new URL('.', import.meta.url));

/** The text of the toast is the one place a text may end in an ellipsis. */
const toastText = /^\.d-toast\s*>\s*span$/;

/** The selectors of every rule that cuts text with `text-overflow: ellipsis`, except the toast text. */
function ellipsisOutsideToast(css: string): string[] {
	return [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
		.filter(([, , body]) => /(^|;)\s*text-overflow\s*:\s*ellipsis\b/.test(body))
		.flatMap(([, selectors]) => selectors.split(',').map((selector) => selector.trim()))
		.filter((selector) => !toastText.test(selector));
}

describe('telar.css cuts no text with an ellipsis outside the toast', () => {
	it('has no text-overflow: ellipsis except on the toast text', () => {
		expect(ellipsisOutsideToast(readFileSync(join(here, 'telar.css'), 'utf8'))).toEqual([]);
	});

	it('fails and names the selector of a rule that cuts text outside the toast', () => {
		expect(ellipsisOutsideToast('.d-row-t{overflow:hidden;text-overflow:ellipsis}')).toEqual(['.d-row-t']);
	});

	it('names each selector of a list, and only the ones outside the toast', () => {
		const css = '.d-toast>span,.d-card h4{white-space:nowrap;text-overflow:ellipsis}';
		expect(ellipsisOutsideToast(css)).toEqual(['.d-card h4']);
	});

	it('passes the toast text with text-overflow: ellipsis', () => {
		expect(ellipsisOutsideToast('.d-toast>span{flex:1;overflow:hidden;text-overflow:ellipsis}')).toEqual([]);
	});

	it('passes text-overflow: clip anywhere', () => {
		expect(ellipsisOutsideToast('.d-row-t{text-overflow:clip}')).toEqual([]);
	});
});
