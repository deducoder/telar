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
		/** Only with `multiple`: the text of a first row that marks every option, like `Todos`. It is not an option: it is not sent. */
		all?: string;
		help?: string;
		/** Sends what is chosen in a form, also without JavaScript. */
		name?: string;
		onchange?: (value: M extends true ? string[] : string) => void;
	}

	let { options, multiple, value = $bindable(), label, all, help, name, onchange }: Props = $props();

	const uid = $props.id();

	let group = $state<HTMLElement>();
	const inputs = () => [...(group?.querySelectorAll<HTMLInputElement>('.t-line:not(.t-line--all) > input') ?? [])];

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

	/** The options the row that marks every one stands for: the ones that can be touched or, when none can, all. */
	const touchable = $derived(options.some((option) => !option.disabled) ? options.filter((option) => !option.disabled) : options);
	const every = $derived(touchable.length > 0 && touchable.every((option) => chosen.includes(option.value)));
	const half = $derived(!every && touchable.some((option) => chosen.includes(option.value)));
	let whole = $state<HTMLInputElement>();

	/** What cannot be touched stays as it is. */
	function chooseAll() {
		give(options.filter((option) => (option.disabled ? chosen.includes(option.value) : !every)).map((option) => option.value));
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
				if (whole) whole.checked = every;
			}
		});
	});
</script>

<FieldFrame {label} {help}>
	{#snippet children({ labelledby, describedby })}
		<div class="t-group" role={multiple ? 'group' : 'radiogroup'} aria-labelledby={labelledby} aria-describedby={describedby} bind:this={group}>
			{#if multiple && all}
				{@const off = touchable.every((option) => option.disabled)}
				<label class="t-line t-line--all" class:is-off={off}>
					<span>{all}</span>
					<input type="checkbox" class="t-check" checked={every} indeterminate={half} disabled={off} onchange={chooseAll} bind:this={whole} />
				</label>
			{/if}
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
