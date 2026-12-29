<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import { isRow } from '../shared/in-list';

	interface Props {
		/** The name of the row. */
		label: string;
		/** A second line, smaller. */
		detail?: string;
		/** What it says at its end: the data, or what was already chosen. */
		value?: string;
		/** Where it leads: the whole row is a link, with its arrow. */
		href?: string;
		/** What it opens, as a sheet: the whole row is a button, with its arrow. */
		onclick?: (event: MouseEvent) => void;
		/** It is seen and cannot be touched. Only for a row that opens something. */
		disabled?: boolean;
		/** Before the name, what helps to know the row: a symbol or an `Avatar`. */
		start?: Snippet;
		/** At its end, how it is: a `Badge`. In a row that opens nothing, also a loose `Select` or a button. */
		end?: Snippet;
	}

	let { label, detail, value, href, onclick, disabled = false, start, end }: Props = $props();

	// It is the row: what the product puts in it is not another one
	isRow();
	const GO = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';
</script>

{#snippet arrow()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={GO} /></svg>{/snippet}

{#snippet says()}
	{#if start}<span class="t-list-start">{@render start()}</span>{/if}
	<span class="t-list-text"><span>{label}</span>{#if detail}{' '}<small>{detail}</small>{/if}</span>
	{#if value}{' '}<span class="t-list-value">{value}</span>{/if}
	{#if end}{' '}{@render end()}{/if}
{/snippet}

<li>
	{#if href !== undefined}
		<!-- With no address the browser does not follow it, nor stops in it with the keyboard -->
		<a class={['t-dl-row', disabled && 'is-off']} href={disabled ? undefined : href} role={disabled ? 'link' : undefined} aria-disabled={disabled ? 'true' : undefined} onclick={disabled ? undefined : onclick}>{@render says()}{@render arrow()}</a>
	{:else if onclick}
		<button type="button" class={['t-dl-row', disabled && 'is-off']} {disabled} {onclick}>{@render says()}{@render arrow()}</button>
	{:else}
		<div class="t-dl-row">{@render says()}</div>
	{/if}
</li>
