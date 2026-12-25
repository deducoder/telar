import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const here = fileURLToPath(new URL('.', import.meta.url));

/**
 * The places a text may end in an ellipsis: the text of the toast, the one-line name of a row that sells (canvas v140) and, on
 * desktop (canvas v157, 09 Desktop), the name of the navigation, the title of the side panel and the fixed card, whose lines
 * are one each so that every card has the same height; and the file name of a compact code block (10 Docs), which shares its
 * row with the tabs and the copy button on a phone; and the title of the head of a tab screen (v0.11.0), which is cut before the
 * actions at its right move or shrink; and the second line of a fixed row (v0.12.0), which the product asks for with its class
 * so that the rows of a list have the same height, as the fixed card does; and what was removed in the place it leaves in a row
 * (v0.13.0), where Deshacer takes more room than its menu and the place keeps the height of its row; the value of a pair of
 * a description list marked of one line (v0.13.0), which the product asks for with its class so its name stays whole; and the
 * part of the second line of a row that the product marks to cut (v0.13.0), so the part after it, such as a price, stays in view; and
 * the name of a section of a list of contents (v0.13.0), whose headers stack by their place while it scrolls, each one row high; and
 * the current page of a route (v0.15.0), which goes in one line and never cuts the levels over it, and the same page as it leaves; and
 * a status with fill in the head of a card (v0.15.0), which is for a short text: a longer one is cut, so the badge keeps its shape
 * and never covers the title or leaves the card; and
 * the day of a date field (v0.15.0), which is chosen and not typed, so a letter cut in half would read as an error;
 * and the text of a time field (v0.15.0), in a place narrower than what it says, while nobody writes in it; a status with
 * fill in a row, a data row or a line (v0.15.0), at its end or in its second line, for the same reason as in a card;
 * and a name in the list of a field (v0.15.0), which shows five whole rows of the same height and stops in a whole one as it scrolls;
 * and what is chosen in that field without a script (v0.15.0), a select, which has one line and ends before its arrow.
 */
const toastText = new RegExp(
	'^(' +
		[
			'\\.t-toast\\s*>\\s*span',
			'\\.t-row--sell\\s+\\.t-row-n',
			'\\.t-sidenav-id\\s+b',
			':where\\(:not\\(\\.t-sidepanel--zones\\)\\)\\s*>\\s*\\.t-sidepanel-head\\s+h2',
			'\\.t-card--fixed\\s+\\.t-card-head\\s+h4',
			'\\.t-card--fixed\\s*>\\s*(\\.t-card-clip\\s*>\\s*)?\\.t-card-sum',
			'\\.t-card--fixed\\s+\\.t-total\\s+small',
			'\\.t-codeblock--compact\\s+\\.t-codeblock-file',
			'\\.t-pagehead--tab\\s*>\\s*h1',
			'\\.t-row--fixed\\s+small',
			'\\.t-row\\.t-row--fixed\\s+small\\s*>\\s*\\.t-badge\\.t-badge--plain:not\\(\\.t-badge--compact\\):not\\(:has\\(>:not\\(\\.t-ico\\)\\)\\)',
			'\\.t-row\\.t-removed\\s*>\\s*span:not\\(\\[class\\]\\)(\\s*>\\s*small)?',
			'\\.t-dl-1\\s*>\\s*dd',
			'\\.t-row\\s+small\\s*>\\s*\\.t-row-cut',
			'\\.t-contents-head\\s*>\\s*(span|a)',
			'\\.t-crumbs-gone',
			'\\.t-crumbs\\s+\\[aria-current\\]\\s*>\\s*span',
			'\\.t-card:not\\(\\.t-card--overview\\)\\s+\\.t-card-head\\s*>\\s*\\.t-badge:not\\(\\.t-badge--compact\\):not\\(\\.t-badge--plain\\)',
			'\\.t-date\\s*>\\s*span',
			'\\.t-time\\s*>\\s*\\.t-affix\\s*>\\s*\\.t-input\\[type="text"\\]',
			'\\.t-(row|dl-row|line)\\s*>\\s*\\.t-badge:not\\(\\.t-badge--compact\\):not\\(\\.t-badge--plain\\):not\\(:has\\(>:not\\(\\.t-ico\\)\\)\\)',
			'\\.t-(row:not\\(\\.t-row--fixed\\)|dl-row|line)\\s+small\\s*>\\s*\\.t-badge:not\\(\\.t-badge--compact\\):not\\(\\.t-badge--plain\\):not\\(:has\\(>:not\\(\\.t-ico\\)\\)\\)',
			'\\.t-autocomplete-list\\s*>\\s*button\\s*>\\s*span',
			'\\.t-autocomplete-native'
		].join('|') +
		')$'
);

/** The selectors of every rule that cuts text with `text-overflow: ellipsis`, except the toast text. */
function ellipsisOutsideToast(css: string): string[] {
	return [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
		.filter(([, , body]) => /(^|;)\s*text-overflow\s*:\s*ellipsis\b/.test(body))
		.flatMap(([, selectors]) => selectors.split(',').map((selector) => selector.trim()))
		.filter((selector) => !toastText.test(selector));
}

describe('telar.css cuts no text with an ellipsis outside the toast and the name of a row that sells', () => {
	it('has no text-overflow: ellipsis except on the toast text', () => {
		expect(ellipsisOutsideToast(readFileSync(join(here, 'telar.css'), 'utf8'))).toEqual([]);
	});

	it('fails and names the selector of a rule that cuts text outside the toast', () => {
		expect(ellipsisOutsideToast('.t-row-t{overflow:hidden;text-overflow:ellipsis}')).toEqual(['.t-row-t']);
	});

	it('names each selector of a list, and only the ones outside the toast', () => {
		const css = '.t-toast>span,.t-card h4{white-space:nowrap;text-overflow:ellipsis}';
		expect(ellipsisOutsideToast(css)).toEqual(['.t-card h4']);
	});

	it('passes the toast text with text-overflow: ellipsis', () => {
		expect(ellipsisOutsideToast('.t-toast>span{flex:1;overflow:hidden;text-overflow:ellipsis}')).toEqual([]);
	});

	it('passes the one-line name of a row that sells', () => {
		expect(ellipsisOutsideToast('.t-row--sell .t-row-n{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}')).toEqual([]);
	});

	it('passes a status with fill in the head of a card', () => {
		expect(ellipsisOutsideToast('.t-card:not(.t-card--overview) .t-card-head>.t-badge:not(.t-badge--compact):not(.t-badge--plain){text-overflow:ellipsis}')).toEqual([]);
	});

	it('passes text-overflow: clip anywhere', () => {
		expect(ellipsisOutsideToast('.t-row-t{text-overflow:clip}')).toEqual([]);
	});
});
