<script module lang="ts">
	const INFO =
		'M440-280h80v-240h-80v240Zm68.5-331.5Q520-623 520-640t-11.5-28.5Q497-680 480-680t-28.5 11.5Q440-657 440-640t11.5 28.5Q463-600 480-600t28.5-11.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z';
	const CHEVRON = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';
	import '../shared/hold.js';
	import { createWait } from '../shared/wait.svelte';
	import { STATUS_SYMBOLS, TONE_STATUS, symbolMarkup } from '../shared/status';

	interface Props {
		/** `info`, `success`, `warning` or `danger`: its tone and its icon. success, warning and danger carry the symbol of the badge of done, attention and failed. */
		tone: 'info' | 'success' | 'warning' | 'danger';
		/** What happened, in its title line. */
		title?: string;
		/** What to do, under the title. Or its children, for text with emphasis. */
		text?: string;
		children?: Snippet;
		/** An action that goes to another page: the notice is a link. */
		href?: string;
		/** Where the link opens. With `_blank` the other page gets no hold of this one, nor its address. */
		target?: HTMLAnchorAttributes['target'];
		/** An action that does something in the page, like asking for a permission: the notice is a button. With `href` the notice stays a link, and this is told that it was used before it goes its way. */
		onactivate?: () => void;
		/** The action of the button is waiting: a touch does nothing from the first instant and, past 300 ms, the notice shows it. It keeps its color and the focus. */
		busy?: boolean;
		/** What it waits for ("Activando…"), in the place of its text while it waits; without it the text stays and only the symbol turns. The notice keeps room for it from the start: it goes always, not only while busy. */
		busyLabel?: string;
		/** The action of the button cannot be used now. It wins over `busy`. */
		disabled?: boolean;
	}

	let { tone, title, text, children, href, target, onactivate, busy, busyLabel, disabled = false }: Props = $props();

	const button = $derived(href === undefined && onactivate !== undefined);
	const waiting = $derived(button && !!busy && !disabled);
	const wait = createWait(() => waiting);
	// One that can wait has the places of its wait from the start, so what the product put in it is never made again
	const waits = $derived(button && (busy !== undefined || !!busyLabel || wait.began));
	const action = $derived(href !== undefined || onactivate !== undefined);
	const classes = $derived(['t-notice', `t-notice--${tone}`, action && 't-notice--action', wait.shown && 'is-busy']);
</script>

{#snippet symbol()}
	{#if tone === 'info'}<svg class={['t-ico', wait.shown && 'is-out']} viewBox="0 -960 960 960" aria-hidden="true"><path d={INFO} /></svg>{:else}<svg class={['t-ico', wait.shown && 'is-out']} viewBox={STATUS_SYMBOLS[TONE_STATUS[tone]].viewBox} aria-hidden="true">{@html symbolMarkup(TONE_STATUS[tone])}</svg>{/if}
{/snippet}

{#snippet says()}{#if children}{@render children()}{:else if text}{text}{/if}{/snippet}

<!-- Its text and the one of its wait share one place, as tall as the taller of the two, so nothing moves when it waits. The second is
     written only while it shows; until then the stylesheet draws it, out of sight, to keep its room -->
{#snippet body()}
	{#if waits}<span class="t-swap">{@render symbol()}<svg class={['t-ico t-ico--running', !wait.shown && 'is-out']} viewBox={STATUS_SYMBOLS.running.viewBox} aria-hidden="true">{@html symbolMarkup('running')}</svg></span>{:else}{@render symbol()}{/if}
	<span>{#if title}<b>{title}</b>{/if}{#if waits && busyLabel}<span class="t-notice-faces"><span aria-hidden={wait.shown ? 'true' : undefined}>{@render says()}</span><span data-word={busyLabel} aria-hidden={wait.shown ? undefined : 'true'}>{wait.shown ? busyLabel : ''}</span></span>{:else}{@render says()}{/if}</span>
	{#if action}<span class="chev"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg></span>{/if}
{/snippet}

{#if href !== undefined}
	<a class={classes} {href} {target} rel={target === '_blank' ? 'noopener noreferrer' : undefined} onclick={() => onactivate?.()}>{@render body()}</a>
{:else if onactivate}
	<button type="button" class={classes} {disabled} aria-disabled={waiting || undefined} aria-busy={wait.shown || undefined} onclick={() => busy || onactivate()}>{@render body()}</button>
{:else}
	<div class={classes} role={tone === 'danger' ? 'alert' : 'status'}>{@render body()}</div>
{/if}
