<script module lang="ts">
	type Numeric = 'number' | 'money' | 'percent';
	type FieldType = 'text' | 'email' | 'url' | 'tel' | 'password' | 'search' | Numeric;

	const SEARCH =
		'M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z';
	/** What the browser fills in on its own, unless the product says another thing. */
	const FILLED: Partial<Record<FieldType, 'email' | 'url' | 'tel' | 'off'>> = { email: 'email', url: 'url', tel: 'tel', search: 'off', number: 'off', money: 'off', percent: 'off' };
</script>

<script lang="ts" generics="T extends FieldType = 'text'">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import '../shared/hold.js';
	import FieldFrame from '../FieldFrame/FieldFrame.svelte';
	import { decimalsIn, decimalsOf, goesIn, readNumber, signOf, writeNumber, type Why } from './number';

	interface Props extends Omit<HTMLInputAttributes, 'value' | 'type' | 'class' | 'prefix' | 'min' | 'max'> {
		/** What is written: it brings its keyboard, its format and what goes inside. */
		type?: T;
		/** A number in `number`, `money` and `percent`, where 15 is 15 %; a text in the others. Empty is `null`. */
		value?: (T extends Numeric ? number : string) | null;
		label: string;
		help?: string;
		/** That it can be left empty, in the words of the product: `opcional`. */
		optional?: string;
		/** How many characters it has, in the words of the product, from how many are written and its `maxlength`. */
		count?: (written: number, max: number | undefined) => string;
		/** What is wrong, in the words of the product. It shows after leaving the field or when its form is sent. */
		error?: string;
		/** What it is doing while the product checks what was written: `Revisando el código…`. */
		checking?: string;
		/** What the product found when it checked, only when the person could not know. It goes when the field is typed in again. */
		success?: string;
		/** The product sets it when the form is sent, so the error shows even if nobody touched the field. */
		submitted?: boolean;
		/** How many decimals a number, an amount or a percentage takes. An amount takes the ones of its currency. */
		decimals?: number;
		/** The least and the most a number can be. Under zero, the field takes the minus sign. */
		min?: number;
		max?: number;
		/** What is wrong with a number the field cannot take, in the words of the product: it cannot be read, it has more decimals than it takes, or it is under `min` or over `max`. It wins over `error`. */
		invalidText?: (why: Why) => string;
		/** The currency of an amount, like `MXN`: its sign goes at the start. */
		currency?: string;
		/** Writes the key of the currency at the end, where there is more than one. */
		showCurrency?: boolean;
		/** The drawing of an icon at the start. */
		icon?: string;
		/** A text at the start, like `+52`. It goes instead of the icon. */
		prefix?: string;
		/** A unit at the end, like `kg`. */
		suffix?: string;
		/** One button of the product at the end. It goes instead of the unit. */
		action?: { icon: string; label: string; onclick: () => void };
	}

	let { type = 'text' as T, value = $bindable(null), label, help, optional, count, error, checking, success, submitted = false, decimals, min, max, invalidText, currency = 'MXN', showCurrency = false, icon, prefix, suffix, action, ...rest }: Props = $props();

	const uid = $props.id();
	const id = $derived(rest.id ?? uid);
	const numeric = $derived(type === 'number' || type === 'money' || type === 'percent');
	const negative = $derived(min !== undefined && min < 0);
	const places = $derived(decimals ?? (type === 'money' ? decimalsOf(currency) : 0));

	/** What is written in a field of a number, with the value it gave: it is shown until the product puts another one. */
	let draft = $state.raw<{ text: string; value: number | null }>();
	/** The person wrote a comma, which then has to be in the place of the thousands. */
	let comma = false;
	const shown = $derived(draft && draft.value === value ? draft.text : typeof value === 'number' ? writeNumber(value, places, type === 'money') : (value ?? ''));
	/** What its form sends: the number without its format or, when it cannot be read, what was written, so it does not arrive as an empty field. */
	const sent = $derived(draft && draft.value === value && draft.value === null ? draft.text : String(value ?? ''));

	const problem = $derived.by((): Why | undefined => {
		if (!numeric) return undefined;
		if (typeof value !== 'number') return shown.trim() ? 'format' : undefined;
		if (decimalsIn(value) > places) return 'decimals';
		if (min !== undefined && value < min) return 'min';
		return max !== undefined && value > max ? 'max' : undefined;
	});
	/** The problem the field had when it was left: it is said until it is corrected, and another one waits until the field is left again. */
	let held = $state.raw<Why>();
	/** The field was left, or its form was sent. */
	let left = $state(false);
	const said = $derived(submitted || held === problem ? problem : undefined);
	const wrong = $derived(said ? (invalidText?.(said) ?? true) : left || submitted ? error : undefined);

	let input = $state<HTMLInputElement>();
	let frame = $state<ReturnType<typeof FieldFrame>>();

	/** From here the field says what is wrong with what is written. */
	function check() {
		left = true;
		held = problem;
	}

	$effect(() => {
		const form = input?.form;
		if (!form) return;
		const again = () => {
			left = false;
			held = undefined;
		};
		// Before the product hears it, whatever it does with the form
		form.addEventListener('submit', check, true);
		form.addEventListener('reset', again);
		return () => {
			form.removeEventListener('submit', check, true);
			form.removeEventListener('reset', again);
		};
	});

	const start = $derived(prefix ?? (type === 'money' ? signOf(currency) : undefined));
	const drawing = $derived(start ? undefined : (icon ?? (type === 'search' ? SEARCH : undefined)));
	const unit = $derived(action ? undefined : (suffix ?? (type === 'percent' ? '%' : type === 'money' && showCurrency ? currency : undefined)));

	let startWidth = $state(0);
	let endWidth = $state(0);
	/** The room a text of the field takes. Before it is measured, as in the page the server draws, its letters say about how much. */
	const room = (text: string | undefined, width: number) => (text ? (width ? `${width}px` : `${text.length}ch`) : undefined);

	/** Measures a text of the field, again when its font arrives or it changes. */
	function measure(node: HTMLElement, tell: (width: number) => void) {
		const read = () => tell(node.offsetWidth);
		read();
		if (typeof ResizeObserver === 'undefined') return;
		const watch = new ResizeObserver(read);
		watch.observe(node);
		return { destroy: () => watch.disconnect() };
	}

	const set = (next: number | string | null) => (value = next as typeof value);

	function take(text: string) {
		frame?.typed();
		if (!numeric) return set(text === '' ? null : text);
		// What the browser writes without asking, as when it fills a form: the field goes back to what it had
		if (!goesIn(text, currency, negative)) return;
		if (!text.includes(',')) comma = false;
		const number = readNumber(text, currency, comma) ?? null;
		draft = { text, value: number };
		set(number);
		if (held !== problem) held = undefined;
	}

	/** Leaving the field writes the format of its number; what could not be read stays as it is, to be corrected. */
	function leave() {
		check();
		if (value == null) return;
		draft = undefined;
		comma = false;
	}

	/** Refuses what a number is not written with before it goes in, so the cursor does not move. */
	function ask(event: InputEvent) {
		if (!numeric || event.data === null) return;
		if (!goesIn(event.data, currency, negative)) event.preventDefault();
		else if (event.data.includes(',')) comma = true;
	}
</script>

<FieldFrame bind:this={frame} {label} for={id} {optional} {help} count={count?.(shown.length, rest.maxlength ?? undefined)} error={wrong} {checking} {success}>
	{#snippet children({ answer, describedby })}
		<div class={['t-affix t-affix--fit', action && 't-affix--end']} style:--pre={room(start, startWidth)} style:--suf={room(unit, endWidth)}>
			{#if start}<span class="pre" use:measure={(width) => (startWidth = width)}>{start}</span>{:else if drawing}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={drawing} /></svg>{/if}
			<input
				autocomplete={FILLED[type]}
				inputmode={numeric ? (places > 0 ? 'decimal' : 'numeric') : undefined}
				{...rest}
				name={numeric ? undefined : rest.name}
				{id}
				class={['t-input', answer === 'error' && 'is-error', answer === 'success' && 'is-ok']}
				aria-invalid={answer === 'error' ? 'true' : rest['aria-invalid']}
				type={numeric ? 'text' : type}
				bind:this={input}
				bind:value={() => shown, take}
				onbeforeinput={(event) => {
					ask(event);
					rest.onbeforeinput?.(event);
				}}
				onchange={(event) => {
					check();
					rest.onchange?.(event);
				}}
				onblur={(event) => {
					leave();
					rest.onblur?.(event);
				}}
				oninvalid={(event) => {
					check();
					rest.oninvalid?.(event);
				}}
				aria-describedby={[describedby, rest['aria-describedby']].filter(Boolean).join(' ') || undefined}
			/>
			{#if numeric && rest.name}<input type="hidden" name={rest.name} value={sent} form={rest.form} disabled={rest.disabled} />{/if}
			{#if action}
				<button type="button" class="t-fieldbtn" aria-label={action.label} disabled={rest.disabled} onclick={action.onclick}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={action.icon} /></svg></button>
			{:else if unit}<span class="suf" use:measure={(width) => (endWidth = width)}>{unit}</span>{/if}
		</div>
	{/snippet}
</FieldFrame>
