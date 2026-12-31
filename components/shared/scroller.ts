/** What scrolls `piece`, or nothing when it is the page. */
export function scrollerOf(piece: Element): HTMLElement | undefined {
	for (let one = piece.parentElement; one && one !== document.body && one !== document.documentElement; one = one.parentElement) if (/auto|scroll/.test(getComputedStyle(one).overflowY)) return one;
}
