/**
 * Where a row dragged by `dy` from its natural place stays inside its list: its top never goes above `min` nor its
 * bottom below `max`. `top` and `height` are the row where it is naturally, without the drag.
 */
export function keepInside(dy: number, top: number, height: number, min: number, max: number): number {
	return Math.max(min - top, Math.min(dy, max - top - height));
}
