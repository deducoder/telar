<script module lang="ts">
	/** Why a field does not take a time: it is not one, it is before the first one or after the last one, or its minutes are not offered. */
	export type WhyTime = 'format' | 'min' | 'max' | 'step';
</script>

<script lang="ts">
	import { flushSync, untrack } from 'svelte';
	import '../shared/hold.js';
	import { anchored } from '../shared/anchored.svelte';
	import { answers } from '../shared/answers.svelte';
	import { warnOnce } from '../shared/deprecated';
	import { ownPanel } from '../shared/own-panel.svelte';
	import { rangeBox } from '../shared/range-box';
	import { onForm } from '../shared/form';
	import { DAY, currentTime, limitsOf, nearest, readTime, shownTime, timeOf, typedTime, type Time } from '../shared/times';
	import FieldFrame from '../FieldFrame/FieldFrame.svelte';
	import TimeColumns from '../TimeColumns/TimeColumns.svelte';

	interface Props {
		/** The time, as `HH:MM`. One with seconds is read too, and is `HH:MM` once it is changed. Emptied, it is `null`. */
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
		/** Every how many minutes there is a time to choose, from the start of each hour. */
		step?: 1 | 5 | 10 | 15 | 20 | 30;
		/** The first and the last time that can be chosen, as `HH:MM`. With `max` before `min`, as `18:00` and `02:00`, they cross midnight. */
		min?: string;
		max?: string;
		/** What is wrong with a time the field does not take, in the words of the product. It wins over `error`. */
		invalidText?: (why: WhyTime) => string;
		/** Whether an hour goes from 00 to 23, or has its am or its pm. It only changes how the time is shown, never its `value`; on a phone the device shows it its own way. */
		hourCycle?: 12 | 24;
		/** The name the time is sent with in its form, also without JavaScript. */
		name?: string;
		/** The id of its form, when it is not inside it. */
		form?: string;
		id?: string;
		required?: boolean;
		disabled?: boolean;
		/** What the field says without a time. */
		placeholder?: string;
		/** The name of the button that leaves it empty, which only an `optional` one has. */
		clearLabel?: string;
		/** The names of the columns of the panel. */
		hourLabel?: string;
		minuteLabel?: string;
	}

	let { value = $bindable(), label, small = false, help, optional, error, submitted = false, step = 1, min, max, invalidText, hourCycle = 24, name, form, id: given, required = false, disabled = false, placeholder = 'Elige una hora', clearLabel = 'Borrar', hourLabel = 'Hora', minuteLabel = 'Minuto' }: Props = $props();

	const CLOCK =
		'm612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q133 0 226.5-93.5T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 133 93.5 226.5T480-160Z';

	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';

	const uid = $props.id();
	/** In a box of a range, which is half as wide, the clock of a phone is what empties it. */
	const box = rangeBox();
	const id = $derived(given ?? uid);

	const time = $derived(readTime(value));
	$effect(() => {
		if (value && time === undefined) warnOnce('TimePicker', `the value «${value}» is not a time, so the field is empty. Use \`HH:MM\`, as \`09:05\`.`);
	});
	const limits = $derived(limitsOf(min, max, step));

	let wrap = $state<HTMLElement>();
	/** The field of the browser. */
	let input = $state<HTMLInputElement>();
	/** The one that takes its place where the panel is the one of Telar. */
	let field = $state<HTMLInputElement>();
	let panel = $state<HTMLElement>();
	let columns = $state<ReturnType<typeof TimeColumns>>();

	const panels = ownPanel({
		get input() {
			return input;
		},
		get control() {
			return field;
		}
	});
	const own = $derived(panels.own);
	const clears = $derived(!!optional && (!box || own));

	/** On a touch tablet the keyboard of the screen would cover the panel, so it does not come up; one with keys writes in the field all the same. */
	let quiet = $state(false);
	$effect(() => {
		quiet = !!window.matchMedia?.('(pointer: coarse)').matches;
	});

	/** What is being written, which is not the time yet. */
	let draft = $state<string>();
	const typed = $derived(draft === undefined ? undefined : typedTime(draft, hourCycle, time ?? currentTime(limits.first, limits.last, step)));
	/** The last time that was read from what is being written. */
	let read = $state<Time>();
	/** What the panel shows: what is written, as soon as it is a time. While it is not one yet, as `14:4`, the columns stay where they are. */
	const seen = $derived(read === undefined ? value : timeOf(read));
	/** What was written was not taken: it stays in the field to be corrected, and the time is still the one there was. */
	let refused = $state(false);
	function put(text: string | undefined) {
		draft = text;
		refused = false;
		if (text === undefined || typed !== undefined) read = typed;
	}
	function why(time: Time): WhyTime | undefined {
		const { first, last } = limits;
		const near = nearest(time, first, last);
		// Every time of the day is offered, or the last one is only the last of its step
		const free = last - first + step === DAY || (near === last && last === DAY - step);
		if (near % DAY !== time && !free) return near === first && (last >= DAY || time < first) ? 'min' : 'max';
		return time % step ? 'step' : undefined;
	}
	/** Why what is written cannot be the time. */
	const bad = $derived(!draft?.trim() ? undefined : typed === undefined ? 'format' : why(typed));
	/** What its form would send now: also what is written, since the product can send it while the person is still in the field. */
	const sending = $derived(draft === undefined || bad ? time : typed);
	/** What was written is the time from now on. */
	function settle() {
		if (draft === undefined) return;
		if (bad) return void (refused = true);
		take(typed === undefined ? '' : timeOf(typed));
		put(undefined);
	}
	$effect(() => onForm(input, { sent: settle, reset: () => put(undefined) }));

	const problem = $derived.by(() => {
		// What nobody can change does not keep the form either
		if (disabled) return undefined;
		if (draft !== undefined) return bad;
		return time === undefined ? undefined : why(time);
	});
	/** What Telar says of a time it does not take, when the product does not. */
	function told(why: WhyTime): string {
		const { first, last } = limits;
		const say = (time: Time) => shownTime(time, hourCycle);
		if (why === 'format') return `Escribe una hora, como ${say(nearest(600 + (step === 1 ? 12 : step), first, last))}`;
		if (why === 'step') return `Los minutos van de ${step} en ${step}`;
		if (first === 0) return `Elige ${say(last)} o antes`;
		return last !== DAY - step ? `Elige entre ${say(first)} y ${say(last)}` : `Elige ${say(first)} o más tarde`;
	}

	let open = $state(false);
	/** The columns are in the page only from when they open to when they have gone: closed, they would still make the page longer. */
	let drawn = $state(false);
	/** The panel is as wide as its field, also over the box that holds it. */
	let width = $state(0);
	const measure = () => (width = wrap?.offsetWidth ?? 0);
	const place = anchored({
		start: true,
		over: true,
		get wrap() {
			return wrap;
		},
		get trigger() {
			return field;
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

	/** The focus goes to the columns once they are seen. */
	let entering = false;
	function show(enter = false) {
		if (input?.matches(':disabled')) return;
		if (open) {
			if (enter) columns?.focus();
			return;
		}
		entering = enter;
		drawn = true;
		measure();
		flushSync();
		place.toggle();
		// A panel that is taken over its box loses where its columns were
		columns?.start();
		// What is written now takes the place of what there is
		if (!enter) field?.select();
	}

	$effect(() => {
		if (place.shown) {
			if (entering) columns?.focus();
			entering = false;
		} else if (drawn && !open) {
			const going = panel?.parentElement?.getAnimations?.() ?? [];
			void Promise.allSettled(going.map((one) => one.finished)).then(() => {
				if (!open) drawn = false;
			});
		}
	});

	// What can no longer change has nothing to choose, and a phone has its own clock
	$effect(() => {
		if ((disabled || !own) && open) place.close(false);
	});

	function pressed(event: KeyboardEvent) {
		if (event.target === field && !event.isComposing && ['Enter', 'Escape', 'ArrowDown'].includes(event.key)) {
			settle();
			// Enter sends its form with it in this same turn
			flushSync();
			if (event.key === 'Enter' && problem) answer.check();
		}
		place.onescape(event);
		if (event.defaultPrevented || event.isComposing) return;
		// With its panel open, Enter says that the time is ready, and its form waits for the next one
		if (event.key === 'Enter' && open && !(event.target instanceof HTMLButtonElement)) place.close();
		else if (event.key === 'ArrowDown' && event.target === field) show(true);
		else return;
		event.preventDefault();
	}

	/** The focus left the field and its panel, which are one: from one to the other is not leaving. */
	function away() {
		// Closing the panel gives the focus back in another turn
		setTimeout(() => {
			if (!wrap || wrap.contains(document.activeElement)) return;
			// A press on the name of the field leaves the focus nowhere until its click, which gives it back
			if (open && document.activeElement === document.body) return;
			if (open) place.close(false);
			answer.left();
		});
	}

	const answer = answers({
		get input() {
			return input;
		},
		get control() {
			return own ? field : input;
		},
		get empty() {
			return time === undefined;
		},
		get submitted() {
			return submitted;
		},
		get error() {
			return error;
		},
		get writing() {
			return draft !== undefined && !refused;
		},
		get problem() {
			// It is not said while it is being written, but its form already waits
			return problem && { said: invalidText?.(problem) ?? told(problem), refused: invalidText?.(problem) || told(problem) };
		}
	});

	/** The last time this field gave: any other one was put by the product. */
	let picked = untrack(() => value);
	function take(text: string) {
		value = picked = text || null;
	}
	/** There is something to take away: a time, or what is written. */
	const filled = $derived(!disabled && (draft !== undefined ? !!draft.trim() : time !== undefined));
	function clear() {
		put(undefined);
		take('');
		(own ? field : input)?.focus();
		if (open) place.close(false);
	}

	/** What the band of the columns has now. */
	function pick(next: string) {
		if (input?.matches(':disabled')) return;
		put(undefined);
		take(next);
	}
	// When the product empties the field, as after saving, it starts over
	$effect.pre(() => {
		if (value === picked) return;
		picked = value;
		put(undefined);
		if (!value) answer.fresh();
	});
</script>

<svelte:window onresize={() => open && measure()} />

<FieldFrame {label} for={id} {optional} {help} error={answer.wrong}>
	{#snippet children({ answer: said, labelledby, describedby })}
		<!-- It takes the focus of a press that lands on no number, so it stays inside -->
		<!-- svelte-ignore a11y_no_static_element_interactions, a11y_no_noninteractive_tabindex -->
		<div bind:this={wrap} class="t-time" tabindex={own && !box?.disabled ? -1 : undefined} onkeydown={pressed} onfocusout={away}>
			<div class={['t-affix', clears && filled && 't-affix--end', small && 't-field--small']}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOCK} /></svg>
				<!-- The field of the browser is always what its form sends. On a phone it opens the clock of the device; with the panel of Telar
				     it stays under the one that is written, where nobody reaches it. The browser counts its steps from `min`, so it is always
				     there and is one of the times that are offered -->
				<input
					bind:this={input}
					id={own ? undefined : id}
					class={['t-input', own && 't-picker-native', said === 'error' && !own && 'is-error']}
					type="time"
					{name}
					{form}
					min={timeOf(limits.first)}
					max={timeOf(limits.last)}
					step={step * 60}
					{required}
					{disabled}
					bind:value={() => (sending === undefined ? '' : timeOf(sending)), take}
					tabindex={own ? -1 : undefined}
					inert={own}
					aria-hidden={own ? 'true' : undefined}
					aria-invalid={said === 'error' ? 'true' : undefined}
					aria-describedby={own ? undefined : describedby}
					oninvalid={(event) => {
						settle();
						answer.refuse(event);
					}}
				/>
				{#if own}
					<input
						bind:this={field}
						{id}
						class={['t-input', said === 'error' && 'is-error']}
						type="text"
						role="combobox"
						aria-haspopup="dialog"
						aria-expanded={open}
						autocomplete="off"
						{form}
						{placeholder}
						{disabled}
						spellcheck="false"
						inputmode={quiet ? 'none' : undefined}
						bind:value={() => draft ?? (time === undefined ? '' : shownTime(time, hourCycle)), put}
						aria-invalid={said === 'error' ? 'true' : undefined}
						aria-describedby={describedby}
						onclick={() => show()}
						onblur={settle}
					/>
				{/if}
				{#if clears}
					<button type="button" class={['t-fieldbtn', !filled && 'is-out']} aria-label={clearLabel} onclick={clear}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg></button>
				{/if}
			</div>
			{#if own && drawn}
				<div
					class={['t-menu-wrap', place.left !== undefined && 't-menu-wrap--start', place.up && 't-menu-wrap--up', !place.shown && 'is-closed']}
					inert={!place.shown}
					style:left={place.left === undefined ? undefined : `${place.left}px`}
					style:top={place.top === undefined ? undefined : `${place.top}px`}
				>
					<div bind:this={panel} class="t-times" role="dialog" aria-labelledby={labelledby} style:width="{width}px">
						<TimeColumns bind:this={columns} value={seen} {min} {max} {step} {hourCycle} {hourLabel} {minuteLabel} onpick={pick} />
					</div>
				</div>
			{/if}
		</div>
	{/snippet}
</FieldFrame>
