/**
 * Which way the indicator of a control travels, `r` or `l`, as its `data-dir`. `shown` tells the place it is at. When it is at none,
 * `undefined` goes on later from the last place it had, and `null` forgets it: the indicator then comes from nowhere. It changes with
 * `--shown`, so its leading edge is the one that leaves first.
 */
export function travel(shown: () => number | null | undefined): { readonly dir: 'r' | 'l' } {
	let last: number | null | undefined;
	let way: 'r' | 'l' = 'r';
	const dir = $derived.by(() => {
		const at = shown();
		if (at === undefined || at === last) return way;
		if (typeof last === 'number' && at !== null) way = at > last ? 'r' : 'l';
		last = at;
		return way;
	});
	return {
		get dir() {
			return dir;
		}
	};
}
