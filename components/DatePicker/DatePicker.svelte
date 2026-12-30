<script module lang="ts">
	const BEFORE = { month: 'Mes anterior', year: 'Año anterior', years: '20 años antes' };
	const AFTER = { month: 'Mes siguiente', year: 'Año siguiente', years: '20 años después' };
</script>

<script lang="ts">
	import { flushSync, untrack } from 'svelte';
	import '../shared/hold.js';
	import { anchored } from '../shared/anchored.svelte';
	import { answers } from '../shared/answers.svelte';
	import { LAST, readDay, writer } from '../shared/dates';
	import { ownPanel } from '../shared/own-panel.svelte';
	import { rangeBox } from '../shared/range-box';
	import Calendar from '../Calendar/Calendar.svelte';
	import FieldFrame from '../FieldFrame/FieldFrame.svelte';

	interface Props {
		/** The day, as `YYYY-MM-DD`. Emptied, it is `null`. */
		value?: string | null;
		label: string;
		/** 32 on a computer with a mouse, for a tool bar or the filters of a table. On a screen that is touched it stays as any field. */
		small?: boolean;
		help?: string;
		/** That it can be left empty, in the words of the product: `opcional`. */
		optional?: string;
		/** What is wrong, in the words of the product. It shows after leaving the field or when its form is sent. */
		error?: string;
		/** The product sets it when the form is sent, so the error shows even if nobody touched the field. */
		submitted?: boolean;
		/** The first and the last day that can be chosen, as `YYYY-MM-DD`. */
		min?: string;
		max?: string;
		/** What is wrong with a day before `min` or after `max`, in the words of the product. It wins over `error`. */
		invalidText?: (why: 'min' | 'max') => string;
		/** What the browser hears of a day the field cannot take, when `invalidText` does not say it. */
		refusedText?: string;
		/** The name the day is sent with in its form, also without JavaScript. */
		name?: string;
		/** The id of its form, when it is not inside it. */
		form?: string;
		id?: string;
		required?: boolean;
		disabled?: boolean;
		/** What the field says without a day. */
		placeholder?: string;
		/** The name of the button that leaves it empty, which only an `optional` one has. */
		clearLabel?: string;
		/** The language of the names of the months and the days. */
		locale?: string;
		/** What touching the month of the calendar does, for a screen reader. */
		yearsLabel?: string;
		/** The names of the arrows of the calendar, from what they move: a month, a year or 20 years. */
		prevLabel?: (step: 'month' | 'year' | 'years') => string;
		nextLabel?: (step: 'month' | 'year' | 'years') => string;
	}

	let { value = $bindable(), label, small = false, help, optional, error, submitted = false, min, max, invalidText, refusedText = 'Revisa esta fecha.', name, form, id: given, required = false, disabled = false, placeholder = 'Elige un día', clearLabel = 'Borrar', locale = 'es-MX', yearsLabel = 'Elegir año', prevLabel = (step) => BEFORE[step], nextLabel = (step) => AFTER[step] }: Props = $props();

	const CALENDAR =
		'M200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Zm0-480h560v-80H200v80Zm0 0v-80 80Z';

	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';

	const uid = $props.id();
	/** A box of a range is half as wide: its day is short, and on a phone the calendar of the device empties it. */
	const box = rangeBox();
	const id = $derived(given ?? uid);

	let wrap = $state<HTMLElement>();
	let input = $state<HTMLInputElement>();
	let button = $state<HTMLButtonElement>();
	let panel = $state<HTMLElement>();
	let calendar = $state<ReturnType<typeof Calendar>>();

	/** The calendar is the one of Telar and not the one of the device. It is known in the page: the server draws the field of the browser. */
	const panels = ownPanel({
		get input() {
			return input;
		},
		get control() {
			return button;
		}
	});
	const own = $derived(panels.own);
	const clears = $derived(!!optional && (!box || own));

	const day = $derived(readDay(value));
	const written = $derived(writer(locale, { dateStyle: box ? 'medium' : 'long' }));

	let open = $state(false);
	/** The calendar is in the page only from when it opens to when it has gone: closed, it would still make the page longer. */
	let drawn = $state(false);
	const place = anchored({
		start: !box?.last,
		over: true,
		get wrap() {
			return wrap;
		},
		get trigger() {
			return button;
		},
		get panel() {
			return panel;
		},
		get open() {
			return open;
		},
		set open(next) {
			open = next;
		}
	});

	function toggle() {
		if (open) button?.focus();
		else {
			drawn = true;
			flushSync();
			calendar?.start();
		}
		place.toggle();
	}

	// What can no longer change has nothing to choose, and a phone has its own calendar
	$effect(() => {
		if ((disabled || !own) && open) place.close(false);
	});

	/** A day is all it asks for: choosing it closes the calendar. */
	function pick(next: string) {
		if (input?.matches(':disabled')) return;
		take(next);
		button?.focus();
		place.close(false);
	}

	function clear() {
		take('');
		(own ? button : input)?.focus();
		if (open) place.close(false);
	}

	$effect(() => {
		if (place.shown) calendar?.focus();
		else if (drawn && !open) {
			const going = panel?.parentElement?.getAnimations?.() ?? [];
			void Promise.allSettled(going.map((one) => one.finished)).then(() => {
				if (!open) drawn = false;
			});
		}
	});

	/** The focus left the field and its calendar, which are one: from one to the other is not leaving. */
	function away() {
		// Closing the calendar gives the focus back in another turn
		setTimeout(() => {
			if (!wrap || wrap.contains(document.activeElement)) return;
			// A press on the name of the field leaves the focus nowhere until its click, which closes the calendar
			if (open && document.activeElement === document.body) return;
			if (open) place.close(false);
			answer.left();
		});
	}

	const problem = $derived.by((): 'min' | 'max' | undefined => {
		// What nobody can change does not keep the form either
		if (disabled || !day) return undefined;
		const [first, last] = [readDay(min), readDay(max)];
		if (first && day < first) return 'min';
		return last && day > last ? 'max' : undefined;
	});
	const answer = answers({
		get input() {
			return input;
		},
		get control() {
			return own ? button : input;
		},
		get empty() {
			return !day;
		},
		get submitted() {
			return submitted;
		},
		get error() {
			return error;
		},
		get problem() {
			return problem && { said: invalidText?.(problem), refused: invalidText?.(problem) || refusedText };
		}
	});

	/** The last day this field gave: any other one was put by the product. */
	let picked = untrack(() => value);
	function take(text: string) {
		value = picked = readDay(text) ?? null;
		// What is no day does not stay written either
		if (text && !value && input) input.value = '';
	}
	// When the product empties the field, as after saving, it starts over
	$effect.pre(() => {
		if (value === picked) return;
		picked = value;
		if (!value) answer.fresh();
	});
</script>

<FieldFrame {label} for={id} {optional} {help} error={answer.wrong}>
	{#snippet children({ answer: said, labelledby, describedby })}
		<!-- It takes the focus of a press that lands on no button, and in Safari of any press, so it stays inside -->
		<!-- svelte-ignore a11y_no_static_element_interactions, a11y_no_noninteractive_tabindex -->
		<div bind:this={wrap} style="position:relative;outline:none" tabindex={own && !box?.disabled ? -1 : undefined} onkeydown={place.onescape} onfocusout={away}>
			<div class={['t-affix', clears && 't-affix--end', small && 't-field--small']}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CALENDAR} /></svg>
				<!-- The field of the browser is always what its form sends. On a phone it opens the calendar of the device; with the calendar
				     of Telar it stays under its button, where nobody reaches it -->
				<input
					bind:this={input}
					id={own ? undefined : id}
					class={['t-input', own && 't-picker-native', said === 'error' && !own && 'is-error']}
					type="date"
					{name}
					{form}
					{min}
					max={max ?? LAST}
					{required}
					{disabled}
					bind:value={() => day ?? '', take}
					tabindex={own ? -1 : undefined}
					inert={own}
					aria-hidden={own ? 'true' : undefined}
					aria-invalid={said === 'error' ? 'true' : undefined}
					aria-describedby={own ? undefined : describedby}
					oninvalid={answer.refuse}
				/>
				{#if own}
					<button
						bind:this={button}
						type="button"
						{id}
						class={['t-input t-date', !day && 'is-empty', said === 'error' && 'is-error']}
						{disabled}
						aria-haspopup="dialog"
						aria-expanded={open}
						aria-labelledby="{labelledby} {uid}-day"
						aria-describedby={describedby}
						onclick={toggle}><span id="{uid}-day">{day ? written(day) : placeholder}</span></button
					>
				{/if}
				{#if clears}
					<button type="button" class={['t-fieldbtn', (!day || disabled) && 'is-out']} aria-label={clearLabel} onclick={clear}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg></button>
				{/if}
			</div>
			{#if own && drawn}
				<div
					class={['t-menu-wrap', place.left !== undefined && 't-menu-wrap--start', place.up && 't-menu-wrap--up', !place.shown && 'is-closed']}
					inert={!place.shown}
					style:left={place.left === undefined ? undefined : `${place.left}px`}
					style:top={place.top === undefined ? undefined : `${place.top}px`}
				>
					<div bind:this={panel} class="t-cal" role="dialog" aria-labelledby={labelledby}>
						<Calendar bind:this={calendar} {value} {min} {max} {locale} {yearsLabel} {prevLabel} {nextLabel} onpick={pick} />
					</div>
				</div>
			{/if}
		</div>
	{/snippet}
</FieldFrame>
