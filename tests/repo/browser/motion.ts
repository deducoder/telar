export interface Playing {
	layer: string;
	duration: number;
	frames: string[];
	opacities: number[];
}

/** Runs `act` in the page, lets one frame pass and reads every animation playing on the veils and sheets. */
export const playing = (act: string) => `(async () => {
	(${act})();
	await new Promise((resolve) => requestAnimationFrame(resolve));
	// The sheets move with the \`translate\` property: it is read back as the function of its axis.
	const axis = (value) => {
		if (!value) return '';
		const [x, y = '0px'] = value.split(' ');
		return parseFloat(x) ? 'translateX(' + x + ')' : 'translateY(' + y + ')';
	};
	return [...document.querySelectorAll('.t-veil, .t-sheet, .t-dialog, .t-actsheet')].flatMap((node) =>
		node.getAnimations().map((animation) => ({
			layer: node.className + (node.getAttribute('data-from') ? ' from-' + node.getAttribute('data-from') : ''),
			duration: animation.effect.getTiming().duration,
			frames: animation.effect.getKeyframes().map((frame) => [frame.transform, axis(frame.translate)].filter(Boolean).join(' ') || 'none'),
			opacities: animation.effect.getKeyframes().map((frame) => Number(frame.opacity ?? 1))
		}))
	);
})()`;
