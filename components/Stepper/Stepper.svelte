<script lang="ts">
	import '../shared/hold.js';
	import { flushSync } from 'svelte';
	import { rangeBox } from '../shared/range-box';
	import type { ClassValue } from 'svelte/elements';
	import FieldFrame from '../FieldFrame/FieldFrame.svelte';
	interface Props {
		value: number;
		min?: number;
		max?: number;
		/** How much one press moves: the previous or next multiple of it, within min and max. */
		step?: number;
		/** The allowed values, like [7, 14, 30]: less and more go through the list, and min and max are its ends. */
		values?: number[];
		variant?: 'default' | 'small' | 'field';
		/** With `variant="field"`, 32 on a computer with a mouse, for a tool bar or the filters of a table. On a screen that is touched it stays as any field. */
		small?: boolean;
		decreaseLabel: string;
		increaseLabel: string;
		/** Label of the button that replaces "less" at the minimum of a small stepper with `onremove`. */
		removeLabel?: string;
		/** What a small stepper says when it reaches its max, e.g. "Max 2"; it is read aloud, not shown. */
		maxText?: string;
		/** The name of the field, over the control. A small stepper lives in a line that has its name: there it is only read aloud. */
		label?: string;
		/** What the help says at the maximum or, as an error, with a number out of the range, e.g. "From 1 to 10.". */
		rangeText?: string;
		help?: string;
		/** That it can be left empty, in the words of the product: `opcional`. */
		optional?: string;
		/** What is wrong, in the words of the product. It shows at once. */
		error?: string;
		/** What it is doing while the product checks the number. */
		checking?: string;
		/** What the product found when it checked. It goes when the number changes. */
		success?: string;
		onremove?: () => void;
		/** Sends the number in its form: through a hidden input or, in a field without script, as it was typed. */
		name?: string;
	}

	let {
		value = $bindable(),
		min = 1,
		max = Infinity,
		step: size = 1,
		values,
		variant = 'default',
		small: short = false,
		decreaseLabel,
		increaseLabel,
		removeLabel = 'Quitar',
		maxText = '',
		label = '',
		rangeText = '',
		onremove,
		name,
		...given
	}: Props = $props();
	const { help, optional, error, checking, success } = $derived(given);

	const uid = $props.id();
	const box = rangeBox();
	const FIRST = 400;
	const EVERY = 100;

	const MINUS = 'M200-440v-80h560v80H200Z';
	const PLUS = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	const TRASH =
		'M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z';

	let frame = $state<ReturnType<typeof FieldFrame>>();
	let draft = $state<string | undefined>();
	/** Why what was written is not taken. */
	let invalid = $state<'format' | 'min' | 'max'>();
	let delay: ReturnType<typeof setTimeout> | undefined;
	let repeat: ReturnType<typeof setInterval> | undefined;
	let pressed = false;
	/** Without script nothing carries what is typed in a field to the hidden input, so until it runs the name is of the input itself. */
	let scripted = $state(false);
	$effect(() => {
		scripted = true;
	});

	const small = $derived(variant === 'small');
	const field = $derived(variant === 'field');
	/** It was written with a part of a field, whatever it says now: the control is not drawn again when an answer arrives. */
	const framed = $derived(field || (!small && !!label) || ['help', 'optional', 'error', 'checking', 'success'].some((part) => part in given));
	// A stepper that starts at 0 never removes: its less just stops at 0
	const sorted = $derived(values?.length ? [...values].sort((a, b) => a - b) : undefined);
	const lo = $derived(sorted ? sorted[0] : min);
	const hi = $derived(sorted ? sorted[sorted.length - 1] : max);
	// Without a remove action there is nothing to remove: less stops at the minimum, as in the default stepper
	const removing = $derived(small && lo > 0 && value <= lo && onremove !== undefined);
	const atMax = $derived(value >= hi);
	const atMin = $derived(value <= lo);
	/** Where the button of more and the one of less stop. */
	const top = $derived(box?.most ?? Infinity);
	const bottom = $derived(box?.least ?? -Infinity);
	const moreOff = $derived(atMax || value >= top || !!box?.disabled);
	const lessOff = $derived(atMin || value <= bottom || !!box?.disabled);
	const wrong = $derived(error || (invalid && ((box ? box.why(invalid) : rangeText) || true)));
	const says = $derived(atMax && rangeText ? rangeText : help);

	function target(by: number) {
		if (sorted) return (by > 0 ? sorted.find((v) => v > value) : sorted.findLast((v) => v < value)) ?? value;
		if (size === 1) return value + by;
		return by > 0 ? (Math.floor(value / size) + 1) * size : (Math.ceil(value / size) - 1) * size;
	}

	function step(by: number) {
		const within = Math.min(hi, Math.max(lo, target(by)));
		// Each button only minds the end it goes to: a start over its end comes down one step at a time
		const next = by > 0 ? Math.min(top, within) : Math.max(bottom, within);
		if (next !== value) {
			frame?.typed();
			value = next;
		}
		draft = undefined;
		invalid = undefined;
	}

	function stop() {
		clearTimeout(delay);
		clearInterval(repeat);
		delay = repeat = undefined;
	}

	function press(by: number) {
		if (by < 0 && removing) return;
		pressed = true;
		step(by);
		stop();
		delay = setTimeout(() => {
			step(by);
			repeat = setInterval(() => step(by), EVERY);
		}, FIRST);
	}

	function click(by: number) {
		if (pressed) {
			pressed = false;
			return;
		}
		if (by < 0 && removing) onremove?.();
		else step(by);
	}

	function release() {
		stop();
	}

	function commit() {
		if (draft === undefined) return;
		const text = draft.trim();
		const number = Number(text);
		invalid = text === '' || !Number.isInteger(number) ? 'format' : number < lo ? 'min' : number > hi ? 'max' : undefined;
		if (invalid) return;
		value = number;
		draft = undefined;
	}

	// Enter submits the form before the field loses the focus: what was typed is taken first, and the hidden input carries it
	// when the form reads its fields. A number out of the range does not leave: the field is marked, as when it loses the focus.
	function enter(event: KeyboardEvent) {
		if (event.key !== 'Enter' || event.isComposing || draft === undefined) return;
		flushSync(commit);
		if (invalid) event.preventDefault();
	}

	$effect(() => {
		if (moreOff || lessOff) stop();
	});

	$effect(() => stop);
</script>

{#snippet minus()}
	<button
		type="button"
		aria-label={removing ? removeLabel : decreaseLabel}
		disabled={!removing && lessOff}
		onpointerdown={() => press(-1)}
		onpointerup={release}
		onpointerleave={release}
		onpointercancel={release}
		onclick={() => click(-1)}
	>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={removing ? TRASH : MINUS} /></svg>
	</button>
{/snippet}

{#snippet plus()}
	<button
		type="button"
		aria-label={increaseLabel}
		disabled={moreOff}
		onpointerdown={() => press(1)}
		onpointerup={release}
		onpointerleave={release}
		onpointercancel={release}
		onclick={() => click(1)}
	>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={PLUS} /></svg>
	</button>
{/snippet}

{#snippet counter(tone: ClassValue | undefined = undefined, labelledby: string | undefined = undefined, describedby: string | undefined = undefined)}
	<div
		class={['t-stepper', small && 't-stepper--small', tone]}
		role={label ? 'group' : undefined}
		aria-label={labelledby ? undefined : label || undefined}
		aria-labelledby={labelledby}
		aria-describedby={label ? describedby : undefined}
	>
		{@render minus()}
		<output aria-live="polite">{value}</output>
		{@render plus()}
	</div>
{/snippet}

{#if name && (scripted || !field)}<input type="hidden" {name} value={value} form={box?.form} disabled={box?.disabled} />{/if}
{#if framed}
	<FieldFrame bind:this={frame} label={field || (!small && label) ? label : undefined} for={field ? `${uid}-input` : undefined} {optional} help={says} error={wrong} {checking} {success}>
		{#snippet children({ answer, labelledby, describedby })}
			{@const tone = [answer === 'error' && 'is-error', answer === 'success' && 'is-ok']}
			{#if field}
				<div class={['t-stepper t-stepper--field', short && 't-field--small', tone]}>
					{@render minus()}
					<input
						id="{uid}-input"
						type="text"
						inputmode="numeric"
						name={scripted ? undefined : name}
						form={scripted ? undefined : box?.form}
						disabled={box?.disabled}
						value={draft ?? String(value)}
						aria-invalid={answer === 'error'}
						aria-describedby={describedby}
						oninput={(event) => {
							draft = event.currentTarget.value;
							frame?.typed();
						}}
						onblur={commit}
						onkeydown={enter}
					/>
					{@render plus()}
				</div>
			{:else}
				{@render counter(tone, labelledby, describedby)}
			{/if}
		{/snippet}
	</FieldFrame>
{:else}
	{@render counter()}
{/if}
{#if !field && maxText}<span class="t-vh" aria-live="polite">{atMax ? maxText : ''}</span>{/if}
