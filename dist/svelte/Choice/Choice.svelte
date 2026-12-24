<script lang="ts">
	import { flushSync, untrack } from 'svelte';
	import '../shared/hold.js';
	import FieldFrame from '../FieldFrame/FieldFrame.svelte';
	import { byKeyboard } from '../Layer/Layer.svelte';
	import { onForm } from '../shared/form';

	interface Option {
		value: string;
		label: string;
		/** A second line under the name: what the option does, or why it cannot be chosen. */
		detail?: string;
		disabled?: boolean;
	}

	interface Props {
		options: Option[];
		/** The value chosen; `null` while nothing is. It can start as `undefined`. */
		value?: string | null;
		/** The name of the group, over it. */
		label: string;
		help?: string;
		/** Sends what is chosen in a form, also without JavaScript. */
		name?: string;
		onchange?: (value: string) => void;
	}

	let { options, value = $bindable(), label, help, name, onchange }: Props = $props();

	const uid = $props.id();

	let group = $state<HTMLElement>();
	const inputs = () => [...(group?.querySelectorAll('input') ?? [])];

	/** The option the keyboard brought the focus to. Safari does not take the radio the arrows reach as `:focus-visible`, so its row would draw no ring: this marks it instead. */
	let keyed = $state<string>();

	const isChosen = (option: Option) => option.value === value;

	function choose(option: Option) {
		value = option.value;
		onchange?.(option.value);
	}

	/** What it came with: its form goes back to it when it is reset. */
	const initial = untrack(() => value);
	$effect(() => {
		// Its form is looked for from one of its options, which the product can change
		void options;
		return onForm(inputs()[0], {
			sent() {},
			reset() {
				value = initial;
				flushSync();
				// The browser has put its own marks, which the ones of the value can be equal to
				for (const input of inputs()) input.checked = input.value === value;
			}
		});
	});
</script>

<FieldFrame {label} {help}>
	{#snippet children({ labelledby, describedby })}
		<div class="t-group" role="radiogroup" aria-labelledby={labelledby} aria-describedby={describedby} bind:this={group}>
			{#each options as option (option.value)}
				<label class="t-line" class:is-off={option.disabled}>
					<span>{option.label}{#if option.detail}{' '}<small>{option.detail}</small>{/if}</span>
					<input
						type="radio"
						class={['t-radio', keyed === option.value && 'is-focus']}
						name={name ?? uid}
						value={option.value}
						checked={isChosen(option)}
						disabled={option.disabled}
						onchange={() => choose(option)}
						onfocus={() => (keyed = byKeyboard() ? option.value : undefined)}
						onblur={() => (keyed = undefined)}
					/>
				</label>
			{/each}
		</div>
	{/snippet}
</FieldFrame>
