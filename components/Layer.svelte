<script module lang="ts">
	let locks = 0;
	let saved = '';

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

	interface Props {
		open?: boolean;
		onclose?: () => void;
		role?: 'dialog' | 'alertdialog';
		label?: string;
		class?: string;
		children: Snippet;
	}

	let {
		open = $bindable(false),
		onclose,
		role = 'dialog',
		label,
		class: className = '',
		children
	}: Props = $props();

	let panel = $state<HTMLElement>();

	function close() {
		open = false;
		onclose?.();
	}

	function focusables(): HTMLElement[] {
		return panel ? Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)) : [];
	}

	function onkeydown(event: KeyboardEvent) {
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
		tick().then(() => (focusables()[0] ?? panel)?.focus());
		document.addEventListener('keydown', onkeydown);
		return () => {
			document.removeEventListener('keydown', onkeydown);
			unlock();
			tick().then(() => opener?.focus());
		};
	});
</script>

{#if open}
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div class="t-veil" onclick={close}></div>
	<div
		bind:this={panel}
		class={className}
		{role}
		aria-modal="true"
		aria-label={label}
		tabindex="-1"
	>
		{@render children()}
	</div>
{/if}
