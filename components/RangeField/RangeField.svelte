<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface Props {
		start?: string;
		end?: string;
		startLabel: string;
		endLabel: string;
		/** The word between the two fields, e.g. "to". */
		separator: string;
		/** What is wrong, said by the product: the end goes before the start. */
		error: string;
		/** The product sets it when the form is sent, so the error shows even if the second field was never left. */
		submitted?: boolean;
		/** What is wrong for a reason only the product knows, such as two shifts that overlap. While it is set, both fields are red and it is the message under them, over `error`. */
		invalid?: string;
		/** The name the start is sent with in its form, also without JavaScript. */
		startName?: string;
		/** The name the end is sent with in its form, also without JavaScript. */
		endName?: string;
		type?: HTMLInputAttributes['type'];
		/** Optional icon drawn inside both fields. */
		icon?: Snippet;
	}

	let {
		start = $bindable(''),
		end = $bindable(''),
		startLabel,
		endLabel,
		separator,
		error,
		submitted = false,
		invalid,
		startName,
		endName,
		type = 'text',
		icon
	}: Props = $props();

	const uid = $props.id();
	const CANCEL =
		'm336-280 144-144 144 144 56-56-144-144 144-144-56-56-144 144-144-144-56 56 144 144-144 144 56 56ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z';

	let left = $state(false);

	/** Numbers compare as numbers; everything else (times, ISO dates) compares as text. */
	function after(a: string, b: string) {
		const x = Number(a);
		const y = Number(b);
		return Number.isNaN(x) || Number.isNaN(y) ? a > b : x > y;
	}

	// Only an end before the start is wrong: an end equal to the start is a range of one day or one amount, and any other rule is the product's
	const wrong = $derived(!!start && !!end && after(start, end));
	const shown = $derived(!!invalid || (wrong && (left || submitted)));
	const message = $derived(invalid || error);
</script>

<div class="t-range">
	{#each [0, 1] as i (i)}
		{#if i === 1}<span>{separator}</span>{/if}
		<div class="t-affix">
			{@render icon?.()}
			{#if i === 0}
				<input
					class="t-input"
					class:is-error={shown}
					{type}
					name={startName}
					bind:value={start}
					aria-label={startLabel}
					aria-invalid={shown ? 'true' : undefined}
					aria-describedby={shown ? `${uid}-error` : undefined}
				/>
			{:else}
				<input
					class="t-input"
					class:is-error={shown}
					{type}
					name={endName}
					bind:value={end}
					aria-label={endLabel}
					aria-invalid={shown ? 'true' : undefined}
					aria-describedby={shown ? `${uid}-error` : undefined}
					onblur={() => (left = true)}
				/>
			{/if}
		</div>
	{/each}
</div>
{#if shown}
	<span class="t-help t-help--error" id="{uid}-error">
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CANCEL} /></svg>{message}
	</span>
{/if}
