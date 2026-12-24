/**
 * The pattern «Cambio de contenido» (12 Motion): the piece stays where it is, what was in it leaves to one side and, only once it is
 * gone, what is new comes from the other. `side` is 1 when the new one is ahead and -1 when it is behind; without it, or with less
 * motion, both only fade. Whoever calls it changes the content in between and cancels the one that left, which stays out until then.
 */

import { milliseconds, token } from '../shared/motion';

export type Side = 1 | -1;

const reach = (node: Element, side?: Side) => (side && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? side * (parseFloat(token(node, '--move-reveal')) || 0) : undefined);

/** Takes out what is shown. */
export function contentLeaves(node: Element, side?: Side): Animation {
	const by = reach(node, side);
	const frames = by === undefined ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-by}px)` }];
	return node.animate(frames, { duration: milliseconds(token(node, '--motion-fast')), easing: token(node, '--ease-in'), fill: 'forwards' });
}

/** Brings in what is new, `delay` milliseconds later. */
export function contentArrives(node: Element, side?: Side, delay = 0): Animation {
	const by = reach(node, side);
	const frames = by === undefined ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translateX(${by}px)` }, { opacity: 1, transform: 'none' }];
	return node.animate(frames, { duration: milliseconds(token(node, '--motion-base')), delay, easing: token(node, '--ease-out'), fill: 'backwards' });
}
