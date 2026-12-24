<script lang="ts">
	import { onMount } from 'svelte';
	import { milliseconds, token } from '../../../../components/shared/motion';
	import { GAP } from '../../../../components/shared/anchored.svelte';
	import type { MotionKind } from './foundations';

	/**
	 * The well of the card of a motion family or moment on the motion page: a gray figure of a real piece of Telar that plays its
	 * motion again and again. Every figure is its piece at its real size on a canvas of 340, just wider than
	 * the widest piece, brought to the width of its box: the same scale in every card. With less motion it stays still, whole.
	 */
	let { kind }: { kind: MotionKind } = $props();

	/** The width of the canvas every figure is drawn on. */
	const CANVAS = 340;
	let stage = $state<HTMLElement>();
	let scale = $state(0.5);

	onMount(() => {
		const box = stage!;
		const sizing = new ResizeObserver(([one]) => (scale = one.contentRect.width / CANVAS));
		sizing.observe(box);

		const v = (name: string) => token(box, name);
		const ms = (name: string) => milliseconds(v(name));
		/** How seen a detail is on its piece, as the CSS draws it; a detail that comes in comes back to it. */
		const detail = Number(v('--detail'));
		const calm = matchMedia('(prefers-reduced-motion: reduce)');
		const s: Record<string, HTMLElement> = {};
		for (const one of box.querySelectorAll<HTMLElement>('[data-s]')) s[one.dataset.s!] = one;

		let alive = true;
		let seen = false;
		const allowed = () => alive && seen && !calm.matches;
		// Each turn of the loop can be stopped at once: its animations are cancelled and its rests cut short
		let turn = new AbortController();
		const wait = (time: number) =>
			new Promise<void>((done, stop) => {
				const timer = setTimeout(done, time);
				turn.signal.addEventListener('abort', () => (clearTimeout(timer), stop()), { once: true });
			});
		const run = (node: HTMLElement, frames: Keyframe[], duration: number, easing: string, delay = 0) => node.animate(frames, { duration, easing, delay, fill: 'forwards' }).finished;
		// Back to the figure whole and still, as its markup draws it
		const halt = () => {
			turn.abort();
			box.getAnimations({ subtree: true }).forEach((one) => one.cancel());
		};
		const press = async (dim: Keyframe, lit: Keyframe) => {
			const pressed = `scale(${v('--press-scale')})`;
			await run(s.a, [{ transform: 'none', ...lit }, { transform: pressed, ...dim }], ms('--motion-fast'), v('--ease-out'));
			await wait(500);
			await run(s.a, [{ transform: pressed, ...dim }, { transform: 'none', ...lit }], ms('--motion-fast'), v('--ease-out'));
			await wait(1400);
		};

		// Each figure plays the motion of its piece, rests, and plays it again
		const plays: Record<MotionKind, () => Promise<unknown>> = {
			'already-there': () => press({}, {}),
			touch: () => press({ opacity: 0.7 }, { opacity: 1 }),
			// Menu: whole, GAP from its button, in --motion-base; it leaves the same way, faster
			appears: async () => {
				const away = `translateY(-${GAP}px)`;
				await run(s.a, [{ opacity: 0, transform: away }, { opacity: 1, transform: 'none' }], ms('--motion-base'), v('--ease-out'));
				await wait(1200);
				await run(s.a, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: away }], ms('--motion-fast'), v('--ease-in'));
				await wait(800);
			},
			// Toast: a circle in the middle of its box while its icon grows; it opens to both sides while the icon slides to its place,
			// and its text comes in last. It leaves the same way back, faster
			transforms: async () => {
				const closed = 'inset(0 75px 0 75px round 24px)';
				const open = 'inset(0 0 0 0 round 24px)';
				const middle = 'translateX(73px)';
				const [base, fast, stagger, out, inn] = [ms('--motion-base'), ms('--motion-fast'), ms('--motion-stagger'), v('--ease-out'), v('--ease-in')];
				s.b.animate([{ opacity: 0 }], { duration: 0, fill: 'forwards' });
				await Promise.all([run(s.a, [{ opacity: 0, clipPath: closed }, { opacity: 1, clipPath: closed }], base, out), run(s.c, [{ transform: `${middle} scale(.4)` }, { transform: `${middle} scale(1)` }], base, out)]);
				await wait(stagger);
				await Promise.all([run(s.a, [{ clipPath: closed }, { clipPath: open }], base, out), run(s.c, [{ transform: middle }, { transform: 'none' }], base, out)]);
				await run(s.b, [{ opacity: 0 }, { opacity: detail }], fast, out);
				await wait(1400);
				await run(s.b, [{ opacity: detail }, { opacity: 0 }], stagger, inn);
				await Promise.all([run(s.a, [{ clipPath: open }, { clipPath: closed }], fast, inn), run(s.c, [{ transform: 'none' }, { transform: middle }], fast, inn)]);
				await run(s.a, [{ opacity: 1 }, { opacity: 0 }], fast, inn);
				await wait(800);
			},
			// Selector: its indicator travels as the real one does, its front edge first and its back edge 60 ms later, with --spring
			points: async () => {
				const [slide, spring] = [ms('--motion-slide'), v('--spring')];
				const edges = async ([l, r]: [string, string], [toL, toR]: [string, string], frontIsRight: boolean) => {
					await Promise.all([
						run(s.a, [{ '--t-l': l }, { '--t-l': toL }], slide, spring, frontIsRight ? 60 : 0),
						run(s.a, [{ '--t-r': r }, { '--t-r': toR }], slide, spring, frontIsRight ? 0 : 60)
					]);
				};
				const [first, last]: [string, string][] = [['0%', '33.333%'], ['66.667%', '100%']];
				await edges(first, last, true);
				await wait(1000);
				await edges(last, first, false);
				await wait(1000);
			},
			// Skeleton: its pieces pulse together
			waits: () => Promise.all([s.a, s.b, s.c].map((one) => run(one, [{ opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }], ms('--motion-pulse'), v('--ease-fold')))),
			// SwipeRemove: the card goes 1:1 with no curve and the room it leaves shows its action; let go short of Quitar, it comes back
			// with the spring
			drag: async () => {
				await wait(300);
				await run(s.a, [{ transform: 'none' }, { transform: 'translateX(-96px)' }], 600, 'linear');
				await wait(250);
				await run(s.a, [{ transform: 'translateX(-96px)' }, { transform: 'none' }], ms('--motion-slide'), v('--spring'));
				await wait(1200);
			}
		};

		// It plays only while it is on the screen and motion is allowed: it stops at once when either changes, and sleeps until then
		let wake = () => {};
		const changed = () => {
			if (!allowed()) halt();
			wake();
		};
		const watching = new IntersectionObserver(([one]) => ((seen = one.isIntersecting), changed()));
		watching.observe(box);
		calm.addEventListener('change', changed);
		(async () => {
			while (alive) {
				if (!allowed()) {
					await new Promise<void>((done) => (wake = done));
					continue;
				}
				turn = new AbortController();
				try {
					await plays[kind]();
				} catch {
					// Stopped while it moved: it starts again from rest when it may
				}
			}
		})();

		return () => {
			alive = false;
			sizing.disconnect();
			watching.disconnect();
			calm.removeEventListener('change', changed);
			halt();
			wake();
		};
	});
</script>

<div class="well" data-figure={kind} bind:this={stage} aria-hidden="true">
	<div class="canvas" style:width="{CANVAS}px" style:height="{CANVAS}px" style:transform="translate(-50%, -50%) scale({scale})">
		{#if kind === 'already-there'}
			<div class="fig" style="width:160px;height:56px">
				<span class="shape pill" data-s="a" style="inset:0"><i class="ln" style="left:40px;top:22px;width:80px"></i></span>
			</div>
		{:else if kind === 'touch'}
			<div class="fig" style="width:44px;height:44px">
				<span class="shape pill" data-s="a" style="inset:0"><i class="pt" style="left:12px;top:12px"></i></span>
			</div>
		{:else if kind === 'appears'}
			<div class="fig" style="width:220px;height:156px">
				<span class="back pill" style="left:0;top:0;width:44px;height:44px"></span>
				<span class="shape" data-s="a" style="left:0;top:52px;width:220px;height:104px;border-radius:var(--radius-card)">
					<i class="ln" style="left:20px;top:24px;width:120px"></i>
					<i class="ln" style="left:20px;top:68px;width:88px"></i>
				</span>
			</div>
		{:else if kind === 'transforms'}
			<div class="fig" style="width:198px;height:48px">
				<span class="shape pill" data-s="a" style="inset:0">
					<i class="pt" data-s="c" style="left:16px;top:14px"></i>
					<i class="ln" data-s="b" style="left:48px;top:18px;width:128px"></i>
				</span>
			</div>
		{:else if kind === 'points'}
			<div class="fig" style="width:324px;height:52px">
				<span class="back pill" style="inset:0"></span>
				<span class="shape pill ind" data-s="a" style="left:4px;right:4px;top:4px;height:44px"></span>
				{#each [0, 1, 2] as i (i)}
					<i class="ln" style="left:calc(4px + (100% - 8px) / 3 * {i + 0.5} - 20px);top:20px;width:40px"></i>
				{/each}
			</div>
		{:else if kind === 'waits'}
			<div class="fig" style="width:244px;height:48px">
				<span class="shape" data-s="a" style="left:0;top:0;width:48px;height:48px"></span>
				<span class="shape pill" data-s="b" style="left:64px;top:8px;width:180px;height:12px"></span>
				<span class="shape pill" data-s="c" style="left:64px;top:28px;width:120px;height:12px"></span>
			</div>
		{:else}
			<div class="fig list" style="width:324px;height:76px">
				<span class="back" style="right:0;top:0;bottom:0;width:88px;border-radius:var(--radius-card)"></span>
				<span class="shape" data-s="a" style="inset:0;border-radius:var(--radius-card)">
					<i class="pt thumb" style="left:14px;top:14px"></i>
					<i class="ln" style="left:78px;top:20px;width:140px"></i>
					<i class="ln" style="left:78px;top:42px;width:96px"></i>
				</span>
			</div>
		{/if}
	</div>
</div>

<style>
	/* The well of the card, as the other cards of Foundations, in the proportion of 4:3 */
	.well {
		--detail: 0.85;
		position: relative;
		aspect-ratio: 4 / 3;
		overflow: hidden;
	}
	.canvas {
		position: absolute;
		left: 50%;
		top: 50%;
	}
	.fig {
		position: absolute;
		left: 50%;
		top: 50%;
		translate: -50% -50%;
	}
	/* The list of a line cuts the card where it ends, as a list of SwipeRemove does */
	.list {
		overflow: clip;
	}
	/* Gray, so what is seen is the motion: the piece that moves, what stays behind it, and its details in one trace */
	.shape,
	.back {
		position: absolute;
		border-radius: var(--radius-photo);
	}
	.shape {
		background: var(--line-strong);
	}
	.back {
		background: var(--line);
	}
	.pill {
		border-radius: var(--radius-pill);
	}
	.pt,
	.ln {
		position: absolute;
		background: var(--surface);
		opacity: var(--detail);
	}
	.pt {
		width: 20px;
		height: 20px;
		border-radius: var(--radius-pill);
	}
	.pt.thumb {
		width: 48px;
		height: 48px;
		border-radius: var(--radius-photo);
	}
	.ln {
		height: 12px;
		border-radius: var(--radius-pill);
	}
	/* The indicator of the selector, cut by its two edges as the real one: --t-l and --t-r are registered by telar.css */
	.ind {
		--t-l: 0%;
		--t-r: 33.333%;
		clip-path: inset(0 calc(100% - var(--t-r)) 0 var(--t-l) round 999px);
	}
</style>
