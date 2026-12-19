<script module lang="ts">
	/** What the person left open, for as long as the page stays loaded. */
	const remembered = new Map<string, boolean>();
</script>

<script lang="ts">
	import '../shared/hold.js';
	import { tick, untrack, type Snippet } from 'svelte';
	import { milliseconds, token } from '../shared/motion';

	interface Props {
		title: string;
		count?: number | string;
		/** What is chosen, in words ("Todos"), shown after the title instead of a count. */
		summary?: string;
		/** Give it an id to remember its state while the person stays on the screen. */
		id?: string;
		open?: boolean;
		children: Snippet;
	}

	let { title, count, summary, id, open = $bindable(false), children }: Props = $props();

	const uid = $props.id();
	const CHEVRON = 'M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z';

	if (id && remembered.has(id)) open = remembered.get(id)!;

	let shown = $state(open);
	let wasOpen = open;
	let section: HTMLElement;
	let body: HTMLElement;
	let running: Animation[] = [];
	let turn = 0;
	/** How much of the body showed when nothing was running: 0 closed, 1 open. */
	let level = open ? 1 : 0;
	/** The fold in course, kept from the moment it is asked for until its animations end, so a change in between starts where it was. */
	let current: { from: number; target: number } | null = null;

	function toggle() {
		open = !open;
		if (id) remembered.set(id, open);
	}

	/** How much of the body is showing now. */
	function revealed(): number {
		if (!current) return level;
		const progress = running[0]?.effect?.getComputedTiming().progress;
		if (progress == null) return current.from;
		return current.from + (current.target - current.from) * Number(progress);
	}

	function stop() {
		for (const animation of running) animation.cancel();
		running = [];
	}

	const top = (node: Element) => node.getBoundingClientRect().top;

	/** What follows the section and moves with it, with how far each one travels between closed and open. */
	function followers(): { node: Element; distance: number }[] {
		const nodes: Element[] = [];
		for (let node = section.nextElementSibling; node; node = node.nextElementSibling) {
			const position = getComputedStyle(node).position;
			if (position !== 'fixed' && position !== 'absolute') nodes.push(node);
		}
		const open = nodes.map(top);
		const display = body.style.display;
		body.style.display = 'none';
		const closed = nodes.map(top);
		body.style.display = display;
		return nodes.map((node, index) => ({ node, distance: open[index] - closed[index] })).filter((one) => Math.abs(one.distance) > 0.5);
	}

	/** Opens or closes with a clip on the body while what follows slides with `transform`. Nothing is animated that moves the layout. */
	async function fold(to: boolean) {
		const mine = ++turn;
		const from = revealed();
		const target = to ? 1 : 0;
		current = { from, target };
		stop();
		try {
			if (typeof body.animate !== 'function') return;
			shown = true;
			await tick();
			if (mine !== turn) return;
			const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
			// It opens in --motion-base with --ease-out and closes faster, in --motion-fast with --ease-in, as 12 Motion sets it; with
			// less motion both are a fade in --motion-fast, 120 there
			const fast = milliseconds(token(body, '--motion-fast')) || 150;
			const duration = reduced ? fast : to ? milliseconds(token(body, '--motion-base')) || 200 : fast;
			const curve = token(body, to ? '--ease-out' : '--ease-in');
			const easing = reduced ? 'linear' : curve && CSS.supports('transition-timing-function', curve) ? curve : 'ease';
			const timing = { duration, easing, fill: 'forwards' } as const;
			if (reduced) {
				running = [body.animate([{ opacity: from }, { opacity: target }], timing)];
			} else {
				const height = body.offsetHeight;
				const distance = height + (parseFloat(getComputedStyle(section).rowGap) || 0);
				// The body is cut as far as what follows rises, and never past its own height, so it never paints over what follows
				const inset = (part: number) => `inset(0px 0px ${Math.min(height, (1 - part) * distance)}px 0px)`;
				const frames: Keyframe[] = [{ offset: 0, clipPath: inset(from) }];
				const kink = 1 - height / distance;
				if (from !== target && (kink - from) * (kink - target) < 0) frames.push({ offset: (kink - from) / (target - from), clipPath: inset(kink) });
				frames.push({ offset: 1, clipPath: inset(target) });
				running = [body.animate(frames, timing)];
				// What it holds arrives whole once the edge has passed, coming down 8 while it fades in after --motion-stagger, and goes
				// first when it closes, fading in the first half
				const stagger = milliseconds(token(body, '--motion-stagger')) || 80;
				for (const child of body.children) {
					running.push(
						to
							? child.animate([{ opacity: 0, translate: '0 -8px' }, { opacity: 1, translate: 'none' }], { duration, delay: stagger, easing, fill: 'backwards' })
							: child.animate([{ opacity: 1 }, { opacity: 0, offset: 0.5 }, { opacity: 0 }], { duration, easing, fill: 'forwards' })
					);
				}
				for (const { node, distance: travel } of followers()) {
					const slide = (part: number) => `translateY(${-(1 - part) * travel}px)`;
					running.push(node.animate([{ transform: slide(from) }, { transform: slide(target) }], timing));
				}
			}
			await Promise.all(running.map((animation) => animation.finished));
		} catch {
			// A fold that was cancelled or could not start still ends in its place
		} finally {
			if (mine === turn) {
				level = target;
				current = null;
				shown = to;
				await tick();
				if (mine === turn) stop();
			}
		}
	}

	$effect(() => {
		const now = open;
		if (now === wasOpen) return;
		wasOpen = now;
		untrack(() => void fold(now));
	});

	$effect(() => () => {
		turn++;
		stop();
	});
</script>

<section class="t-disc-s" bind:this={section}>
	<button type="button" class="t-disc" aria-expanded={open} aria-controls="{uid}-body" onclick={toggle}>
		<span class="t-disc-t">{title}{#if summary !== undefined}{' '}<i>· {summary}</i>{:else if count !== undefined}{' '}<i>{count}</i>{/if}</span>
		<span class="t-disc-i">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg>
		</span>
	</button>
	<div id="{uid}-body" class="t-disc-body" bind:this={body} style:display={shown ? undefined : 'none'} {...open ? {} : { inert: true }}>
		{@render children()}
	</div>
</section>
