<script module lang="ts">
	type Numeric = 'number' | 'money' | 'percent';
	type FieldType = 'text' | 'email' | 'url' | 'tel' | 'password' | 'search' | Numeric;

	const SEARCH =
		'M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';
	const EYE =
		'M607.5-372.5Q660-425 660-500t-52.5-127.5Q555-680 480-680t-127.5 52.5Q300-575 300-500t52.5 127.5Q405-320 480-320t127.5-52.5Zm-204-51Q372-455 372-500t31.5-76.5Q435-608 480-608t76.5 31.5Q588-545 588-500t-31.5 76.5Q525-392 480-392t-76.5-31.5ZM214-281.5Q94-363 40-500q54-137 174-218.5T480-800q146 0 266 81.5T920-500q-54 137-174 218.5T480-200q-146 0-266-81.5ZM480-500Zm207.5 160.5Q782-399 832-500q-50-101-144.5-160.5T480-720q-113 0-207.5 59.5T128-500q50 101 144.5 160.5T480-280q113 0 207.5-59.5Z';
	const EYE_OFF =
		'm644-428-58-58q9-47-27-88t-93-32l-58-58q17-8 34.5-12t37.5-4q75 0 127.5 52.5T660-500q0 20-4 37.5T644-428Zm128 126-58-56q38-29 67.5-63.5T832-500q-50-101-143.5-160.5T480-720q-29 0-57 4t-55 12l-62-62q41-17 84-25.5t90-8.5q151 0 269 83.5T920-500q-23 59-60.5 109.5T772-302Zm20 246L624-222q-35 11-70.5 16.5T480-200q-151 0-269-83.5T40-500q21-53 53-98.5t73-81.5L56-792l56-56 736 736-56 56ZM222-624q-29 26-53 57t-41 67q50 101 143.5 160.5T480-280q20 0 39-2.5t39-5.5l-36-38q-11 3-21 4.5t-21 1.5q-75 0-127.5-52.5T300-500q0-11 1.5-21t4.5-21l-84-82Zm319 93Zm-151 75Z';
	/** What the browser fills in on its own, unless the product says another thing. */
	const FILLED: Partial<Record<FieldType, 'email' | 'url' | 'tel' | 'off'>> = { email: 'email', url: 'url', tel: 'tel', search: 'off', number: 'off', money: 'off', percent: 'off' };
	/** What the browser hears of a number the field cannot take, when the product does not say it. */
	const UNREAD = 'Revisa este número.';
</script>

<script lang="ts" generics="T extends FieldType = 'text'">
	import { flushSync, untrack } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import '../shared/hold.js';
	import { firstWrong, isWriting, onForm, onTry } from '../shared/form';
	import { onLeft } from '../shared/leave';
	import FieldFrame from '../FieldFrame/FieldFrame.svelte';
	import { decimalsIn, decimalsOf, follow, goesIn, lengthOf, readNumber, signOf, writeNumber, type Why } from '../shared/number';

	interface Props extends Omit<HTMLInputAttributes, 'value' | 'type' | 'class' | 'prefix' | 'min' | 'max'> {
		/** What is written: it brings its keyboard, its format and what goes inside. */
		type?: T;
		/** A number in `number`, `money` and `percent`, where 15 is 15 %; a text in the others. Emptied, it is `null`; it can start as `undefined`. */
		value?: (T extends Numeric ? number : string) | null;
		label: string;
		/** 32 on a computer with a mouse, for a tool bar or the filters of a table. On a screen that is touched it stays as any field. */
		small?: boolean;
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
		/** The names of the button that clears a search and of the one that shows and hides a password. */
		clearLabel?: string;
		showLabel?: string;
		hideLabel?: string;
	}

	let { type = 'text' as T, value = $bindable(), label, small = false, help, optional, count, error, checking, success, submitted = false, decimals, min, max, invalidText, currency = 'MXN', showCurrency = false, icon, prefix, suffix, action, clearLabel = 'Borrar', showLabel = 'Mostrar', hideLabel = 'Ocultar', ...rest }: Props = $props();

	const uid = $props.id();
	const id = $derived(rest.id ?? uid);
	const numeric = $derived(type === 'number' || type === 'money' || type === 'percent');
	const negative = $derived(min !== undefined && min < 0);
	const places = $derived(decimals ?? (type === 'money' ? decimalsOf(currency) : 0));

	/** What is written in a field of a number, with the value it gave: it is shown until the product puts another one. `followed` tells its commas from the ones of the format. */
	let draft = $state.raw<{ text: string; followed: string; decimals: number; value: number | null }>();
	/** What the browser said that it was going to write. */
	let asked: { how: string; data: string } | undefined;
	/** What came into the text with the last change: nothing when it was a deletion, and `undefined` when the whole text is new, as with an undo or when the browser fills a form. */
	let inserted: string | undefined;
	function hear(event: Event) {
		const how = (event as InputEvent).inputType ?? '';
		inserted = how.startsWith('delete') ? '' : asked?.how === how ? asked.data : undefined;
		asked = undefined;
	}
	/** The value to show: one that is not a number, like the `NaN` of a sum with nothing, is an empty field. */
	const own = $derived(value == null || (typeof value === 'number' && !Number.isFinite(value)) ? null : (value as number | string));
	/** Without script nothing carries what is typed in a number to the hidden input, so until it runs the name is of the input itself, and its number has no format: it is what its form sends. */
	let scripted = $state(false);
	$effect(() => {
		scripted = true;
	});
	const bare = $derived(numeric && !scripted && !!rest.name);
	const shown = $derived(draft && draft.value === value ? draft.text : typeof own === 'number' && !bare ? writeNumber(own, places, type === 'money') : String(own ?? ''));
	/** What its form sends: the number without its format or, when it cannot be read, what was written, so it does not arrive as an empty field. */
	const sent = $derived(draft && draft.value === value && draft.value === null ? draft.text.trim() : String(own ?? ''));

	const problem = $derived.by((): Why | undefined => {
		// What nobody can write in does not keep the form either
		if (!numeric || rest.disabled || rest.readonly) return undefined;
		if (typeof own !== 'number') return !shown.trim() ? undefined : draft && draft.decimals > places ? 'decimals' : 'format';
		if (decimalsIn(own) > places) return 'decimals';
		if (min !== undefined && own < min) return 'min';
		return max !== undefined && own > max ? 'max' : undefined;
	});
	/** The problem the field had when it was left: it is said until it is corrected, and another one waits until the field is left again. */
	let held = $state.raw<Why>();
	/** The field was left, or its form was sent. */
	let left = $state(false);
	const said = $derived(submitted || held === problem ? problem : undefined);
	const wrong = $derived(said ? (invalidText?.(said) || true) : left || submitted ? error : undefined);

	// Its form is not sent with a number it cannot take. What the product finds wrong is of the product: it does not keep the form
	$effect(() => {
		if (!input || !problem) return;
		const refused = input;
		refused.setCustomValidity(invalidText?.(problem) || UNREAD);
		return () => refused.setCustomValidity('');
	});

	let input = $state<HTMLInputElement>();
	let frame = $state<ReturnType<typeof FieldFrame>>();

	/** From here the field says what is wrong with what is written. */
	function check() {
		left = true;
		// It can also be off for the group it is in
		held = input?.matches(':disabled') ? undefined : problem;
	}

	/** Leaving the field says what is wrong, once nobody is pressing. */
	let leaving: ReturnType<typeof onLeft> | undefined;
	$effect(() => {
		if (!input) return;
		const mine = (leaving = onLeft(input, check));
		return () => mine.stop();
	});

	/** A password that is seen; it hides again when it is sent. */
	let visible = $state(false);
	$effect.pre(() => {
		if (submitted) visible = false;
	});

	function toggle(event: MouseEvent & { currentTarget: HTMLButtonElement }) {
		if (!input) return;
		const { selectionStart, selectionEnd } = input;
		visible = !visible;
		flushSync();
		event.currentTarget.focus();
		input.setSelectionRange(selectionStart, selectionEnd);
	}

	/** Clearing starts over: what was wrong goes with what was written. */
	function clear() {
		if (!input) return;
		left = false;
		held = undefined;
		empty(input);
		input.focus();
	}

	/** As when the person deletes it all: the product hears it. */
	function empty(field: HTMLInputElement) {
		field.value = '';
		field.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
	}

	/** Only spaces are nothing written: the field is left empty, so the browser finds it missing when it is required. */
	function blank() {
		if (input?.value && !input.value.trim() && !input.readOnly && !input.matches(':disabled')) empty(input);
	}

	$effect(() =>
		onForm(input, {
			sent() {
				check();
				visible = false;
			},
			reset() {
				leaving?.forget();
				left = false;
				held = undefined;
			}
		})
	);

	const start = $derived(prefix ?? (type === 'money' ? signOf(currency) : undefined));
	const drawing = $derived(start ? undefined : (icon ?? (type === 'search' ? SEARCH : undefined)));
	/** The field ends in one button: a search and a password bring theirs. */
	const button = $derived(type === 'search' ? 'clear' : type === 'password' ? 'eye' : action ? 'action' : undefined);
	const unit = $derived(button ? undefined : (suffix ?? (type === 'percent' ? '%' : type === 'money' && showCurrency ? currency : undefined)));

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

	/** The last value this field gave: any other one was put by the product. */
	let given: unknown = untrack(() => value);
	function set(next: number | string | null) {
		given = next;
		value = next as typeof value;
	}

	// What the product puts goes over what was written. When it empties the field, as after saving, nobody has touched it yet
	$effect.pre(() => {
		if (Object.is(value, given)) return;
		given = value;
		draft = undefined;
		if (own === null || own === '') {
			leaving?.forget();
			left = false;
			held = undefined;
		}
	});

	/** A number over its `maxlength`, unless it is getting shorter: the browser would also count the commas of the format. */
	const tooLong = (text: string) => rest.maxlength != null && lengthOf(text, currency) > Math.max(rest.maxlength, lengthOf(shown, currency));

	function take(text: string) {
		frame?.typed();
		if (!numeric) return set(text === '' ? null : text);
		// What the browser writes without asking, as when it fills a form: the field goes back to what it had
		// Deleting is never refused: what is left can be of a number that the product gave
		if (inserted !== '' && (!goesIn(text, currency, negative) || tooLong(text))) return;
		const before = draft && draft.value === value ? draft.followed : shown;
		const followed = follow(before, text, inserted === undefined ? undefined : { inserted, end: input?.selectionEnd ?? text.length });
		const { value: number, decimals } = readNumber(followed, currency);
		draft = { text, followed, decimals, value: number };
		set(number);
		if (held !== problem) held = undefined;
	}

	let tries: ReturnType<typeof onTry> | undefined;
	$effect(() => {
		if (!input) return;
		const mine = (tries = onTry(input, blank));
		return () => mine.stop();
	});

	/**
	 * Its form cannot be sent for this field: it says why in its place, and not in the bubble of the browser. The product can also be only
	 * asking, while the person writes: then the field being written says nothing yet, and the focus is not taken from where it is.
	 */
	function refuse(event: Event) {
		if (!input) return;
		const tried = !!tries?.now();
		const writing = isWriting(input);
		if (tried || !writing || !input.matches(':focus')) check();
		if (!problem) return;
		event.preventDefault();
		if (writing && !tried) return;
		if (firstWrong(input)) input.focus();
		// The browser goes afterwards to the first field that did not stop its bubble, even if it comes later
		setTimeout(() => input && firstWrong(input) && input.focus());
	}

	/** Leaving the field writes the format of its number; what could not be read stays as it is, to be corrected. */
	function leave() {
		blank();
		leaving?.left();
		if (own === null) return;
		draft = undefined;
	}

	/** Its own button is part of the field: only going to another place is leaving it. */
	function away(event: FocusEvent) {
		if (!input?.parentElement?.contains(event.relatedTarget as Node | null)) leave();
	}

	/** Pressing the button does not take the focus from what is typed, also in Safari, where a button takes none and the field would lose it. */
	const stay = (event: MouseEvent) => event.preventDefault();

	/** Refuses what a number is not written with before it goes in, so the cursor does not move. */
	function ask(event: InputEvent & { currentTarget: HTMLInputElement }) {
		if (!numeric) return;
		const data = event.data ?? event.dataTransfer?.getData('text/plain');
		asked = data == null || event.inputType.startsWith('history') ? undefined : { how: event.inputType, data };
		if (event.data === null) return;
		const { value: text, selectionStart, selectionEnd } = event.currentTarget;
		const next = text.slice(0, selectionStart ?? text.length) + event.data + text.slice(selectionEnd ?? text.length);
		if (!goesIn(event.data, currency, negative) || tooLong(next)) event.preventDefault();
	}
</script>

<FieldFrame bind:this={frame} {label} for={id} {optional} {help} count={count?.(numeric ? lengthOf(shown, currency) : shown.length, rest.maxlength ?? undefined)} error={wrong} {checking} {success}>
	{#snippet children({ answer, describedby })}
		<div class={['t-affix t-affix--fit', button && 't-affix--end', small && 't-field--small']} style:--pre={room(start, startWidth)} style:--suf={room(unit, endWidth)}>
			{#if start}<span class="pre" use:measure={(width) => (startWidth = width)}>{start}</span>{:else if drawing}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={drawing} /></svg>{/if}
			<!-- The keyboards of numbers of the iPhone have no minus sign: a number that can be under zero takes the whole one -->
			<input
				autocomplete={FILLED[type]}
				inputmode={numeric && !negative ? (places > 0 ? 'decimal' : 'numeric') : undefined}
				{...rest}
				name={numeric && !bare ? undefined : rest.name}
				maxlength={numeric ? undefined : rest.maxlength}
				{id}
				class={['t-input', answer === 'error' && 'is-error', answer === 'success' && 'is-ok']}
				aria-invalid={answer === 'error' ? 'true' : rest['aria-invalid']}
				type={numeric || visible ? 'text' : type}
				bind:this={input}
				bind:value={() => shown, take}
				oninputcapture={(event) => {
					hear(event);
					rest.oninputcapture?.(event);
				}}
				onbeforeinput={(event) => {
					ask(event);
					rest.onbeforeinput?.(event);
				}}
				onkeydown={(event) => {
					// Enter confirms what is written, also without a form
					if (event.key === 'Enter' && !event.isComposing) check();
					rest.onkeydown?.(event);
				}}
				onblur={(event) => {
					away(event);
					rest.onblur?.(event);
				}}
				oninvalid={(event) => {
					refuse(event);
					rest.oninvalid?.(event);
				}}
				aria-describedby={[describedby, rest['aria-describedby']].filter(Boolean).join(' ') || undefined}
			/>
			{#if numeric && rest.name && !bare}<input type="hidden" name={rest.name} value={sent} form={rest.form} disabled={rest.disabled} />{/if}
			{#if button === 'clear'}
				<button type="button" class={['t-fieldbtn', (!shown || rest.disabled || rest.readonly) && 'is-out']} aria-label={clearLabel} onmousedown={stay} onblur={away} onclick={clear}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg></button>
			{:else if button === 'eye'}
				<button type="button" class="t-fieldbtn" aria-label={visible ? hideLabel : showLabel} disabled={rest.disabled} onmousedown={stay} onblur={away} onclick={toggle}>
					<span class="t-swap">
						<svg class={['t-ico', visible && 'is-out']} viewBox="0 -960 960 960" aria-hidden="true"><path d={EYE} /></svg>
						<svg class={['t-ico', !visible && 'is-out']} viewBox="0 -960 960 960" aria-hidden="true"><path d={EYE_OFF} /></svg>
					</span>
				</button>
			{:else if action}
				<button type="button" class="t-fieldbtn" aria-label={action.label} disabled={rest.disabled} onmousedown={stay} onblur={away} onclick={action.onclick}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={action.icon} /></svg></button>
			{:else if unit}<span class="suf" use:measure={(width) => (endWidth = width)}>{unit}</span>{/if}
		</div>
	{/snippet}
</FieldFrame>
