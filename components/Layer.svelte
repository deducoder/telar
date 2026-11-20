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
	import { fly } from 'svelte/transition';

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
		children
	}: Props = $props();

	let panel = $state<HTMLElement>();
	const id = Symbol('layer');
	let depth = $state(0);

	function enter(node: Element) {
		const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
		return from === 'right' && !calm ? fly(node, { x: node.getBoundingClientRect().width || 360, duration: 250 }) : { duration: 0 };
	}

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
	<div class="t-veil" style:position="fixed" style:z-index={depth * 2} onclick={close}></div>
	<div
		bind:this={panel}
		class={className}
		in:enter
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
