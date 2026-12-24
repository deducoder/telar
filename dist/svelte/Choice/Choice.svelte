<script lang="ts" generics="M extends boolean = false">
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
		/** Several can be chosen: each option takes a square in place of a circle, and the value is a list. */
		multiple?: M;
		/** The value chosen; `null` while nothing is. With `multiple`, the ones chosen, in the order of `options`. It can start as `undefined`. */
		value?: M extends true ? string[] : string | null;
		/** The name of the group, over it. */
		label: string;
		help?: string;
		/** Sends what is chosen in a form, also without JavaScript. */
		name?: string;
		onchange?: (value: M extends true ? string[] : string) => void;
	}

	let { options, multiple, value = $bindable(), label, help, name, onchange }: Props = $props();

	const uid = $props.id();

	let group = $state<HTMLElement>();
	const inputs = () => [...(group?.querySelectorAll('input') ?? [])];

	/** The option the keyboard brought the focus to. Safari does not take the radio the arrows reach as `:focus-visible`, so its row would draw no ring: this marks it instead. */
	let keyed = $state<string>();

	/** What is chosen, one or several. */
	const chosen = $derived(value == null ? [] : [value as string | string[]].flat());

	function give(next: string[]) {
		value = (multiple ? next : next[0]) as typeof value;
		onchange?.((multiple ? next : next[0]) as M extends true ? string[] : string);
	}

	function choose(option: Option) {
		if (!multiple) return give([option.value]);
		give(options.filter((one) => chosen.includes(one.value) !== (one.value === option.value)).map((one) => one.value));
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
				for (const input of inputs()) input.checked = chosen.includes(input.value);
			}
		});
	});
</script>

<FieldFrame {label} {help}>
	{#snippet children({ labelledby, describedby })}
		<div class="t-group" role={multiple ? 'group' : 'radiogroup'} aria-labelledby={labelledby} aria-describedby={describedby} bind:this={group}>
			{#each options as option (option.value)}
				<label class="t-line" class:is-off={option.disabled}>
					<span>{option.label}{#if option.detail}{' '}<small>{option.detail}</small>{/if}</span>
					<input
						type={multiple ? 'checkbox' : 'radio'}
						class={[multiple ? 't-check' : 't-radio', keyed === option.value && 'is-focus']}
						name={name ?? (multiple ? undefined : uid)}
						value={option.value}
						checked={chosen.includes(option.value)}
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
