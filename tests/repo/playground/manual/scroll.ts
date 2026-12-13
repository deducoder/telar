/**
 * Opens a box at the end of its list, as a person who scrolled down to it sees it, and keeps it there while the list
 * grows after it is drawn (a font or an image that arrives late) until the person scrolls it.
 */
export const atEnd = (box: HTMLElement) => {
	const end = () => (box.scrollTop = box.scrollHeight);
	end();
	const growing = new ResizeObserver(end);
	for (const child of box.children) growing.observe(child);
	const release = () => {
		growing.disconnect();
		for (const kind of ['wheel', 'touchstart', 'keydown'] as const) box.removeEventListener(kind, release);
	};
	for (const kind of ['wheel', 'touchstart', 'keydown'] as const) box.addEventListener(kind, release, { passive: true });
	return release;
};
