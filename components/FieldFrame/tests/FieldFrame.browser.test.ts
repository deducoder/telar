import { afterAll, expect, it } from 'vitest';
import { behaviorThemes, closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

const FIELDS = { field: '.t-input', area: '.t-input', select: 'select', autocomplete: 'input', code: '.t-code-input>span', amount: '.t-stepper', stepper: '.t-stepper' };

/** What every field draws while it gives an answer: its line, and the symbol and the text under it. */
async function look(props: Record<string, string>) {
	const page = await openFixture('StatesAnswersFixture', { width: 480, height: 900, props });
	try {
		return await page.raw.evaluate((fields) => {
			const all = Object.entries(fields).map(([name, at]) => {
				const piece = document.querySelector(`[data-name="${name}"]`)!;
				const { borderTopColor, boxShadow, backgroundColor, color } = getComputedStyle(piece.querySelector(at)!);
				const help = piece.querySelector('.t-help');
				const symbol = help?.querySelector('.t-ico path');
				return [name, { box: [borderTopColor, boxShadow, backgroundColor, color], says: help?.textContent, turns: symbol ? getComputedStyle(symbol).animationName : undefined }] as const;
			});
			return Object.fromEntries(all);
		}, FIELDS);
	} finally {
		await page.close();
	}
}

it.each(behaviorThemes)('keeps its box as it was while it checks what was written, and says it with a symbol that turns (%s)', async (theme) => {
	const [rest, checking] = await Promise.all([look({ theme }), look({ theme, checking: 'Comprobando…' })]);
	for (const name of Object.keys(FIELDS)) {
		expect(checking[name].box, name).toEqual(rest[name].box);
		expect([rest[name].says, checking[name].says, checking[name].turns], name).toEqual([undefined, 'Comprobando…', 't-spin']);
	}
});
