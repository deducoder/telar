<script lang="ts">
	import { fly } from 'svelte/transition';
	import { MediaQuery } from 'svelte/reactivity';
	import { easing, milliseconds, token } from './motion';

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

	const ICONS = {
		ok: 'm424-296 282-282-56-56-226 226-114-114-56 56 170 170Zm56 216q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z',
		info: 'M440-280h80v-240h-80v240Zm68.5-331.5Q520-623 520-640t-11.5-28.5Q497-680 480-680t-28.5 11.5Q440-657 440-640t11.5 28.5Q463-600 480-600t28.5-11.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z',
		error: 'm336-280 144-144 144 144 56-56-144-144 144-144-56-56-144 144-144-144-56 56 144 144-144 144 56 56ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z'
	} as const;

	const wide = new MediaQuery('min-width: 1024px');
	const calm = new MediaQuery('prefers-reduced-motion: reduce');

	// It leaves fading in 200 base with --ease-in (12 Motion): it starts slowly and accelerates. Less motion is 120.
	function leave(node: Element) {
		const duration = calm.current ? 120 : milliseconds(token(node, '--motion-base'));
		return { duration, easing: easing(token(node, '--ease-in')), css: (t: number) => `opacity:${t}` };
	}

	let remaining = 0;
	let startedAt = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;

	function dismiss(id: Message['id']) {
		clearTimeout(timer);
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

	function press(event: PointerEvent) {
		if (event.pointerType !== 'touch') return;
		held = true;
		pause();
	}

	function lift(event: PointerEvent) {
		if (!held) return;
		held = false;
		// The focus may still be on Deshacer, and that pauses it too.
		if ((event.currentTarget as Element).matches(':focus-within')) return;
		resumeAfterHand();
	}

	// A touch also makes the pointer enter and leave: that is the finger, not a pointer resting over the toast.
	const rest = (action: () => void) => (event: PointerEvent) => event.pointerType !== 'touch' && action();

	$effect(() => {
		if (!toast) return;
		const id = toast.id;
		remaining = toast.undoLabel ? 6000 : 4000;
		run(id);
		return () => {
			clearTimeout(timer);
			timer = undefined;
			held = false;
		};
	});

	const place = $derived(
		wide.current
			? 'position:fixed;left:50%;transform:translateX(-50%);top:calc(16px + env(safe-area-inset-top,0px));width:calc(100% - 32px);max-width:432px'
			: 'position:fixed;left:16px;right:16px;top:calc(16px + env(safe-area-inset-top,0px))'
	);
</script>

{#if toast}
	{#key toast.id}
		<div
			class="t-notice t-notice--{toast.tone} t-toast"
			class:is-held={held}
			role={toast.tone === 'error' ? 'alert' : 'status'}
			style={place}
			in:fly={{ y: -8, duration: calm.current ? 0 : 150 }}
			out:leave|global
			onpointerenter={rest(pause)}
			onpointerleave={rest(resume)}
			onpointerdown={press}
			onpointerup={lift}
			onpointercancel={lift}
			onfocusin={pause}
			onfocusout={resume}
		>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ICONS[toast.tone]} /></svg>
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
