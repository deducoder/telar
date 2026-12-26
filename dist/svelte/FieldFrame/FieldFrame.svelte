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
	import { takeBox } from '../shared/range-box';
	import { STATUS_SYMBOLS, symbolMarkup, type Status } from '../shared/status';

	interface Props {
		/** The name of the field. Without it the product writes its own around the piece; an empty one still draws its field. */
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
		/** What it is doing while it checks what was written. */
		checking?: string;
		/** What it found when it checked, and the person could not know. */
		success?: string;
		children: Snippet<[Framed]>;
	}

	let { label, for: field, optional, help, count, error, checking, success, children }: Props = $props();

	const uid = $props.id();
	/** In a box of a range, the range says what this frame would. */
	const box = takeBox();
	$effect(() => box?.tell(error));
	const ANSWERS: Record<Answer, { status: Status; tone: string }> = {
		error: { status: 'failed', tone: 't-help--error' },
		checking: { status: 'running', tone: 't-help--info' },
		success: { status: 'done', tone: 't-help--success' }
	};

	// What was checked is no longer what is written: the success goes until the product checks again or says another one
	let stale = $state(false);
	$effect.pre(() => {
		void checking;
		void success;
		stale = false;
	});
	/** The control tells it that its value was changed by the person. */
	export function typed() {
		stale = true;
	}

	const answer = $derived<Answer | undefined>(error || box?.wrong ? 'error' : checking ? 'checking' : success && !stale ? 'success' : undefined);
	/** What the field says under it: its answer goes in the place of the help. */
	const says = $derived(answer && !(answer === 'error' && error === true) ? { text: { error, checking, success }[answer], ...ANSWERS[answer] } : undefined);
	const describedby = $derived(box ? box.describedby : [(says || help) && `${uid}-says`, count && `${uid}-count`].filter(Boolean).join(' ') || undefined);
</script>

{#snippet name()}{label}{#if optional}{' '}<span class="t-label-opt">({optional})</span>{/if}{/snippet}

{#snippet body()}
	{@render children({ answer, labelledby: label ? `${uid}-label` : undefined, describedby })}
	<div class="t-field-foot">
		<div role="status" id="{uid}-says">{#if says}<span class="t-help {says.tone}"><svg class={['t-ico', answer === 'checking' && 't-ico--running']} viewBox={STATUS_SYMBOLS[says.status].viewBox} aria-hidden="true">{@html symbolMarkup(says.status)}</svg>{says.text}</span>{:else if help}<span class="t-help">{help}</span>{/if}</div>
		{#if count}<span class="t-help" id="{uid}-count">{count}</span>{/if}
	</div>
{/snippet}

{#if box}
	{#if field}<label class="t-label t-vh" id="{uid}-label" for={field}>{label}</label>{:else}<span class="t-vh" id="{uid}-label">{label}</span>{/if}
	{@render children({ answer, labelledby: `${uid}-label`, describedby })}
{:else if label !== undefined}
	<div class="t-field">
		{#if field}<label class="t-label" id="{uid}-label" for={field}>{@render name()}</label>{:else}<span class="t-label" id="{uid}-label">{@render name()}</span>{/if}
		{@render body()}
	</div>
{:else}
	{@render body()}
{/if}
