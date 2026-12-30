<script module lang="ts">
	type Numeric = 'quantity' | 'number' | 'money' | 'percent';
	type RangeType = Numeric | 'date' | 'time';
</script>

<script lang="ts" generics="T extends RangeType">
	import '../shared/hold.js';
	import { readDay } from '../shared/dates';
	import { warnOnce } from '../shared/deprecated';
	import { onForm } from '../shared/form';
	import { readTime } from '../shared/times';
	import DatePicker from '../DatePicker/DatePicker.svelte';
	import Field from '../Field/Field.svelte';
	import FieldFrame from '../FieldFrame/FieldFrame.svelte';
	import RangeBox from '../RangeBox/RangeBox.svelte';
	import Stepper from '../Stepper/Stepper.svelte';
	import TimePicker from '../TimePicker/TimePicker.svelte';

	type Limit = T extends Numeric ? number : string;

	interface Props {
		/** The datum both boxes ask for: it brings its icon or its sign, its format and what it opens. */
		type: T;
		/** The two ends: a number in `quantity`, `number`, `money` and `percent`, where emptied it is `null`; a text in the others, where emptied it is `''`. */
		start?: (T extends Numeric ? number : string) | null;
		end?: (T extends Numeric ? number : string) | null;
		/** The name of the period, over its two boxes. */
		label?: string;
		/** The id of the name, when the product draws it, as in a line with an action. */
		labelledby?: string;
		/** 32 on a computer with a mouse, for a tool bar or the filters of a table. On a screen that is touched it stays as any field. */
		small?: boolean;
		help?: string;
		/** That it can be left empty, in the words of the product: `opcional`. */
		optional?: string;
		/** The name of each box, for a screen reader. */
		startLabel: string;
		endLabel: string;
		/** The word between the two boxes, e.g. "to". */
		separator: string;
		/** What is wrong, said by the product: the end goes before the start. */
		error: string;
		/** The product sets it when the form is sent, so the error shows even if nobody left a box. */
		submitted?: boolean;
		/** What is wrong for a reason only the product knows, such as two shifts that overlap. While it is set, both boxes are red and it is the message under them, over any other. */
		invalid?: string;
		/** What is wrong with what one box does not take, in the words of the product. */
		invalidText?: (why: 'format' | 'decimals' | 'min' | 'max' | 'step') => string;
		/** The limits of both boxes. */
		min?: Limit;
		max?: Limit;
		/** The name the start is sent with in its form, also without JavaScript. */
		startName?: string;
		/** The name the end is sent with in its form, also without JavaScript. */
		endName?: string;
		/** The id of its form, when it is not inside it. */
		form?: string;
		required?: boolean;
		disabled?: boolean;
		/** How many decimals a number, an amount or a percentage takes. An amount takes the ones of its currency. */
		decimals?: number;
		/** The currency of an amount, like `MXN`. */
		currency?: string;
		/** Writes the key of the currency at the end, where there is more than one. */
		showCurrency?: boolean;
		/** The names of the buttons of a quantity, which asks for them. */
		decreaseLabel?: string;
		increaseLabel?: string;
		/** How much a press of a quantity moves, or every how many minutes there is a time to choose: 1, 5, 10, 15, 20 or 30. */
		step?: number;
		/** Whether an hour goes from 00 to 23, or has its am or its pm. */
		hourCycle?: 12 | 24;
		/** The names of the columns of a time. */
		hourLabel?: string;
		minuteLabel?: string;
		/** What a box says without a day or a time. */
		placeholder?: string;
		/** The name of the button that leaves a box empty, which only an `optional` period has where the panel is the one of Telar. */
		clearLabel?: string;
		/** The language and the names of the calendar, as in `DatePicker`. */
		locale?: string;
		yearsLabel?: string;
		prevLabel?: (step: 'month' | 'year' | 'years') => string;
		nextLabel?: (step: 'month' | 'year' | 'years') => string;
		/** What the browser hears of a day a box cannot take, when `invalidText` does not say it. */
		refusedText?: string;
	}

	let {
		type,
		start = $bindable(),
		end = $bindable(),
		label,
		labelledby,
		small = false,
		help,
		optional,
		startLabel,
		endLabel,
		separator,
		error,
		submitted = false,
		invalid,
		invalidText,
		min,
		max,
		startName,
		endName,
		form,
		required,
		disabled,
		decimals,
		currency,
		showCurrency,
		decreaseLabel,
		increaseLabel,
		step,
		hourCycle,
		hourLabel,
		minuteLabel,
		placeholder,
		clearLabel,
		locale,
		yearsLabel,
		prevLabel,
		nextLabel,
		refusedText
	}: Props = $props();

	const numeric = $derived(type === 'quantity' || type === 'number' || type === 'money' || type === 'percent');

	$effect(() => {
		if (label === undefined && !labelledby) warnOnce('RangeField', 'it has no name for a screen reader: give it `label`, or `labelledby` with the id of the name you draw.');
	});

	/** What the product gave, by its box. */
	const given = $derived([start, end]);
	function set(at: number, next: string | number | null) {
		const value = (numeric ? next : (next ?? '')) as typeof start;
		if (at) end = value;
		else start = value;
	}
	/** A quantity is never empty: without its number it shows the least one. */
	const quantity = (at: number) => (given[at] as number | null | undefined) ?? (min as number | undefined) ?? 1;
	$effect(() => {
		if (type !== 'quantity') return;
		if (start == null || end == null) warnOnce('RangeField', 'a `quantity` needs a number in `start` and in `end`: without it, its box shows `min`.');
		if (!decreaseLabel || !increaseLabel) warnOnce('RangeField', 'a `quantity` needs `decreaseLabel` and `increaseLabel`, the names of its buttons.');
	});

	const crossed = $derived.by(() => {
		// What nobody can correct is not said, as in the piece of each box
		if (disabled) return false;
		if (type === 'date') {
			const [from, to] = given.map((day) => readDay(day as string));
			return !!from && !!to && from > to;
		}
		if (type === 'time') {
			const [from, to] = given.map((time) => readTime(time as string));
			return from !== undefined && to !== undefined && from > to;
		}
		const [from, to] = type === 'quantity' ? [quantity(0), quantity(1)] : given;
		return from != null && to != null && from > to;
	});

	$effect(() => {
		if (type !== 'time') return;
		const [first, last] = [readTime(min as string), readTime(max as string)];
		if (first !== undefined && last !== undefined && first > last) warnOnce('RangeField', 'a period of times does not cross midnight, so with `max` before `min` an end after it is an error.');
	});

	/** What each box says is wrong with it alone. */
	const alone = $state<(string | boolean | undefined)[]>([undefined, undefined]);

	/** The end was before the start when a box was left: it is said until it is corrected. */
	let held = $state(false);
	$effect.pre(() => {
		if (!crossed) held = false;
	});
	/** The start when the focus came to it. */
	let before: unknown;
	/** The start alone says nothing of a period nobody has finished, unless the person has just changed it. */
	function leave(at: number) {
		if (at || start !== before) held = crossed;
	}
	let group = $state<HTMLElement>();
	$effect(() => {
		void type;
		return onForm(group?.querySelector('input') ?? undefined, { sent: () => (held = crossed), reset: () => (held = false) });
	});

	// Only an end before the start is wrong: an end equal to the start is a range of one day or one amount, and any other rule is the product's
	const reversed = $derived(crossed && !alone[0] && !alone[1] && (held || submitted));
	const message = $derived(invalid || alone.find((one) => typeof one === 'string' && one) || (reversed && error));
</script>

<FieldFrame {label} {optional} {help} error={message}>
	{#snippet children({ labelledby: named, describedby })}
		<div bind:this={group} class={['t-range', small && 't-field--small']} role="group" aria-labelledby={named ?? labelledby}>
			{#each [0, 1] as at (at)}
				{@const name = at ? endName : startName}
				{@const boxLabel = at ? endLabel : startLabel}
				{#if at}<span>{separator}</span>{/if}
				<RangeBox {describedby} wrong={!!invalid || reversed}
					last={!!at}
					least={type === 'quantity' && at ? quantity(0) : undefined}
					most={type === 'quantity' && !at ? quantity(1) : undefined}
					{form}
					{disabled}
					{invalidText}
					ontell={(wrong) => (alone[at] = wrong)} onenter={() => at || (before = start)} onleft={() => leave(at)}>
					{#if type === 'quantity'}
						<Stepper
							variant="field"
							label={boxLabel}
							bind:value={() => quantity(at), (next) => set(at, next)}
							min={min as number | undefined}
							max={max as number | undefined}
							{step}
							{name}
							decreaseLabel={decreaseLabel ?? ''}
							increaseLabel={increaseLabel ?? ''}
						/>
					{:else if numeric}
						<Field
							type={type as Exclude<Numeric, 'quantity'>}
							label={boxLabel}
							bind:value={() => given[at] as number | null | undefined, (next) => set(at, next ?? null)}
							min={min as number | undefined}
							max={max as number | undefined}
							{name}
							{form}
							{required}
							{disabled}
							{submitted}
							{invalidText}
							{decimals}
							{currency}
							{showCurrency}
						/>
					{:else if type === 'date'}
						<DatePicker
							label={boxLabel}
							bind:value={() => (given[at] as string) || null, (next) => set(at, next ?? null)}
							min={min as string | undefined}
							max={max as string | undefined}
							{name}
							{form}
							{required}
							{disabled}
							{submitted}
							{optional}
							{invalidText}
							{placeholder}
							{clearLabel}
							{locale}
							{yearsLabel}
							{prevLabel}
							{nextLabel}
							{refusedText}
						/>
					{:else if type === 'time'}
						<TimePicker
							label={boxLabel}
							bind:value={() => (given[at] as string) || null, (next) => set(at, next ?? null)}
							min={min as string | undefined}
							max={max as string | undefined}
							step={step as 1 | undefined}
							{name}
							{form}
							{required}
							{disabled}
							{submitted}
							{optional}
							{invalidText}
							{hourCycle}
							{placeholder}
							{clearLabel}
							{hourLabel}
							{minuteLabel}
						/>
					{/if}
				</RangeBox>
			{/each}
		</div>
	{/snippet}
</FieldFrame>
