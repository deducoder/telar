<script lang="ts">
	import '../shared/hold.js';
	import type { HTMLTextareaAttributes } from 'svelte/elements';
	import FieldFrame from '../FieldFrame/FieldFrame.svelte';
	import { onForm } from '../shared/form';
	import { onLeft } from '../shared/leave';

	interface Props extends Omit<HTMLTextareaAttributes, 'value' | 'class'> {
		value?: string;
		/** The name of the field. Without it the product writes its own around the piece. */
		label?: string;
		help?: string;
		/** That it can be left empty, in the words of the product: `opcional`. */
		optional?: string;
		/** How many characters it has, in the words of the product, from how many are written and its `maxlength`. */
		count?: (written: number, max: number | undefined) => string;
		/** What is wrong, in the words of the product. It shows after leaving the field or when its form is sent. */
		error?: string;
		/** What it is doing while the product checks what was written. */
		checking?: string;
		/** What the product found when it checked, only when the person could not know. It goes when the field is typed in again. */
		success?: string;
		/** The product sets it when the form is sent, so the error shows even if nobody touched the field. */
		submitted?: boolean;
	}

	let { value = $bindable(''), ...given }: Props = $props();
	const { label, help, optional, count, error, checking, success, submitted, ...rest } = $derived(given);
	/** It was written with a part of a field, whatever it says now: the text area is not drawn again when an answer arrives. */
	const framed = $derived(['label', 'help', 'optional', 'count', 'error', 'checking', 'success', 'submitted'].some((name) => name in given));

	const uid = $props.id();

	let area = $state<HTMLTextAreaElement>();
	let frame = $state<ReturnType<typeof FieldFrame>>();

	/** The field was left, or its form was sent. */
	let left = $state(false);
	const check = () => (left = true);
	$effect(() =>
		onForm(area, {
			sent: check,
			reset() {
				leaving?.forget();
				left = false;
			}
		})
	);
	/** Leaving the field says what is wrong, once nobody is pressing. */
	let leaving: ReturnType<typeof onLeft> | undefined;
	$effect(() => {
		if (!area) return;
		const mine = (leaving = onLeft(area, check));
		return () => mine.stop();
	});
	const wrong = $derived(left || submitted ? error : undefined);

	/** The stylesheet clamps the result between 104 and 240. */
	function fit() {
		if (!area) return;
		area.style.height = 'auto';
		area.style.height = area.value ? `${area.scrollHeight}px` : '';
	}

	$effect(() => {
		value;
		fit();
	});
</script>

{#if framed}
	<FieldFrame bind:this={frame} {label} for={rest.id ?? uid} {optional} {help} count={count?.(value.length, rest.maxlength ?? undefined)} error={wrong} {checking} {success}>
		{#snippet children({ answer, describedby })}
			<textarea
				bind:this={area}
				bind:value
				{...rest}
				id={rest.id ?? uid}
				class={['t-input t-area', answer === 'error' && 'is-error', answer === 'success' && 'is-ok']}
				aria-invalid={answer === 'error' ? 'true' : rest['aria-invalid']}
				aria-describedby={[describedby, rest['aria-describedby']].filter(Boolean).join(' ') || undefined}
				onblur={(event) => {
					leaving?.left();
					rest.onblur?.(event);
				}}
				onchange={(event) => {
					leaving?.left();
					rest.onchange?.(event);
				}}
				oninvalid={(event) => {
					check();
					rest.oninvalid?.(event);
				}}
				oninput={(event) => {
					frame?.typed();
					fit();
					rest.oninput?.(event);
				}}
			></textarea>
		{/snippet}
	</FieldFrame>
{:else}
	<textarea
		bind:this={area}
		bind:value
		class="t-input t-area"
		{...rest}
		oninput={(event) => {
			fit();
			rest.oninput?.(event);
		}}
	></textarea>
{/if}
