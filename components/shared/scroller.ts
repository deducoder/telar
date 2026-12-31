/** The nearest box that keeps what is in it, by scrolling or by hiding, or nothing when it is the page: `sticky` sticks to it. */
export function scrollerOf(piece: Element): HTMLElement | undefined {
	for (let one = piece.parentElement; one && one !== document.body && one !== document.documentElement; one = one.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(one).overflowY)) return one;
}
