<script lang="ts">
	import '../shared/hold.js';
	import { deprecated } from '../shared/deprecated';
	import type { Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { byKeyboard } from '../Layer/Layer.svelte';
	import { easing, milliseconds, token } from '../shared/motion';

	interface Props {
		/** What a row or a card that was removed was: a row (`t-row`), a card of a grid (`t-card--sell`) or a line of an order that is adjusted (`t-li--edit` in `t-li-cards`). */
		shape?: 'row' | 'card' | 'line';
		/** It comes from a line slid away (`SwipeRemove`), which already turned into a dashed line with no fill where it was: it does not lose a fill nor sink. */
		swiped?: boolean;
		/** The button that brings it back, as the product says it: «Deshacer». */
		undoLabel: string;
		/** What a screen reader hears of the button, with what was removed: «Deshacer quitar Elemento dos». */
		undoName: string;
		/** What a screen reader hears when the place appears: «Quitado». */
		removedLabel: string;
		/** Brings back what was removed: the product puts it again where this place is. */
		onundo?: () => void;
		/** Its time is over: the product takes the place away, as when another item is removed or the person leaves the screen. */
		onclose?: () => void;
		/** What was removed, as it was inside its row or its card: it is drawn dimmed and nobody reaches it. */
		children: Snippet;
	}

	let { shape = 'row', swiped = false, undoLabel, undoName, removedLabel, onundo, onclose, children }: Props = $props();

	// The shape of a card leaves; the row and the line of an order stay
	$effect(() => {
		if (shape === 'card') deprecated({ component: 'RemovedPlace', name: 'shape.card', removedIn: '0.16.0' });
	});

	const calm = new MediaQuery('prefers-reduced-motion: reduce');

	// It closes by itself after 8 s (04 Lists, Removed place). The time stops while a finger or the mouse is on the list, the focus
	// is in it or the page is hidden, and what it gives back is what was left, but at least 2 s, as a toast does.
	const LIFE = 8000;
	const AFTER_HAND = 2000;

	// Its live region is in the page before it says anything: one that comes already filled is not heard
	let said = $state('');

	/** Where each child of the list was after the last update, from the corner of the list: what is gone by the next one is read here. */
	let where = new Map<Element, { x: number; y: number }>();
	/** What a slide that is still running moves the child from its place in the layout. */
	const drawn = (child: Element) => {
		const matrix = /matrix(3d)?\(([^)]+)\)/.exec(getComputedStyle(child).transform);
		const values = matrix ? matrix[2].split(',').map(Number) : [];
		const [x, y] = matrix?.[1] ? [values[12], values[13]] : [values[4] ?? 0, values[5] ?? 0];
		return { x, y };
	};
	// Its place in the layout, in the content of the list (a list that scrolls inside itself moves all of it): without the shift
	// of a slide that is still running
	const from = (parent: Element, child: Element) => {
		const box = parent.getBoundingClientRect();
		const rect = child.getBoundingClientRect();
		const { x, y } = drawn(child);
		return { x: rect.left - box.left + parent.scrollLeft - x, y: rect.top - box.top + parent.scrollTop - y };
	};

	/** What was removed, drawn inside its place, and what the place adds: Deshacer. */
	const parts = (node: Element) => [...node.children].filter((child): child is HTMLElement => child instanceof HTMLElement && !child.matches('.t-removed-undo, .t-removed-over, .t-removed-said'));
	const action = (node: Element) => node.querySelector<HTMLElement>(':scope > .t-removed-over, :scope > .t-removed-undo');

	/** Each text of a line keeps the lines it had in the line: they are counted with the width it had there, and then it is cut to them. */
	function keepLines(node: HTMLElement) {
		node.classList.add('is-counting');
		const texts = [...node.querySelectorAll<HTMLElement>('.t-li-t > *')].map((text) => [text, Math.max(1, Math.round(text.getBoundingClientRect().height / parseFloat(getComputedStyle(text).lineHeight)))] as const);
		node.classList.remove('is-counting');
		for (const [text, lines] of texts) text.style.setProperty('--t-lines', String(lines));
	}

	// What was removed is only seen: out of the reach of a finger, the keyboard and a screen reader.
	function ghost(node: HTMLElement) {
		if (shape === 'line') keepLines(node);
		for (const child of parts(node)) {
			child.setAttribute('aria-hidden', 'true');
			child.setAttribute('inert', '');
		}
		const parent = node.parentElement;
		if (!parent) return;
		const remember = () => (where = new Map([...parent.children].map((child) => [child, from(parent, child)])));
		remember();
		// Told after each update, never inside it, and when the list changes its size.
		const watch = new MutationObserver(remember);
		watch.observe(parent, { childList: true });
		const size = new ResizeObserver(remember);
		size.observe(parent);

		let left = LIFE;
		let startedAt = 0;
		let timer: ReturnType<typeof setTimeout> | undefined;
		const holds = new Set<string>();
		const run = () => {
			if (timer !== undefined || holds.size) return;
			startedAt = Date.now();
			timer = setTimeout(() => onclose?.(), left);
		};
		const hold = (why: string) => {
			holds.add(why);
			if (timer === undefined) return;
			clearTimeout(timer);
			timer = undefined;
			left -= Date.now() - startedAt;
		};
		const release = (why: string) => {
			if (!holds.delete(why)) return;
			left = Math.max(left, AFTER_HAND);
			run();
		};
		const mouse = (event: PointerEvent) => event.pointerType === 'mouse';
		const listen: [EventTarget, string, (event: Event) => void][] = [
			[parent, 'touchstart', () => hold('finger')],
			[window, 'touchend', () => release('finger')],
			[window, 'touchcancel', () => release('finger')],
			[parent, 'pointerenter', (event) => mouse(event as PointerEvent) && hold('mouse')],
			[parent, 'pointerleave', (event) => mouse(event as PointerEvent) && release('mouse')],
			[parent, 'focusin', () => hold('focus')],
			[parent, 'focusout', (event) => !parent.contains((event as FocusEvent).relatedTarget as Node | null) && release('focus')],
			[document, 'visibilitychange', () => (document.hidden ? hold('hidden') : release('hidden'))]
		];
		for (const [target, type, handler] of listen) target.addEventListener(type, handler, { passive: true });
		if (parent.matches(':focus-within')) hold('focus');
		// A touch screen may keep the hover of the tap on the list, and no mouse would ever take it away
		if (matchMedia('(hover: hover)').matches && parent.matches(':hover')) hold('mouse');
		if (document.hidden) hold('hidden');
		run();
		const frame = requestAnimationFrame(() => {
			said = removedLabel;
			// The focus went with what was removed: a keyboard goes on from Deshacer, and its time waits while it is there
			if (byKeyboard() && (!document.activeElement || document.activeElement === document.body)) node.querySelector<HTMLElement>('.t-removed-undo')?.focus({ preventScroll: true });
		});
		return () => {
			cancelAnimationFrame(frame);
			clearTimeout(timer);
			watch.disconnect();
			size.disconnect();
			for (const [target, type, handler] of listen) target.removeEventListener(type, handler);
		};
	}

	/** The fill and the line of the item, as it was before it became its place: what the place animates from and back to. */
	function looks(node: HTMLElement) {
		const line = getComputedStyle(node).outlineColor;
		node.classList.remove('t-removed');
		const fill = getComputedStyle(node).backgroundColor;
		node.classList.add('t-removed');
		return { fill, line };
	}

	// The item becomes its place where it is (04 Lists, Removed place), as what transforms does in 12 Motion, without a bounce or
	// anything scaled: its fill goes and its dashed line comes while what was removed dims (--motion-base, --ease-out), and Deshacer
	// slides in 8 from the right after --motion-stagger, in a row and over the photo of a card alike. With less motion it only
	// fades in (--motion-fast, 120 there).
	function appear(node: HTMLElement) {
		if (calm.current) return { duration: milliseconds(token(node, '--motion-fast')), css: (t: number) => `opacity:${t}` };
		const base = milliseconds(token(node, '--motion-base'));
		const out = token(node, '--ease-out');
		// A line slid away is already a dashed line with no fill where it was: what was removed comes back into it dimmed, and Deshacer
		// slides in
		if (swiped) {
			for (const part of parts(node)) part.animate([{ opacity: 0 }, { opacity: 0.4 }], { duration: base, easing: out, fill: 'backwards' });
			undoIn(node);
			return { duration: 0 };
		}
		const { fill, line } = looks(node);
		node.animate([{ backgroundColor: fill, outlineColor: 'transparent' }, { backgroundColor: 'transparent', outlineColor: line }], { duration: base, easing: out });
		for (const part of parts(node)) part.animate([{ opacity: 1 }, { opacity: 0.4 }], { duration: base, easing: out });
		undoIn(node);
		return { duration: 0 };
	}

	/** Deshacer slides in 8 from the right, after --motion-stagger, in --motion-base with --ease-out. */
	function undoIn(node: HTMLElement) {
		const timing = { duration: milliseconds(token(node, '--motion-base')), delay: milliseconds(token(node, '--motion-stagger')), easing: token(node, '--ease-out'), fill: 'backwards' } as const;
		action(node)?.animate([{ opacity: 0, transform: 'translateX(8px)' }, { opacity: 1, transform: 'none' }], { id: 'undo-in', ...timing });
	}

	// What comes back with Deshacer only lights up again where it is: its fill comes back and the line goes while it brightens
	// (--motion-base), and Deshacer leaves the way it came, faster, sliding 8 to the right (--motion-fast, --ease-in). Nothing moves.
	let undone = false;
	function lightUp(node: HTMLElement, back: HTMLElement, { fill, line }: { fill: string; line: string }) {
		const out = token(node, '--ease-out');
		const base = milliseconds(token(node, '--motion-base'));
		// A line that slides has its fill on the card inside it
		const face = back.querySelector<HTMLElement>(':scope > .t-swipe-card > *') ?? back;
		// Its dashed line stays while its color goes, and leaves with it
		Object.assign(face.style, { outline: '1.5px dashed transparent', outlineOffset: '-1.5px' });
		face.animate([{ backgroundColor: 'transparent', outlineColor: line }, { backgroundColor: fill, outlineColor: 'transparent' }], { duration: base, easing: out }).finished.then(
			() => Object.assign(face.style, { outline: '', outlineOffset: '' }),
			() => Object.assign(face.style, { outline: '', outlineOffset: '' })
		);
		for (const part of face.children) part.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: base, easing: out });
		for (const part of parts(node)) part.style.opacity = '0';
		Object.assign(node.style, { background: 'transparent', outlineColor: 'transparent' });
		action(node)?.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(8px)' }], { duration: milliseconds(token(node, '--motion-fast')), easing: token(node, '--ease-in'), fill: 'forwards' });
	}

	// When it closes it leaves the flow at once, where it was, and fades fast at first (--motion-fast, --ease-out), so it is gone before
	// anything reaches its place: what follows slides from its old place to the new one with a transform only (400, --ease-slide,
	// slow at first), also from one column to another, and what is after the list on the page comes up with it instead of
	// jumping (what is fixed or sticky stays). When another removal closes it, that item becomes its place at once and moves with
	// the rest, without sinking, and its Deshacer fades in on it. With less motion, what moves only fades in. What comes back to this same place with Deshacer
	// lights up there and nothing moves.
	/** Slides `box` from `shift` lower, or, when it holds something of `pins` (fixed to the screen), what is around that: a
	 * transform on a box would carry what is fixed inside it along. */
	function lift(box: Element, pins: Element[], shift: number, timing: KeyframeAnimationOptions) {
		if (pins.includes(box) || getComputedStyle(box).position === 'absolute') return;
		if (pins.some((pin) => box.contains(pin))) for (const child of box.children) lift(child, pins, shift, timing);
		else box.animate([{ transform: `translateY(${shift}px)` }, { transform: 'none' }], timing);
	}

	/** Slides what is after `list` on the page, at each level up to the first box that scrolls, from `shift` lower to its place;
	 * what is fixed to the screen stays. */
	function after(list: Element, shift: number, duration: number, curve: string) {
		const following: Element[] = [];
		for (let level: Element | null = list; level && level !== document.body; level = level.parentElement) {
			for (let next = level.nextElementSibling; next; next = next.nextElementSibling) following.push(next);
			const box = level.parentElement;
			if (!box || /auto|scroll/.test(getComputedStyle(box).overflowY)) break;
		}
		// What is fixed or sticky in all of it, read once
		const pins = following.flatMap((box) => [box, ...box.querySelectorAll('*')]).filter((one) => /fixed|sticky/.test(getComputedStyle(one).position));
		for (const box of following) lift(box, pins, shift, { duration, easing: curve });
	}

	/** Takes from a place that moves what it would do on its own: Deshacer coming from the side. */
	function settle(place: HTMLElement) {
		for (const animation of place.getAnimations({ subtree: true })) if (animation.id === 'undo-in') animation.cancel();
		action(place)?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: milliseconds(token(place, '--motion-base')), easing: token(place, '--ease-out') });
	}

	function close(node: HTMLElement) {
		const parent = node.parentElement;
		const fast = milliseconds(token(node, '--motion-fast'));
		if (!parent) return { duration: fast, css: (t: number) => `opacity:${t}` };
		const known = [...where.keys()].filter((child) => child !== node);
		// Where things were before this update: what the same update brings may already be in the page
		// plus where a slide still running draws it, so a new one carries on from there
		const before = new Map(
			known.map((child) => {
				const at = where.get(child)!;
				const { x, y } = drawn(child);
				return [child, { x: at.x + x, y: at.y + y }];
			})
		);
		const colors = undone && !calm.current ? looks(node) : undefined;
		const tall = parent.getBoundingClientRect().height;
		const was = node.getBoundingClientRect();
		Object.assign(node.style, { position: 'absolute', left: '0px', top: '0px', width: `${was.width}px`, height: `${was.height}px`, margin: '0px', pointerEvents: 'none' });
		const now = node.getBoundingClientRect();
		Object.assign(node.style, { left: `${was.left - now.left}px`, top: `${was.top - now.top}px` });
		const slide = milliseconds(token(node, '--motion-slide'));
		const curve = token(node, '--ease-slide');
		// Measured once the whole update is in the page.
		return () => {
			// Only what really came back lights up: a Deshacer the product turned down closes like any other place
			let lit = false;
			const children = [...parent.children].filter((child): child is HTMLElement => child !== node && child instanceof HTMLElement);
			const gone = known.filter((child) => child.parentElement !== parent);
			// What is new in the list takes, in order, the place of what left it
			const fresh = new Map(children.filter((child) => !before.has(child)).map((child, index) => [child, index]));
			// Everything is read first and moved after, so no new motion makes the next reading lay out the page again
			const moves: [HTMLElement, number, number][] = [];
			for (const child of children) {
				const replaced = gone[fresh.get(child) ?? -1];
				const old = before.get(child) ?? (replaced && before.get(replaced));
				if (!old) {
					if (colors) {
						lightUp(node, child, colors);
						lit = true;
					}
					continue;
				}
				const to = from(parent, child);
				if (Math.abs(old.x - to.x) >= 0.5 || Math.abs(old.y - to.y) >= 0.5) moves.push([child, old.x - to.x, old.y - to.y]);
			}
			const shrink = tall - parent.getBoundingClientRect().height;
			for (const [child, x, y] of moves) {
				if (calm.current) {
					if (before.has(child)) child.animate([{ opacity: 0 }, { opacity: 1 }], { duration: fast, delay: fast, fill: 'backwards' });
					continue;
				}
				// The place of another removal moves with the rest: it does not sink, and its Deshacer fades in with its fill where it
				// is, without coming from the side, so it is never seen apart from what moves
				if (child.classList.contains('t-removed')) settle(child);
				child.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], { duration: slide, easing: curve });
			}
			// What is after the list comes up with it, at each level up to what scrolls
			if (!calm.current && !lit && Math.abs(shrink) >= 0.5) after(parent, shrink, slide, curve);
			if (lit) return { duration: fast };
			return { duration: fast, easing: easing(token(node, calm.current ? '--ease-in' : '--ease-out')), css: (t: number) => `opacity:${t}` };
		};
	}
</script>

{#snippet undo()}<button type="button" class="t-btn t-btn--text t-btn--small t-removed-undo" aria-label={undoName} onclick={() => ((undone = true), onundo?.())}>{undoLabel}</button>{/snippet}

<div
	class={{ card: 't-card t-card--photo t-card--sell t-removed', line: 't-li t-li--edit t-removed', row: 't-row t-removed' }[shape]}
	role="status"
	{@attach ghost}
	in:appear
	out:close|global
>
	{@render children()}
	<span class="t-vh t-removed-said">{said}</span>
	{#if shape === 'card'}<span class="t-removed-over">{@render undo()}</span>{:else}{@render undo()}{/if}
</div>
