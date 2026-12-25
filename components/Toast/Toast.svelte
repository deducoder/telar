<script lang="ts">
	import '../shared/hold.js';
	import { flushSync, tick } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { deprecated } from '../shared/deprecated';
	import { STATUS_SYMBOLS, TONE_STATUS, symbolMarkup } from '../shared/status';
	import { easing, milliseconds, token } from '../shared/motion';
	import { FAINT_DISTANCE, FOLLOW, LAST_RISE, faint, fold, leaves, remember, upwardSpeed, type Sample } from './toast-drag';

	interface Message {
		id: string | number;
		/** `ok` and `error` are the old names of `success` and `danger`, until v0.16.0. */
		tone: 'success' | 'info' | 'warning' | 'danger' | 'ok' | 'error';
		text: string;
	}

	interface Props {
		toast: Message | null;
		ondismiss?: (id: Message['id']) => void;
	}

	let { toast, ondismiss }: Props = $props();

	const INFO =
		'M440-280h80v-240h-80v240Zm68.5-331.5Q520-623 520-640t-11.5-28.5Q497-680 480-680t-28.5 11.5Q440-657 440-640t11.5 28.5Q463-600 480-600t28.5-11.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z';

	$effect(() => {
		if (toast?.tone === 'ok') deprecated({ component: 'Toast', name: 'tone.ok', replacement: 'tone.success', removedIn: '0.16.0' });
		if (toast?.tone === 'error') deprecated({ component: 'Toast', name: 'tone.error', replacement: 'tone.danger', removedIn: '0.16.0' });
	});

	const wide = new MediaQuery('min-width: 1024px');
	const calm = new MediaQuery('prefers-reduced-motion: reduce');
	// An app installed on the home screen of an iPhone blurs a band at the top of its page, under the status bar: at rest the toast goes
	// below it, at 40, and at 16 in the browser. Without a manifest the app is not `standalone` for the query, and iOS marks it with
	// `navigator.standalone`
	const installed = new MediaQuery('display-mode: standalone');
	const homeScreen = typeof navigator !== 'undefined' && (navigator as Navigator & { standalone?: boolean }).standalone === true;
	const gap = $derived(installed.current || homeScreen ? 40 : 16);

	// Where the center of the icon is from the left edge of the toast: the point it folds toward is the center of the toast.
	// Read on the screen and brought to the toast's own size, so a scale it has at that moment does not change it.
	const iconCenter = (node: HTMLElement) => {
		const box = node.getBoundingClientRect();
		const icon = (node.querySelector('.t-ico') as SVGElement).getBoundingClientRect();
		return ((icon.left + icon.width / 2 - box.left) / box.width) * node.offsetWidth;
	};

	// Its surface while it opens or folds (`is-moving`): the two halves of its circle and the stretch between them, and its icon,
	// from folded by `from` to folded by `to` (0 open, 1 its circle).
	// One animation, of `--t-toast-fold` on the toast, moves them all: each piece turns it into its own transform (07c Toast, Motion), so
	// Safari, which draws what it moves on its own clock for each piece, never draws one ahead of another. They are told here how far
	// each goes when it is folded.
	function folding(node: HTMLElement, from: number, to: number, timing: KeyframeAnimationOptions) {
		const { end, shift } = fold(node.offsetWidth, iconCenter(node), 1);
		// On each piece, not on the toast, whose style Svelte writes whole when it is lifted.
		for (const piece of node.querySelectorAll<HTMLElement>('.t-toast-end, .t-toast-mid')) piece.style.setProperty('--t-end', `${end}px`);
		(node.querySelector('.t-ico') as SVGElement).style.setProperty('--t-shift', `${shift}px`);
		return node.animate([{ '--t-toast-fold': from }, { '--t-toast-fold': to }], timing);
	}

	// Nothing can be animated where the browser has no Web Animations on what is drawn in SVG (jsdom), or where the tokens of Telar
	// are not around the toast yet (a page whose styles have not loaded): there it is just there, and just gone.
	const still = (node: HTMLElement) => typeof (node.querySelector('.t-ico') as SVGElement).animate !== 'function' || !token(node, '--ease-out');

	// Moves `target` with `curve`, --spring unless said otherwise; a browser that cannot draw the spring (linear() came with Safari
	// 17.2) gets the curve of what enters.
	function springing(node: HTMLElement, target: Element, frames: Keyframe[], duration: number, curve = '--spring') {
		for (const one of [curve, '--ease-out']) {
			try {
				return target.animate(frames, { duration, easing: token(node, one) });
			} catch {
				// The next curve.
			}
		}
	}

	// The animations of its entry that are its own, so an exit that comes before they end can stop them.
	const entries = new WeakMap<HTMLElement, Animation[]>();

	// It is born from its icon (07c Toast, Motion), as what transforms does in 12 Motion, with no bounce and nothing scaled: its circle
	// of 48 appears in --motion-base with --ease-out while its icon grows to its size; after --motion-stagger it opens from its icon to
	// its width in --motion-base, and its text comes in once it is open, in --motion-fast. Only transforms and opacity: its box has its
	// width from the first frame, so nothing around it moves. With less motion it only appears, in --motion-fast (120 there).
	function arrive(node: HTMLElement) {
		if (still(node)) return { duration: 0 };
		const fast = milliseconds(token(node, '--motion-fast'));
		if (calm.current) return { duration: fast, css: (t: number) => `opacity:${t}` };
		const icon = node.querySelector('.t-ico') as SVGElement;
		const curve = token(node, '--ease-out');
		const out = easing(curve);
		const base = milliseconds(token(node, '--motion-base'));
		const stagger = milliseconds(token(node, '--motion-stagger'));
		node.classList.add('is-moving');
		icon.animate([{ scale: 0.4 }, { scale: 1 }], { duration: base, easing: curve });
		const moving = [
			folding(node, 1, 0, { duration: base, delay: stagger, easing: curve, fill: 'backwards' }),
			node.querySelector('span')!.animate([{ opacity: 0 }, { opacity: 1 }], { duration: fast, delay: stagger + base, easing: curve, fill: 'backwards' })
		];
		entries.set(node, moving);
		// Open, it draws its own surface again; one that leaves first is still moving.
		Promise.all(moving.map((animation) => animation.finished)).then(
			() => node.classList.remove('is-moving'),
			() => {}
		);
		const total = stagger + base + fast;
		return { duration: total, css: (t: number) => `opacity:${out(Math.min((t * total) / base, 1))}` };
	}

	// Taken away with the finger, from where it was let go and as far as it had fainted.
	let swiped: { from: number; fainted: number } | undefined;

	function leave(node: HTMLElement) {
		if (swiped) {
			const { from, fainted } = swiped;
			swiped = undefined;
			// With less motion it does not travel or lighten: it fades where it was let go, with the exit of 12 Motion.
			if (calm.current) {
				return { duration: milliseconds(token(node, '--motion-exit')), easing: easing(token(node, '--ease-exit')), css: (t: number) => `opacity:${t}` };
			}
			// It fades from how faint it was while it goes 8 more, accelerating, as what leaves does when it is let go (12 Motion,
			// Arrastre): in --motion-base with --ease-in, at its size. It is gone near where it was let go, short of the band an app
			// installed on an iPhone blurs at the top.
			const was = faint(fainted);
			return {
				duration: milliseconds(token(node, '--motion-base')),
				easing: easing(token(node, '--ease-in')),
				css: (t: number, u: number) => `translate:0 ${from - LAST_RISE * u}px;opacity:${was * t}`
			};
		}
		// By itself it leaves the way it came, faster (07c Toast, Motion): its text goes in --motion-stagger, then the pill closes into
		// the circle of its icon in --motion-fast with --ease-in, and the circle fades in --motion-fast with --ease-in. The steps
		// follow one another without a stop. With less motion it only fades, in --motion-fast (120 there).
		if (still(node)) return { duration: 0 };
		const fast = milliseconds(token(node, '--motion-fast'));
		if (calm.current) return { duration: fast, css: (t: number) => `opacity:${t}` };
		const stagger = milliseconds(token(node, '--motion-stagger'));
		const curve = token(node, '--ease-in');
		// Replaced while it still opens, it folds from where its opening was, and its text goes from as seen as it was: both are read
		// before what is left of that opening stops, which also puts its icon back where it measures it.
		const text = node.querySelector('span')!;
		const seen = getComputedStyle(text).opacity;
		const at = parseFloat(getComputedStyle(node).getPropertyValue('--t-toast-fold')) || 0;
		for (const animation of entries.get(node) ?? []) animation.cancel();
		node.classList.add('is-moving');
		text.animate([{ opacity: seen }, { opacity: 0 }], { duration: stagger, easing: curve, fill: 'forwards' });
		folding(node, at, 1, { duration: fast, delay: stagger, easing: curve, fill: 'both' });
		const fade = easing(curve);
		const total = stagger + fast + fast;
		return {
			duration: total,
			css: (t: number) => {
				const gone = ((1 - t) * total - stagger - fast) / fast;
				return `opacity:${gone <= 0 ? 1 : 1 - fade(gone)}`;
			}
		};
	}

	let remaining = 0;
	let startedAt = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;

	function dismiss(id: Message['id']) {
		clearTimeout(timer);
		timer = undefined;
		ondismiss?.(id);
	}

	function run(id: Message['id']) {
		startedAt = Date.now();
		timer = setTimeout(() => dismiss(id), remaining);
	}

	function pause() {
		if (timer === undefined) return;
		clearTimeout(timer);
		timer = undefined;
		remaining -= Date.now() - startedAt;
	}

	function resume() {
		if (timer === undefined && toast) run(toast.id);
	}

	// What a hand gives back to the toast is what it had left, but a person needs time to read it: 2 s at least (07c Toast).
	const AFTER_HAND = 2000;

	function resumeAfterHand() {
		remaining = Math.max(remaining, AFTER_HAND);
		resume();
	}

	// A finger on the toast (a phone only: the mouse pauses it as before) stops its time while it stays there.
	let held = $state(false);

	// A finger has to move this far to drag the toast: less is a touch that holds it (07c Toast, Gestures).
	const SLOP = 8;
	const RESISTANCE = 3;
	const MAX_PULL = 12;
	let drag: { startY: number; captured: boolean; pointer: number } | undefined;
	let trail: Sample[] = [];
	// Let go short of the way out, the toast goes back with the spring; a finger may catch it on the way and go on from there.
	let returning: Animation | undefined;
	let base = 0;
	// How far the finger has taken the toast from its place, in px (up is negative): up the toast goes half of it, down a third,
	// 12 px at most (12 Motion, Rules).
	let pull = $state(0);
	const offset = $derived(pull < 0 ? pull * FOLLOW : pull);
	// Safari of an iPhone paints its status bar with what a fixed piece draws when it reaches the top edge, and keeps it while the
	// piece is on the screen. From the moment a finger has the toast until it is back at rest or gone, it is not fixed: it is
	// placed in what holds it at the same point of the screen, so it looks and moves the same. It stays as wide as its text: `most`
	// only keeps it from growing past the width it had, as the screen did.
	let lifted = $state<{ top: number; left: number; most: number }>();
	// How far up it has been taken, from 0 to 1: it lightens going up, never going down, and not with less motion.
	const fainted = $derived(lifted && !calm.current && pull < 0 ? Math.min(-pull / FAINT_DISTANCE, 1) : 0);

	// Where its box is on the screen, its scale aside: it may still be growing in.
	function corner(node: HTMLElement) {
		const box = node.getBoundingClientRect();
		return { top: box.top + box.height / 2 - node.offsetHeight / 2, left: box.left + box.width / 2 - node.offsetWidth / 2 };
	}

	function lift(node: HTMLElement) {
		if (lifted) return;
		const before = corner(node);
		// A width measured on the screen can be a fraction of a pixel short of its text, which would show it cut: 1 px over.
		lifted = { ...before, most: node.offsetWidth + 1 };
		flushSync();
		// What holds it may be the page or a box of the product (positioned, transformed or scrolled): the difference puts it back.
		const after = corner(node);
		lifted = { ...lifted, top: lifted.top + before.top - after.top, left: lifted.left + before.left - after.left };
	}

	// Taken by a finger while it still opens, it is open at once: what the hand does to it, its tint and how faint it gets, is drawn on
	// the toast itself and not under what is left of its entry.
	function open(node: HTMLElement) {
		if (!node.classList.contains('is-moving')) return;
		for (const animation of node.getAnimations({ subtree: true })) animation.finish();
		node.classList.remove('is-moving');
	}

	function press(event: PointerEvent) {
		// One finger at a time: a second one is not the hold.
		if (event.pointerType !== 'touch' || drag) return;
		held = true;
		base = 0;
		if (returning) {
			const node = event.currentTarget as HTMLElement;
			// Caught on its way back: the finger goes on from where the toast is.
			const at = parseFloat(getComputedStyle(node).translate.split(' ')[1] ?? '0') || 0;
			base = at < 0 ? at / FOLLOW : at;
			returning.cancel();
			returning = undefined;
			pull = base;
		}
		open(event.currentTarget as HTMLElement);
		lift(event.currentTarget as HTMLElement);
		drag = { startY: event.clientY, captured: false, pointer: event.pointerId };
		trail = [{ y: event.clientY, at: performance.now() }];
		swiped = undefined;
		pause();
	}

	function move(event: PointerEvent) {
		if (!drag || event.pointerId !== drag.pointer) return;
		const delta = event.clientY - drag.startY;
		if (!drag.captured) {
			if (Math.abs(delta) <= SLOP) return;
			drag.captured = true;
			// From here the toast keeps the finger.
			try {
				(event.currentTarget as Element).setPointerCapture(event.pointerId);
			} catch {
				// The pointer is already gone.
			}
		}
		trail = remember(trail, { y: event.clientY, at: performance.now() });
		pull = base + (delta < 0 ? delta : Math.min(delta / RESISTANCE, MAX_PULL));
	}

	// Back at its place and its size, or with nothing to come back from: fixed again. `was` is how far up it had been taken.
	function comeBack(node: HTMLElement, from: number, was: number) {
		if (!from) {
			lifted = undefined;
			return;
		}
		const duration = milliseconds(token(node, '--motion-slide'));
		// With less motion it comes back without the rebound; the duration is already the 120 of the tokens.
		const frames = [{ translate: `0 ${from}px` }, { translate: '0 0' }];
		returning = springing(node, node, frames, duration, calm.current ? '--ease-out' : '--spring');
		// Only its place bounces (12 Motion, Arrastre): how faint it got comes back apart, in --motion-fast with --ease-out.
		if (was) {
			node.animate([{ opacity: faint(was) }, { opacity: 1 }], { duration: milliseconds(token(node, '--motion-fast')), easing: token(node, '--ease-out') });
		}
		const animation = returning;
		if (!animation) {
			lifted = undefined;
			return;
		}
		animation.onfinish = () => {
			if (returning !== animation) return;
			returning = undefined;
			lifted = undefined;
		};
	}

	function letGo(event: PointerEvent) {
		if (!held || event.pointerId !== drag?.pointer) return;
		held = false;
		const gone = event.type === 'pointerup' && drag?.captured && leaves(pull, upwardSpeed(trail, event.clientY, performance.now()));
		drag = undefined;
		const node = event.currentTarget as HTMLElement;
		if (gone && toast) {
			const id = toast.id;
			swiped = { from: offset, fainted };
			dismiss(id);
			// The page may do nothing with it. A toast that is leaving has used `swiped` by then; one that stays comes back.
			void tick().then(() => {
				if (!swiped || toast?.id !== id) return;
				swiped = undefined;
				const [from, was] = [offset, fainted];
				pull = 0;
				comeBack(node, from, was);
				resumeAfterHand();
			});
			return;
		}
		const [from, was] = [offset, fainted];
		pull = 0;
		base = 0;
		// The time goes on before anything that may fail.
		resumeAfterHand();
		comeBack(node, from, was);
	}

	// iOS Safari scrolls the page behind a finger that drags the toast even with `touch-action:none`, and then cancels its pointer
	// events. Its touch events can stop that: a move of a finger put down on the toast cancels the scroll from its first move. The
	// start is never cancelled, so a touch is still a touch for the browser. The gesture itself stays on the pointer events, which carry
	// the same finger in every engine and are the ones the mouse and the pen already use.
	function keepPage(node: HTMLElement) {
		let down = false;
		const start = () => (down = true);
		const move = (event: TouchEvent) => {
			if (down && event.cancelable) event.preventDefault();
		};
		const end = () => (down = false);
		node.addEventListener('touchstart', start, { passive: true });
		node.addEventListener('touchmove', move, { passive: false });
		node.addEventListener('touchend', end);
		node.addEventListener('touchcancel', end);
		return () => {
			node.removeEventListener('touchstart', start);
			node.removeEventListener('touchmove', move);
			node.removeEventListener('touchend', end);
			node.removeEventListener('touchcancel', end);
		};
	}

	// A touch also makes the pointer enter and leave: that is the finger, not a pointer resting over the toast.
	const rest = (action: () => void) => (event: PointerEvent) => event.pointerType !== 'touch' && action();

	// What a toast that is leaving does not take: it is not the one the shared state is about any more.
	const live = (id: Message['id']) => toast?.id === id;

	$effect(() => {
		if (!toast) return;
		const id = toast.id;
		// Nothing of the toast before is left in the shared state.
		held = false;
		drag = undefined;
		pull = 0;
		base = 0;
		swiped = undefined;
		lifted = undefined;
		// It only confirms, so it lasts the same in every case (07c Toast).
		remaining = 4000;
		run(id);
		return () => {
			clearTimeout(timer);
			timer = undefined;
			held = false;
			drag = undefined;
			pull = 0;
			returning?.cancel();
			returning = undefined;
		};
	});

	// At the top center and as wide as what it says (07c Toast), up to the screen less 16 on each side, 432 on a desktop
	const place = $derived(
		lifted
			? `position:absolute;left:${lifted.left}px;top:${lifted.top}px;max-width:${lifted.most}px`
			: `position:fixed;left:calc(50% - var(--t-page-bar,0px) / 2);transform:translateX(-50%);top:calc(${gap}px + env(safe-area-inset-top,0px));max-width:${wide.current ? '432px' : 'calc(100% - 32px - var(--t-page-bar,0px))'}`
	);
</script>

{#if toast}
	{#key toast.id}
		{@const id = toast.id}
		<div
			class="t-notice t-notice--{toast.tone} t-toast"
			class:is-held={held}
			role={toast.tone === 'danger' || toast.tone === 'error' ? 'alert' : 'status'}
			{@attach keepPage}
			style={`${place}${offset ? `;translate:0 ${offset}px` : ''}${fainted ? `;opacity:${faint(fainted)}` : ''}`}
			in:arrive|global
			out:leave|global
			onpointerenter={(event) => live(id) && rest(pause)(event)}
			onpointerleave={(event) => live(id) && rest(resume)(event)}
			onpointerdown={(event) => live(id) && press(event)}
			onpointermove={(event) => live(id) && move(event)}
			onpointerup={(event) => live(id) && letGo(event)}
			onpointercancel={(event) => live(id) && letGo(event)}
		>
			{#if toast.tone === 'info'}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={INFO} /></svg>{:else}<svg class="t-ico" viewBox={STATUS_SYMBOLS[TONE_STATUS[toast.tone]].viewBox} aria-hidden="true">{@html symbolMarkup(TONE_STATUS[toast.tone])}</svg>{/if}
			<span>{toast.text}</span>
			<i class="t-toast-end" aria-hidden="true"></i><i class="t-toast-mid" aria-hidden="true"></i><i class="t-toast-end" aria-hidden="true"></i>
		</div>
	{/key}
{/if}
