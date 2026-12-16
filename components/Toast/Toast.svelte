<script lang="ts">
	import '../shared/hold.js';
	import { fly } from 'svelte/transition';
	import { flushSync, tick } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { STATUS_SYMBOLS, symbolMarkup } from '../shared/status';
	import { easing, milliseconds, token } from '../shared/motion';
	import { leaves, remember, upwardSpeed, type Sample } from './toast-drag';

	interface Message {
		id: string | number;
		tone: 'ok' | 'info' | 'error';
		text: string;
		undoLabel?: string;
		onundo?: () => void;
	}

	interface Props {
		toast: Message | null;
		ondismiss?: (id: Message['id']) => void;
	}

	let { toast, ondismiss }: Props = $props();

	const INFO =
		'M440-280h80v-240h-80v240Zm68.5-331.5Q520-623 520-640t-11.5-28.5Q497-680 480-680t-28.5 11.5Q440-657 440-640t11.5 28.5Q463-600 480-600t28.5-11.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z';
	const STATUS_OF = { ok: 'done', error: 'failed' } as const;

	const wide = new MediaQuery('min-width: 1024px');
	const calm = new MediaQuery('prefers-reduced-motion: reduce');
	// An app installed on the home screen of an iPhone blurs a band at the top of its page, under the status bar: at rest the toast goes
	// below it, at 40, and at 16 in the browser. Without a manifest the app is not `standalone` for the query, and iOS marks it with
	// `navigator.standalone`
	const installed = new MediaQuery('display-mode: standalone');
	const homeScreen = typeof navigator !== 'undefined' && (navigator as Navigator & { standalone?: boolean }).standalone === true;
	const gap = $derived(installed.current || homeScreen ? 40 : 16);

	// Taken away with the finger it keeps going up from where it was let go, and fades with the exit of 12 Motion.
	let swiped: { from: number } | undefined;

	function leave(node: Element) {
		if (swiped) {
			const { from } = swiped;
			swiped = undefined;
			// Up to where its bottom is at the top of what holds it. Its own place and height, so a box with a transform (the frame of a
			// playground) does not make it fly the distance of the screen.
			const place = node as HTMLElement;
			const to = -((lifted?.rest ?? place.offsetTop) + place.offsetHeight);
			return {
				duration: milliseconds(token(node, '--motion-exit')),
				easing: easing(token(node, '--ease-exit')),
				// With less motion it does not travel: it fades where it was let go.
				css: (t: number, u: number) => (calm.current ? `opacity:${t}` : `translate:0 ${from + (to - from) * u}px;opacity:${t}`)
			};
		}
		// By itself it leaves fading in 200 base with --ease-in (12 Motion): it starts slowly and accelerates. Less motion is 120.
		const duration = calm.current ? 120 : milliseconds(token(node, '--motion-base'));
		return { duration, easing: easing(token(node, '--ease-in')), css: (t: number) => `opacity:${t}` };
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

	// A finger on the toast (a phone only: the mouse and the keyboard pause it as before) stops its time while it stays there.
	let held = $state(false);

	// A finger has to move this far to drag the toast: less is a touch, so Deshacer is still pressed (07c Toast, Gestures).
	const SLOP = 8;
	const RESISTANCE = 3;
	const MAX_PULL = 12;
	let drag: { startY: number; captured: boolean; pointer: number } | undefined;
	let trail: Sample[] = [];
	// Let go short of the way out, the toast goes back with the spring; a finger may catch it on the way and go on from there.
	let returning: Animation | undefined;
	let base = 0;
	// A browser still sends the click of a short drag to what the finger was put on: after a drag it is not a press of Deshacer.
	let dragged = false;
	let liftedAt = 0;
	// ...and only the click that comes with the lift: a key or a screen reader later is a real press.
	const AFTER_DRAG = 500;
	// How far the toast is from its place while a finger drags it, in px (up is negative).
	let offset = $state(0);
	// Safari of an iPhone paints its status bar with what a fixed piece draws when it reaches the top edge, and keeps it while the
	// piece is on the screen. From the moment a finger has the toast until it is back at rest or gone, it is not fixed: it is
	// placed in what holds it at the same point of the screen, so it looks and moves the same. `rest` is its place as a fixed
	// piece, the one its exit is measured from.
	let lifted = $state<{ top: number; left: number; width: number; rest: number }>();

	function lift(node: HTMLElement) {
		if (lifted) return;
		const rest = node.offsetTop;
		const before = node.getBoundingClientRect();
		lifted = { top: before.top, left: before.left, width: before.width, rest };
		flushSync();
		// What holds it may be the page or a box of the product (positioned, transformed or scrolled): the difference puts it back.
		const after = node.getBoundingClientRect();
		lifted = { ...lifted, top: lifted.top + before.top - after.top, left: lifted.left + before.left - after.left };
	}

	function press(event: PointerEvent) {
		// One finger at a time: a second one is not the hold.
		if (event.pointerType !== 'touch' || drag) return;
		held = true;
		dragged = false;
		base = 0;
		if (returning) {
			const node = event.currentTarget as HTMLElement;
			base = parseFloat(getComputedStyle(node).translate.split(' ')[1] ?? '0') || 0;
			returning.cancel();
			returning = undefined;
			offset = base;
		}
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
			// From here the toast keeps the finger, and what it was on (Deshacer) no longer gets the touch.
			try {
				(event.currentTarget as Element).setPointerCapture(event.pointerId);
			} catch {
				// The pointer is already gone.
			}
		}
		// Up it goes with the finger; down it resists (12 Motion, Rules): a third of the way, 12 px at most.
		trail = remember(trail, { y: event.clientY, at: performance.now() });
		offset = base + (delta < 0 ? delta : Math.min(delta / RESISTANCE, MAX_PULL));
	}

	// Back at its place, or with nothing to come back from: fixed again.
	function comeBack(node: HTMLElement, from: number) {
		if (!from) {
			lifted = undefined;
			return;
		}
		const frames = [{ translate: `0 ${from}px` }, { translate: '0 0' }];
		const duration = milliseconds(token(node, '--motion-slide'));
		// With less motion it comes back without the rebound; the duration is already the 120 of the tokens. A browser that cannot
		// draw the spring (linear() came with Safari 17.2) gets the curve of what enters.
		const curves = [calm.current ? '--ease-out' : '--spring', '--ease-out'];
		for (const curve of curves) {
			try {
				returning = node.animate(frames, { duration, easing: token(node, curve) });
				break;
			} catch {
				returning = undefined;
			}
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
		dragged = drag?.captured ?? false;
		liftedAt = event.timeStamp;
		const gone = event.type === 'pointerup' && drag?.captured && leaves(offset, upwardSpeed(trail, event.clientY, performance.now()));
		drag = undefined;
		const node = event.currentTarget as HTMLElement;
		if (gone && toast) {
			const id = toast.id;
			swiped = { from: offset };
			dismiss(id);
			// The page may do nothing with it. A toast that is leaving has used `swiped` by then; one that stays comes back.
			void tick().then(() => {
				if (!swiped || toast?.id !== id) return;
				swiped = undefined;
				const from = offset;
				offset = 0;
				comeBack(node, from);
				resumeAfterHand();
			});
			return;
		}
		const from = offset;
		offset = 0;
		base = 0;
		// The focus may still be on Deshacer, and that pauses it too. The time goes on before anything that may fail.
		if (!node.matches(':focus-within')) resumeAfterHand();
		comeBack(node, from);
	}

	// iOS Safari scrolls the page behind a finger that drags the toast even with `touch-action:none`, and then cancels its pointer
	// events. Its touch events can stop that: a move of a finger put down on the toast cancels the scroll from its first move. The
	// start is never cancelled, or the tap on Deshacer would die. The gesture itself stays on the pointer events, which carry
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
		dragged = false;
		drag = undefined;
		offset = 0;
		base = 0;
		swiped = undefined;
		lifted = undefined;
		remaining = toast.undoLabel ? 6000 : 4000;
		run(id);
		return () => {
			clearTimeout(timer);
			timer = undefined;
			held = false;
			drag = undefined;
			offset = 0;
			returning?.cancel();
			returning = undefined;
		};
	});

	const place = $derived(
		lifted
			? `position:absolute;left:${lifted.left}px;top:${lifted.top}px;width:${lifted.width}px`
			: wide.current
			? `position:fixed;left:50%;transform:translateX(-50%);top:calc(${gap}px + env(safe-area-inset-top,0px));width:calc(100% - 32px);max-width:432px`
			: `position:fixed;left:16px;right:16px;top:calc(${gap}px + env(safe-area-inset-top,0px))`
	);
</script>

{#if toast}
	{#key toast.id}
		{@const id = toast.id}
		<div
			class="t-notice t-notice--{toast.tone} t-toast"
			class:is-held={held}
			role={toast.tone === 'error' ? 'alert' : 'status'}
			{@attach keepPage}
			style={offset ? `${place};translate:0 ${offset}px` : place}
			in:fly={{ y: -8, duration: calm.current ? 0 : 150 }}
			out:leave|global
			onpointerenter={(event) => live(id) && rest(pause)(event)}
			onpointerleave={(event) => live(id) && rest(resume)(event)}
			onclickcapture={(event) => {
				const after = dragged && event.detail > 0 && event.timeStamp - liftedAt < AFTER_DRAG;
				dragged = false;
				if (!after) return;
				event.stopPropagation();
				event.preventDefault();
			}}
			onpointerdown={(event) => live(id) && press(event)}
			onpointermove={(event) => live(id) && move(event)}
			onpointerup={(event) => live(id) && letGo(event)}
			onpointercancel={(event) => live(id) && letGo(event)}
			onfocusin={() => live(id) && pause()}
			onfocusout={() => live(id) && resume()}
		>
			{#if toast.tone === 'info'}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={INFO} /></svg>{:else}<svg class="t-ico" viewBox={STATUS_SYMBOLS[STATUS_OF[toast.tone]].viewBox} aria-hidden="true">{@html symbolMarkup(STATUS_OF[toast.tone])}</svg>{/if}
			<span>{toast.text}</span>
			{#if toast.undoLabel}
				<button
					type="button"
					class="t-btn t-btn--text"
					onclick={() => {
						toast?.onundo?.();
						if (toast) dismiss(toast.id);
					}}>{toast.undoLabel}</button
				>
			{/if}
		</div>
	{/key}
{/if}
