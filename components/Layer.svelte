<script module lang="ts">
	let locks = 0;
	let saved = '';
	const stack: symbol[] = [];

	function lock() {
		if (locks++ === 0) {
			saved = document.body.style.overflow;
			document.body.style.overflow = 'hidden';
		}
	}

	function unlock() {
		if (--locks === 0) document.body.style.overflow = saved;
	}

	const FOCUSABLE =
		'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { tick } from 'svelte';
	import { easing, milliseconds, token } from './motion';

	interface Props {
		open?: boolean;
		onclose?: () => void;
		role?: 'dialog' | 'alertdialog';
		label?: string;
		labelledby?: string;
		describedby?: string;
		class?: string;
		style?: string;
		/** Return `false` to keep the layer open when someone tries to close it. */
		beforeclose?: () => boolean;
		from?: 'right';
		/**
		 * `sheet` rises from below on a phone and fades up on desktop, as 05b Sheets sets it; `panel` always fades up,
		 * as a dialog does. Without it the layer just appears.
		 */
		motion?: 'sheet' | 'panel';
		children: Snippet;
	}

	let {
		open = $bindable(false),
		onclose,
		role = 'dialog',
		label,
		labelledby,
		describedby,
		class: className = '',
		style,
		beforeclose,
		from,
		motion,
		children
	}: Props = $props();

	let panel = $state<HTMLElement>();
	const id = Symbol('layer');
	let depth = $state(0);

	type Part = 'veil' | 'panel';

	// Less motion is 120 ms in 12 Motion and in the stylesheet's own rule for CSS transitions; it has no token.
	const CALM = 120;

	// The Movement table of 05b Sheets, with its values read from the motion tokens of the page.
	// On a phone a sheet rises from below (400 slide) and goes back down (200 base); a section enters from the
	// right and leaves the same way, and its veil does not move. On desktop, and for a dialog always, the panel
	// fades in while it rises 8 (200 base) and fades out (150 fast). Less motion is a fade of 120.
	function play(node: Element, part: Part, entering: boolean) {
		if (!motion && !from) return { duration: 0 };
		const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
		const wide = window.matchMedia?.('(min-width: 1024px)').matches;
		if (part === 'veil' && from) return { duration: 0 };
		const rises = !from && (motion === 'panel' || wide);
		const name = from ? 'slide' : rises ? (entering ? 'base' : 'fast') : entering ? 'slide' : 'base';
		const duration = calm ? CALM : milliseconds(token(node, `--motion-${name}`));
		const curve = easing(token(node, !from && !rises && !entering ? '--ease-fold' : '--ease-out'));
		if (calm || part === 'veil' || (rises && !entering)) {
			return { duration, easing: curve, css: (t: number) => `opacity:${t}` };
		}
		// The panel keeps the transform it rests in (a centered one has translate(-50%, -50%)).
		const resting = getComputedStyle(node).transform;
		const base = resting && resting !== 'none' ? ` ${resting}` : '';
		if (rises) {
			return { duration, easing: curve, css: (t: number, u: number) => `opacity:${t};transform:translateY(${u * 8}px)${base}` };
		}
		const axis = from ? 'X' : 'Y';
		return { duration, easing: curve, css: (_: number, u: number) => `transform:translate${axis}(${u * 100}%)${base}` };
	}

	const enter = (node: Element) => play(node, 'panel', true);
	const leave = (node: Element) => play(node, 'panel', false);
	const veilIn = (node: Element) => play(node, 'veil', true);
	const veilOut = (node: Element) => play(node, 'veil', false);

	function close() {
		if (beforeclose && beforeclose() === false) return;
		open = false;
		onclose?.();
	}

	function focusables(): HTMLElement[] {
		return panel ? Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)) : [];
	}

	function onkeydown(event: KeyboardEvent) {
		if (stack[stack.length - 1] !== id) return;
		if (event.key === 'Escape') {
			event.preventDefault();
			close();
			return;
		}
		if (event.key !== 'Tab') return;
		const items = focusables();
		if (items.length === 0) {
			event.preventDefault();
			panel?.focus();
			return;
		}
		const first = items[0];
		const last = items[items.length - 1];
		const active = document.activeElement;
		if (event.shiftKey && (active === first || active === panel)) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && active === last) {
			event.preventDefault();
			first.focus();
		} else if (!panel?.contains(active)) {
			event.preventDefault();
			first.focus();
		}
	}

	$effect(() => {
		if (!open) return;
		const opener = document.activeElement as HTMLElement | null;
		lock();
		stack.push(id);
		depth = stack.length;
		tick().then(() => (panel?.querySelector<HTMLElement>('[data-initial]') ?? focusables()[0] ?? panel)?.focus());
		document.addEventListener('keydown', onkeydown);
		return () => {
			document.removeEventListener('keydown', onkeydown);
			stack.splice(stack.indexOf(id), 1);
			unlock();
			tick().then(() => opener?.focus());
		};
	});
</script>

{#if open}
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div class="t-veil" style:position="fixed" style:z-index={depth * 2} in:veilIn out:veilOut onclick={close}></div>
	<div
		bind:this={panel}
		class={className}
		in:enter
		out:leave
		data-from={from}
		{role}
		aria-modal="true"
		aria-label={label}
		aria-labelledby={labelledby}
		aria-describedby={describedby}
		{style}
		style:position="fixed"
		style:z-index={depth * 2 + 1}
		tabindex="-1"
	>
		{@render children()}
	</div>
{/if}
