export interface Playing {
	layer: string;
	duration: number;
	frames: string[];
	opacities: number[];
}

/** Runs `act` in the page, lets one frame pass and reads every animation playing on the veils, the sheets, the dialogs and the command palette. */
export const playing = (act: string) => `(async () => {
	(${act})();
	await new Promise((resolve) => requestAnimationFrame(resolve));
	// The sheets move with the \`translate\` property: it is read back as the function of its axis.
	const axis = (value) => {
		if (!value) return '';
		const [x, y = '0px'] = value.split(' ');
		return parseFloat(x) ? 'translateX(' + x + ')' : 'translateY(' + y + ')';
	};
	return [...document.querySelectorAll('.t-veil, .t-sheet, .t-dialog, .t-actsheet, .t-palette')].flatMap((node) =>
		node.getAnimations().map((animation) => ({
			layer: node.className + (node.getAttribute('data-from') ? ' from-' + node.getAttribute('data-from') : ''),
			duration: animation.effect.getTiming().duration,
			frames: animation.effect.getKeyframes().map((frame) => [frame.transform, axis(frame.translate)].filter(Boolean).join(' ') || 'none'),
			opacities: animation.effect.getKeyframes().map((frame) => Number(frame.opacity ?? 1))
		}))
	);
})()`;

/**
 * Runs in the page, on a SideNav that folds: waits until it is folded and at rest, and gives the width of its box. It waits for
 * that state and not for the animation: it may not have started yet, and when `finished` resolves the piece still holds the width
 * it had, which it lets go of on the `finish` event. A navigation that never gets there fails after ten seconds.
 */
export async function collapsedWidth(nav: Element): Promise<number> {
	const end = performance.now() + 10000;
	const atRest = () => nav.classList.contains('is-collapsed') && !(nav as HTMLElement).style.width && nav.getAnimations().length === 0;
	while (!atRest()) {
		if (performance.now() > end) throw new Error(`The navigation did not settle collapsed: class "${nav.className}", style "${nav.getAttribute('style') ?? ''}"`);
		await new Promise((resolve) => requestAnimationFrame(resolve));
	}
	return Math.round(nav.getBoundingClientRect().width);
}

/** A curve as its token writes it, to compare it with what a browser computes: without the stops it adds to a linear(), spaces or leading zeros. */
export const curve = (written: string) => written.replace(/\s[\d.]+%/g, '').replace(/\s/g, '').replaceAll('0.', '.');

/** Whether two curves are the same by their numbers, within the two decimals WebKit keeps of the stops of a linear() it computes. */
export const sameCurve = (a: string, b: string): boolean => {
	const numbers = (text: string) => (curve(text).match(/-?\d*\.?\d+/g) ?? []).map(Number);
	const [first, second] = [numbers(a), numbers(b)];
	return first.length === second.length && first.every((one, at) => Math.abs(one - second[at]) <= 0.006);
};
