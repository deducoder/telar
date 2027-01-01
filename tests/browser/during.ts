import type { FixturePage } from './harness';

/**
 * Runs `act` in the page and looks at it in every frame until it has nothing left to do. The first look is the one before `act`.
 * Both are written as functions, in text, since the page runs them. A frame that cannot be looked at is an error: what was seen
 * before it is not the whole way. It looks when a frame starts, before the page draws it; with `drawn`, once it is drawn.
 */
export async function during<Look>(page: FixturePage, act: string, look: string, { drawn = false } = {}): Promise<Look[]> {
	await page.raw.evaluate(
		([act, look, drawn]) => {
			const see = (0, eval)(`(${look})`) as () => unknown;
			const watch = ((window as unknown as { __during: { on: boolean; seen: unknown[]; error?: unknown } }).__during = { on: true, seen: [see()] });
			(0, eval)(`(${act})`)();
			// A message and not a timer, which the page would count as something left to do
			const after = new MessageChannel();
			after.port1.onmessage = one;
			const next = () => requestAnimationFrame(() => (drawn ? after.port2.postMessage(0) : one()));
			function one() {
				if (!watch.on) return after.port1.close();
				try {
					watch.seen.push(see());
				} catch (error) {
					watch.error = error;
					return;
				}
				next();
			}
			next();
		},
		[act, look, drawn] as const
	);
	await page.quiet();
	return page.raw.evaluate(() => {
		const watch = (window as unknown as { __during: { on: boolean; seen: unknown[]; error?: unknown } }).__during;
		watch.on = false;
		if ('error' in watch) throw watch.error;
		return watch.seen;
	}) as Promise<Look[]>;
}
