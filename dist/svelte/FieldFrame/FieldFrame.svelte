<script module lang="ts">
	/** What a field answers, in the order that wins. */
	export type Answer = 'error' | 'checking' | 'success';

	/** What the frame tells the control it holds. */
	export interface Framed {
		/** What the field answers now: the control draws its border and says it is invalid. */
		answer?: Answer;
		/** The id of the name, for a control that is not a field of the browser. */
		labelledby?: string;
		/** The ids of what the frame says under the control; none while it says nothing. */
		describedby?: string;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import '../shared/hold.js';
	import { STATUS_SYMBOLS, symbolMarkup, type Status } from '../shared/status';

	interface Props {
		/** The name of the field. Without it the product writes its own around the piece. */
		label?: string;
		/** The id of the field of the browser that the name is for. Without it the name is only text, and names its control by its id. */
		for?: string;
		/** That it can be left empty, in the words of the product. */
		optional?: string;
		help?: string;
		/** How many characters it has, in the words of the product. */
		count?: string;
		/** What is wrong, in the words of the product. With `true` the control only draws its border, and the product says it. */
		error?: string | boolean;
		children: Snippet<[Framed]>;
	}

	let { label, for: field, optional, help, count, error, children }: Props = $props();

	const uid = $props.id();
	const answer = $derived<Answer | undefined>(error ? 'error' : undefined);
	/** What the field says under it: its answer goes in the place of the help. */
	const says = $derived(answer === 'error' && error !== true ? { text: error as string, status: 'failed' as Status, tone: 't-help--error' } : undefined);
	const describedby = $derived([(says || help) && `${uid}-says`, count && `${uid}-count`].filter(Boolean).join(' ') || undefined);
</script>

{#snippet name()}{label}{#if optional}{' '}<span class="t-label-opt">({optional})</span>{/if}{/snippet}

{#snippet body()}
	{@render children({ answer, labelledby: label ? `${uid}-label` : undefined, describedby })}
	<div class="t-field-foot">
		<div role="status" id="{uid}-says">{#if says}<span class="t-help {says.tone}"><svg class="t-ico" viewBox={STATUS_SYMBOLS[says.status].viewBox} aria-hidden="true">{@html symbolMarkup(says.status)}</svg>{says.text}</span>{:else if help}<span class="t-help">{help}</span>{/if}</div>
		{#if count}<span class="t-help" id="{uid}-count">{count}</span>{/if}
	</div>
{/snippet}

{#if label}
	<div class="t-field">
		{#if field}<label class="t-label" id="{uid}-label" for={field}>{@render name()}</label>{:else}<span class="t-label" id="{uid}-label">{@render name()}</span>{/if}
		{@render body()}
	</div>
{:else}
	{@render body()}
{/if}
