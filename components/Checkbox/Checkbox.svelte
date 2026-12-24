<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import FieldFrame from '../FieldFrame/FieldFrame.svelte';
	import { onForm } from '../shared/form';
	import { onLeft } from '../shared/leave';

	interface Props extends Omit<HTMLInputAttributes, 'checked' | 'type' | 'class' | 'children'> {
		label: string;
		/** A second line under the name: what it does, or why it cannot be touched. */
		detail?: string;
		checked?: boolean;
		disabled?: boolean;
		help?: string;
		/** What is wrong, in the words of the product. It shows after leaving the checkbox or when its form is sent. */
		error?: string;
		/** The product sets it when the form is sent, so the error shows even if nobody touched the checkbox. */
		submitted?: boolean;
		/** The text of the line when it has links, in place of `label`, which a screen reader hears. */
		children?: Snippet;
	}

	let { label, detail, checked = $bindable(false), disabled = false, help, error, submitted = false, children: text, ...rest }: Props = $props();

	let box = $state<HTMLInputElement>();
	/** The checkbox was left, or its form was sent. */
	let left = $state(false);
	const check = () => (left = true);
	const wrong = $derived(left || submitted ? error : undefined);

	/** Leaving the checkbox says what is wrong, once nobody is pressing. */
	let leaving: ReturnType<typeof onLeft> | undefined;
	$effect(() => {
		if (!box) return;
		const mine = (leaving = onLeft(box, check));
		return () => mine.stop();
	});
	$effect(() =>
		onForm(box, {
			sent: check,
			reset() {
				leaving?.forget();
				left = false;
			}
		})
	);
</script>

<div class="t-field">
	<FieldFrame {help} error={wrong}>
		{#snippet children({ answer, describedby })}
			<label class="t-checkline" class:is-off={disabled}>
				<input
					aria-label={text ? [label, detail].filter(Boolean).join(' ') : undefined}
					{...rest}
					type="checkbox"
					class="t-check"
					{disabled}
					bind:this={box}
					bind:checked
					aria-invalid={answer === 'error' ? 'true' : rest['aria-invalid']}
					aria-describedby={[describedby, rest['aria-describedby']].filter(Boolean).join(' ') || undefined}
					onblur={(event) => {
						leaving?.left();
						rest.onblur?.(event);
					}}
					oninvalid={(event) => {
						check();
						rest.oninvalid?.(event);
					}}
				/>
				<span>{#if text}{@render text()}{:else}{label}{/if}{#if detail}{' '}<small>{detail}</small>{/if}</span>
			</label>
		{/snippet}
	</FieldFrame>
</div>
