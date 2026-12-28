<script lang="ts">
	import { flushSync, untrack } from 'svelte';
	import type { HTMLSelectAttributes } from 'svelte/elements';
	import '../shared/hold.js';
	import { answers } from '../shared/answers.svelte';
	import { onForm } from '../shared/form';
	import FieldFrame from '../FieldFrame/FieldFrame.svelte';

	interface Option {
		value: string;
		label: string;
		/** Why it cannot be chosen, while it is `disabled`. */
		detail?: string;
		disabled?: boolean;
	}

	interface Props extends Omit<HTMLSelectAttributes, 'value' | 'multiple' | 'size' | 'class' | 'onchange' | 'children'> {
		options: Option[];
		/** The `value` of the option chosen; `null` while nothing is. It can start as `undefined`. */
		value?: string | null;
		/** Its name, over the field. */
		label: string;
		/** What it says while nothing is chosen. */
		placeholder?: string;
		/** What it says while it has no options, when it is off. */
		emptyLabel?: string;
		help?: string;
		/** That it can be left empty, in the words of the product: `opcional`. */
		optional?: string;
		/** What is wrong, in the words of the product. It shows after leaving the field or when its form is sent. */
		error?: string;
		/** What it is doing while the product checks what was chosen. */
		checking?: string;
		/** What the product found when it checked. It goes when another option is chosen. */
		success?: string;
		/** The product sets it when the form is sent, so the error shows even if nobody touched the field. */
		submitted?: boolean;
		onchange?: (value: string | null) => void;
	}

	let { options, value = $bindable(), label, placeholder = 'Elige una', emptyLabel = 'No hay opciones', help, optional, error, checking, success, submitted = false, onchange, ...rest }: Props = $props();

	const DOWN = 'M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z';
	const uid = $props.id();
	const id = $derived(rest.id ?? uid);

	let control = $state<HTMLSelectElement>();
	let frame = $state<ReturnType<typeof FieldFrame>>();
	const chosen = $derived(options.find((one) => one.value === value));

	/** An option that is turned off once it is chosen stays, and travels in its form, until another one takes its place. */
	const off = (one: Option) => one.disabled && one !== chosen;
	/** The list of the browser has only text: an option that is off says why next to its name. */
	const text = (one: Option) => (off(one) && one.detail ? `${one.label} · ${one.detail}` : one.label);

	const answer = answers({
		get input() {
			return control;
		},
		get control() {
			return control;
		},
		get empty() {
			return !chosen;
		},
		get submitted() {
			return submitted;
		},
		get error() {
			return error;
		},
		inPlace: true,
		problem: undefined
	});

	/** The browser shows what is chosen. What it says while nothing is comes and goes, and it would choose another option in its place. */
	function show() {
		if (control) control.value = chosen?.value ?? '';
	}
	$effect(() => {
		void options;
		show();
	});

	/** What it came with: its form goes back to it when it is reset. */
	const initial = untrack(() => value);
	$effect(() =>
		onForm(control, {
			sent() {},
			reset() {
				value = initial;
				flushSync();
				// The browser has already put its own, which can be of another option while the value is the same
				show();
			}
		})
	);

	function choose(next: string) {
		value = next || null;
		frame?.typed();
		onchange?.(value);
	}
</script>

{#snippet ico(d: string, name: string)}<svg class={['t-ico', name]} viewBox="0 -960 960 960" aria-hidden="true"><path {d} /></svg>{/snippet}

<FieldFrame bind:this={frame} {label} for={id} {help} {optional} error={answer.wrong} {checking} {success}>
	{#snippet children({ answer: says, describedby })}
		<div class={['t-select', !chosen && 'is-empty']}>
			<select
				{...rest}
				{id}
				class={['t-input', says === 'error' && 'is-error', says === 'success' && 'is-ok']}
				aria-invalid={says === 'error' ? 'true' : rest['aria-invalid']}
				aria-describedby={[describedby, rest['aria-describedby']].filter(Boolean).join(' ') || undefined}
				bind:this={control}
				disabled={rest.disabled || !options.length}
				value={chosen?.value ?? ''}
				onchange={(event) => choose(event.currentTarget.value)}
				onblur={(event) => {
					answer.left();
					rest.onblur?.(event);
				}}
				oninvalid={(event) => {
					answer.refuse(event);
					rest.oninvalid?.(event);
				}}
			>
				<!-- With `optional` it is one more choice, which leaves it empty again -->
				{#if optional || !chosen}<option value="" disabled={!optional} hidden={!optional}>{options.length ? placeholder : emptyLabel}</option>{/if}
				{#each options as one (one.value)}<option value={one.value} disabled={off(one)}>{text(one)}</option>{/each}
			</select>
			{@render ico(DOWN, 't-select-down')}
		</div>
	{/snippet}
</FieldFrame>
