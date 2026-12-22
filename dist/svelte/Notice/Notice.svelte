<script module lang="ts">
	const INFO =
		'M440-280h80v-240h-80v240Zm68.5-331.5Q520-623 520-640t-11.5-28.5Q497-680 480-680t-28.5 11.5Q440-657 440-640t11.5 28.5Q463-600 480-600t28.5-11.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z';
	const CHEVRON = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';
	const STATUS_OF = { ok: 'done', warning: 'attention', error: 'failed' } as const;
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';
	import '../shared/hold.js';
	import { STATUS_SYMBOLS, symbolMarkup } from '../shared/status';

	interface Props {
		/** `info`, `ok`, `warning` or `error`: its tone and its icon. ok, warning and error carry the symbol of the badge of that state. */
		tone: 'info' | 'ok' | 'warning' | 'error';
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
		/** While the action of the button waits: it is seen at half with the wait cursor and a touch does nothing, but it keeps the focus (`aria-disabled`, not `disabled`). */
		busy?: boolean;
		/** The action of the button cannot be used now. */
		disabled?: boolean;
	}

	let { tone, title, text, children, href, target, onactivate, busy = false, disabled = false }: Props = $props();

	const action = $derived(href !== undefined || onactivate !== undefined);
	const classes = $derived(['t-notice', `t-notice--${tone}`, action && 't-notice--action']);
</script>

{#snippet body()}
	{#if tone === 'info'}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={INFO} /></svg>{:else}<svg class="t-ico" viewBox={STATUS_SYMBOLS[STATUS_OF[tone]].viewBox} aria-hidden="true">{@html symbolMarkup(STATUS_OF[tone])}</svg>{/if}
	<span>{#if title}<b>{title}</b>{/if}{#if children}{@render children()}{:else if text}{text}{/if}</span>
	{#if action}<span class="chev"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg></span>{/if}
{/snippet}

{#if href !== undefined}
	<a class={classes} {href} {target} rel={target === '_blank' ? 'noopener noreferrer' : undefined} onclick={() => onactivate?.()}>{@render body()}</a>
{:else if onactivate}
	<button type="button" class={classes} {disabled} aria-disabled={busy || undefined} aria-busy={busy || undefined} onclick={() => busy || onactivate()}>{@render body()}</button>
{:else}
	<div class={classes} role={tone === 'error' ? 'alert' : 'status'}>{@render body()}</div>
{/if}
