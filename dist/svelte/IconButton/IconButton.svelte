<script lang="ts">
	import '../shared/hold.js';
	import { tipOf } from '../Tooltip/Tooltip.svelte';
	import { createTip, heldBy } from '../shared/tip.svelte';
	import { createWait } from '../shared/wait.svelte';
	import { on } from 'svelte/events';
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLButtonAttributes, 'class' | 'disabled' | 'children' | 'aria-label'>, Pick<HTMLAnchorAttributes, 'target' | 'rel' | 'download'> {
		/** What the button does: the name a screen reader hears and the text that appears next to it. */
		label: string;
		/** `tonal` is the plain one, `text` the one with nothing behind it and `float` the one that goes over the content. */
		variant?: 'primary' | 'tonal' | 'secondary' | 'text' | 'float';
		/** It removes something: in the color of danger. */
		danger?: boolean;
		/** 48 instead of 44, as a field or a button with text beside it; 40 on a computer. */
		large?: boolean;
		/** 40 instead of 44, and 32 on a computer. It wins over `large`. */
		small?: boolean;
		/** The action is waiting on the server: taps are ignored at once and, past 300 ms, the button shows it. */
		busy?: boolean;
		/** It cannot be used: it does not answer, also when it has `href`, and the keyboard goes past it. */
		disabled?: boolean;
		/** Leads to another page: a link (`<a>`), which works without JavaScript. */
		href?: string;
		/** The icon. */
		children: Snippet;
	}

	let { label, variant = 'tonal', danger = false, large = false, small = false, busy, disabled = false, href, target, rel, download, type = 'button', onclick, children, ...rest }: Props = $props();

	const LOOK = { primary: 't-iconbtn--primary', tonal: undefined, secondary: 't-iconbtn--secondary', text: 't-iconbtn--plain', float: 't-iconbtn--float' };

	// Off wins over waiting: one that is disabled does not show its wait nor say it is busy
	const wait = createWait(() => busy && !disabled);
	// One that can wait has the place of its ring from the start, so the icon of the product is never made again
	const waits = $derived(busy !== undefined);

	let button = $state<HTMLElement>();
	// As the control of a `Tooltip` it leaves the text to it. Anywhere else inside one it shows its own name
	const around = heldBy({ at: () => button, says: () => label });
	const other = $derived(!!around && around.control !== undefined && around.control !== button);
	const tip = createTip(() => button, { loose: !!around, can: () => !around || around.first() !== button });

	// With nothing around it in a `Tooltip`: what arranges the button sees the same as with no text
	$effect(() => {
		if (!other || !button) return;
		const one = button;
		const heard = [on(one, 'pointerenter', tip.enter), on(one, 'pointerleave', tip.leave), on(one, 'pointerdown', tip.down), on(one, 'pointerup', tip.release), on(one, 'pointercancel', tip.release), on(one, 'focus', () => tip.focus(one)), on(one, 'blur', tip.hide)];
		return () => {
			for (const off of heard) off();
			tip.hide();
		};
	});

	const common = $derived({
		...rest,
		class: ['t-iconbtn', LOOK[variant], danger && 't-iconbtn--danger', small ? 't-iconbtn--small' : large && 't-iconbtn--large', wait.shown && 'is-busy'],
		'aria-label': label,
		'aria-busy': wait.shown ? ('true' as const) : undefined,
		'aria-disabled': wait.waiting ? ('true' as const) : rest['aria-disabled'],
		onclick: (event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }) => {
			// It does not go to its address nor send its form while it waits
			if (busy) return event.preventDefault();
			onclick?.(event);
		}
	});
</script>

{#snippet face()}
	{#if waits || wait.began}<span class="t-swap"><span class={[wait.shown && 'is-out']} style="display:grid">{@render children()}</span><span class={['t-spin', !wait.shown && 'is-out']} aria-hidden="true"></span></span>{:else}{@render children()}{/if}
{/snippet}

{#snippet drawn()}
	{#if href !== undefined && !disabled}
		<a bind:this={button} {...common as unknown as HTMLAnchorAttributes} {href} {target} {rel} {download}>{@render face()}</a>
	{:else}
		<button bind:this={button} {@attach wait.follow} {...common} {type} {disabled}>{@render face()}</button>
	{/if}
{/snippet}

{#if around}
	{@render drawn()}{#if other}<span class="t-tipped">{@render tipOf(tip, label)}</span>{/if}
{:else}
	<!-- What shows the name is around the button, so it also answers for one that is disabled or waits, which hear no pointer -->
	<span
		class="t-tipwrap"
		onpointerenter={tip.enter}
		onpointerleave={tip.leave}
		onpointerdown={tip.down}
		onpointerup={tip.release}
		onpointercancel={tip.release}
		onfocusin={() => tip.focus(button!)}
		onfocusout={tip.hide}
	>
		{@render drawn()}
		{@render tipOf(tip, label)}
	</span>
{/if}
