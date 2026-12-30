<script lang="ts" module>
	export { faces };
</script>

<script lang="ts">
	import '../shared/hold.js';
	import { createWait, type Wait } from '../shared/wait.svelte';
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLButtonAttributes, 'class' | 'disabled' | 'children'> {
		variant?: 'primary' | 'tonal' | 'secondary' | 'destructive' | 'text';
		/** A text button that removes something: in the color of danger. Only with `variant="text"`; the filled one is `destructive`. */
		danger?: boolean;
		block?: boolean;
		small?: boolean;
		/** The action is waiting on the server: taps are ignored at once and, past 300 ms, the button shows it. */
		busy?: boolean;
		/** The verb in gerund ("Guardando") the label becomes while busy; without it the label stays. The button keeps room for it from the start: it goes always, not only while busy. */
		busyLabel?: string;
		/** It cannot be used: it does not answer, and the keyboard goes past it. A wait is `busy`, which keeps the focus. */
		disabled?: boolean;
		/** Why it cannot be used, under it while it is disabled. Only for a button at full width (`block`). */
		disabledReason?: string;
		children: Snippet;
	}

	let { variant = 'primary', danger = false, block = false, small = false, busy, busyLabel, disabled = false, disabledReason, type = 'button', onclick, children, 'aria-describedby': described, ...rest }: Props = $props();

	const uid = $props.id();
	const reason = $derived(disabled && block ? disabledReason : undefined);
	$effect(() => {
		if (!disabledReason || block) return;
		if ((import.meta as { env?: { DEV?: boolean } }).env?.DEV) console.warn('Button: `disabledReason` needs `block`; the reason of a button that is not at full width is not shown.');
	});

	// Off wins over waiting: one that is disabled does not show its wait nor say it is busy
	const wait = createWait(() => busy && !disabled);
	// One that can wait has room for its wait from the start, so what the product put in it is never made again
	const waits = $derived(busy !== undefined || !!busyLabel);
</script>

<!-- What a button says and its wait, in the same place: it is as wide as the wider of the two from the start, so nothing moves when it waits.
     The word of the wait is written only while it shows; until then the stylesheet draws it, out of sight, to keep its room -->
{#snippet faces(label: Snippet, wait: Wait, waits: boolean, busyLabel?: string)}
	{#if waits || wait.began}<span class="t-btn-faces" {@attach wait.attach}><span aria-hidden={wait.shown ? 'true' : undefined}>{@render label()}</span><span class={['t-btn-wait', !busyLabel && 't-btn-wait--same']} aria-hidden={wait.shown ? undefined : 'true'}><span class="t-spin" aria-hidden="true"></span>{#if busyLabel}<span data-word={busyLabel}>{wait.shown ? busyLabel : ''}</span>{:else if wait.drawn}<span data-copy {@attach wait.copy}></span>{/if}</span></span>{:else}{@render label()}{/if}
{/snippet}

{#snippet button()}
	<button
		{@attach wait.follow}
		{...rest}
		{type}
		{disabled}
		class={['t-btn', `t-btn--${variant}`, variant === 'text' && danger && 't-btn--danger', block && 't-btn--block', small && 't-btn--small', wait.shown && 'is-busy']}
		aria-describedby={reason ? [described, `${uid}-why`].filter(Boolean).join(' ') : described}
		aria-busy={wait.shown ? 'true' : undefined}
		aria-disabled={wait.waiting ? 'true' : undefined}
		onclick={(event) => {
			// A button that sends its form does not send it again
			if (busy) return event.preventDefault();
			onclick?.(event);
		}}
	>
		{@render faces(children, wait, waits, busyLabel)}
	</button>
{/snippet}

{#if reason}
	<div class="t-btn-reason">{@render button()}<span class="t-help" id="{uid}-why">{reason}</span></div>
{:else}
	{@render button()}
{/if}
