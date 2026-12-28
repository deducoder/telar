<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import { holdChips } from '../shared/chips';
	import { leaveTo } from '../shared/focusable';
	import { easing, milliseconds, token } from '../shared/motion';
	import { scaleOf } from '../shared/top-layer';

	interface Props {
		/** What a screen reader calls the group: «Filtrar» or «Etiquetas». */
		label: string;
		/** In one line that slides sideways, instead of going down to another when they do not fit. */
		scroll?: boolean;
		/** The chips. */
		children: Snippet;
	}

	let { label, scroll = false, children }: Props = $props();

	let group: HTMLElement | undefined;
	/** The chip the focus is in, or was before it went to a layer that its X opened, as a dialog that asks first. */
	let held: Element | null | undefined;
	/** A chip came in this same turn: the list was replaced, not only shortened. */
	let fresh = false;
	const moving = new Map<Element, Animation>();

	/** Whether there is room for motion: not with less motion, nor in a page of tests that draws nothing. */
	const still = () => !group?.animate || matchMedia('(prefers-reduced-motion: reduce)').matches;

	/** Whether it is in a layer over the page of this group, as a dialog that asks first. */
	const over = (one: Element) => {
		const layer = one.closest('[aria-modal="true"]');
		return !!layer && !layer.contains(group!);
	};
	/** Whether its X cannot be touched for now, as while the product saves: the browser takes the focus away from it. */
	const waits = () => !!held?.querySelector('.t-chip-x:disabled');

	function focusin({ target }: FocusEvent) {
		const one = target as Element;
		if (group!.contains(one)) held = one.closest('.t-chip--removable');
		else if (!over(one)) held = undefined;
	}
	function focusout(event: FocusEvent) {
		// The window lost the focus, or the chip is leaving or waits: it is still the one of the person
		if (event.relatedTarget || !document.hasFocus() || held?.matches('[inert]') || waits()) return;
		held = undefined;
	}
	/** Touching the page is leaving it too, also when the focus was already lost. */
	function pointerdown({ target }: PointerEvent) {
		const one = target as Element;
		if (waits() && !group!.contains(one) && !over(one)) held = undefined;
	}

	/** Who takes the focus now: the X of the chip that has it or, while it cannot, the group. */
	function place(): HTMLElement | undefined {
		const x = group?.contains(held ?? null) && held!.querySelector<HTMLElement>('.t-chip-x:enabled');
		if (!x && group) group.tabIndex = -1;
		return x || group;
	}

	/** The focus goes on from the chip that leaves: to the next X, to the one before or, with none left, to the group. */
	function goOn(chip: HTMLElement) {
		if (held !== chip) return;
		const now = document.activeElement;
		const asks = !!now && over(now) && !now.closest('[inert]');
		if (now && now !== document.body && !asks && !chip.contains(now) && !now.closest('[inert]')) return;
		const all = [...group!.querySelectorAll('.t-chip--removable')];
		const at = all.indexOf(chip);
		const rest = [...all.slice(at + 1), ...all.slice(0, at).reverse()].filter((one) => !one.matches('[inert]'));
		const next = rest.find((one) => one.querySelector('.t-chip-x:enabled')) ?? rest[0];
		held = next;
		// A dialog that is still open keeps the focus, and gives it back to who takes its place
		if (asks) return leaveTo(chip.querySelector('.t-chip-x')!, place);
		place()!.focus({ preventScroll: true });
		held = next;
	}

	/** In a row that slides, the one with the focus stays in sight. */
	function show() {
		if (!scroll || !held || !group?.contains(held)) return;
		const [row, chip] = [group.getBoundingClientRect(), held.getBoundingClientRect()];
		const by = scaleOf(group);
		const margin = parseFloat(getComputedStyle(group).paddingLeft) * by;
		group.scrollLeft += (Math.min(0, chip.left - row.left - margin) || Math.max(0, chip.right - row.right + margin)) / by;
	}

	/** What is moved: each thing in the group or, in one with no box of its own as a `Tooltip`, what it holds. */
	const drawn = () => [...group!.children].flatMap((one) => (getComputedStyle(one).display === 'contents' ? [...one.children] : [one]));

	/** The rest slide from where they are drawn, also half way of another slide, to their new place. */
	function close(was: Map<Element, DOMRect>) {
		if (!group?.isConnected) return;
		for (const one of moving.values()) one.cancel();
		moving.clear();
		show();
		// They are measured as they are drawn, and moved in the size of their own page
		const by = scaleOf(group);
		const timing = { duration: milliseconds(token(group, '--motion-base')), easing: token(group, '--ease-out') };
		// Everything is read first and moved after, so no new motion makes the next reading lay out the page again
		const moves = drawn().flatMap((one) => {
			const [from, to] = [was.get(one), one.getBoundingClientRect()];
			return from && (from.left !== to.left || from.top !== to.top) ? [[one, (from.left - to.left) / by, (from.top - to.top) / by] as const] : [];
		});
		for (const [one, left, top] of moves) moving.set(one, one.animate([{ translate: `${left}px ${top}px` }, { translate: '0 0' }], timing));
	}

	holdChips({
		came() {
			fresh = true;
			// Not with a frame: a tab that is not in sight draws none
			setTimeout(() => (fresh = false));
		},
		back(x) {
			const now = document.activeElement;
			if (held?.contains(x) && (!now || now === document.body || now === group)) x.focus({ preventScroll: true });
		},
		leave(chip) {
			// With the whole group on its way out, as when its screen changes, they do not keep it
			if (group?.inert) return { duration: 0 };
			goOn(chip);
			if (fresh || still()) return { duration: 0 };
			return { duration: milliseconds(token(chip, '--motion-fast')), easing: easing(token(chip, '--ease-in')), css: (seen) => `opacity:${seen}` };
		},
		left() {
			if (!group) return;
			if (fresh || still()) return queueMicrotask(show);
			const was = new Map(drawn().map((one) => [one, one.getBoundingClientRect()]));
			queueMicrotask(() => close(was));
		}
	});

	/** It leaves with nothing of its own: this is what tells its chips that all of it goes. */
	const whole = () => ({ duration: 0 });
</script>

<svelte:document onfocusin={focusin} onpointerdown={pointerdown} />

<section bind:this={group} class={['t-chips', scroll && 't-chips--scroll']} role="group" aria-label={label} onfocusout={focusout} onblur={() => group!.removeAttribute('tabindex')} out:whole|global>
	{@render children()}
</section>
