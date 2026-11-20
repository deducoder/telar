import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const here = fileURLToPath(new URL('.', import.meta.url));

type Mode = 'light' | 'dark';

/** Selectors that style an inline link at rest. The ones under `[data-theme="dark"]` apply only in dark. */
const inlineLink = /^(?:\.telar\[data-theme="dark"\]\s+)?(?:\.t-link|\.t-link--inline|\.t-link\.t-link--inline)$/;

/** What the stylesheet says about the underline of an inline link at rest, in one mode, in source order. */
function underlineOf(css: string, mode: Mode): { line: string; color: string } {
	let line = 'none';
	let color = 'currentcolor';
	const rules = css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g);
	for (const [, selectors, body] of rules) {
		const applies = selectors.split(',').map((selector) => selector.trim()).filter((selector) => inlineLink.test(selector));
		if (!applies.some((selector) => mode === 'dark' || !selector.includes('data-theme'))) continue;
		for (const [, property, value] of body.matchAll(/([a-z-]+)\s*:\s*((?:[^;()]|\([^)]*\))+)/g)) {
			if (property === 'text-decoration') line = value.trim().split(/\s+/)[0];
			if (property === 'text-decoration-line') line = value.trim();
			if (property === 'text-decoration-color') color = value.trim();
		}
	}
	return { line, color };
}

/** The ways the inline link rule fails to underline in a mode. */
function underlineProblems(css: string): string[] {
	return (['light', 'dark'] as Mode[]).flatMap((mode) => {
		const { line, color } = underlineOf(css, mode);
		return [...(line.includes('underline') ? [] : [`${mode}: no underline`]), ...(color === 'transparent' ? [`${mode}: invisible underline`] : [])];
	});
}

describe('links inside a paragraph in telar.css', () => {
	it('are underlined in light and in dark', () => {
		expect(underlineProblems(readFileSync(join(here, 'telar.css'), 'utf8'))).toEqual([]);
	});

	it('fails when the inline link has no underline', () => {
		expect(underlineProblems('.t-link{text-decoration:none}')).toEqual(['light: no underline', 'dark: no underline']);
	});

	it('fails when dark takes the underline away', () => {
		const css = '.t-link{text-decoration:underline}.telar[data-theme="dark"] .t-link--inline{text-decoration:none}';
		expect(underlineProblems(css)).toEqual(['dark: no underline']);
	});

	it('fails when the underline is transparent in a mode', () => {
		const css = '.t-link{text-decoration:underline;text-decoration-color:transparent}';
		expect(underlineProblems(css)).toEqual(['light: invisible underline', 'dark: invisible underline']);
	});

	it('passes an inline link whose own rule gives the underline a color', () => {
		const css = '.t-link{text-decoration:underline;text-decoration-color:transparent}.t-link--inline{text-decoration-color:color-mix(in srgb,currentColor 40%,transparent)}';
		expect(underlineProblems(css)).toEqual([]);
	});
});
