<script lang="ts" module>
	/** The controls that a Slider of this page has already taken: the others are the ones a server drew. */
	const mine = new WeakSet<Element>();
</script>

<script lang="ts" generics="V extends number | string = number">
	import { flushSync, untrack } from 'svelte';
	import '../shared/hold.js';
	import { onForm } from '../shared/form';
	import FieldFrame from '../FieldFrame/FieldFrame.svelte';
	import { warnOnce } from '../shared/deprecated';
	import { decimalsIn, decimalsOf, sayNumber } from '../shared/number';

	interface Props {
		/** What is chosen, over the bar. With the value over the circle it is only heard. */
		label: string;
		/** The value chosen. Bindable. Without it, it starts at the least one. */
		value?: V;
		/** Two circles, for what is between a start and an end. */
		range?: boolean;
		/** The two ends of a range. Bindable. Without them, it is all of the bar. */
		start?: V;
		end?: V;
		/** The least distance between the two ends. With a list, in places of it. */
		minGap?: number;
		/** The name of each circle of a range, for a screen reader. */
		startLabel?: string;
		endLabel?: string;
		/** The word between the two values of a range. */
		separator?: string;
		/** The least and the most it can be. */
		min?: number;
		max?: number;
		/** How far apart the values where it stops are. With `any` it stays where it is let go. */
		step?: number | 'any';
		/** The values it goes through, as far from one another whatever they are, instead of `min`, `max` and `step`. One can have its name. */
		values?: (V | { value: V; label?: string })[];
		/** A dot in each place where it stops or, with a list, only in those values. One can have a text under it. */
		marks?: boolean | (V | { value: V; label?: string })[];
		/** Where the color comes from instead of the start, for more and less: the 0 of -50 to 50. Not in a range. */
		origin?: V;
		/** What each end of the bar means, under it. */
		startText?: string;
		endText?: string;
		/** How its value is written, as in `Field`. */
		type?: 'number' | 'money' | 'percent';
		/** How many decimals it shows. An amount shows the ones of its currency. */
		decimals?: number;
		/** The currency of an amount, like `MXN`. */
		currency?: string;
		/** The words of a value that is not only a number, like «45 min»: they are seen and heard. */
		valueText?: (value: V) => string;
		/** Where its value is read, always: next to the name, or over the circle, where there is no name over the bar. */
		valuePlace?: 'label' | 'thumb';
		/** One button at each side, less and more, to go little by little. */
		buttons?: boolean;
		decreaseLabel?: string;
		increaseLabel?: string;
		/** A circle of 16 and a bar of 4, for a tight place. A finger still has 44. */
		size?: 'small' | 'default';
		help?: string;
		/** What is wrong, in the words of the product. It shows at once. */
		error?: string;
		/** The name its value is sent with in a form. In a range each end has its own. */
		name?: string;
		startName?: string;
		endName?: string;
		/** It is seen but not moved, and not sent. */
		disabled?: boolean;
		/** A person let it go in another value: the moment to save it. A range gives its start and its end. */
		onchange?: ((value: V) => void) | ((start: V, end: V) => void);
	}
	type OfRange = 'range' | 'start' | 'end' | 'minGap' | 'startLabel' | 'endLabel' | 'separator' | 'startName' | 'endName';
	/** One value or a range, never the two. */
	type One = Omit<Props, OfRange | 'onchange'> & { [name in OfRange]?: undefined } & { onchange?: (value: V) => void };
	type Range = Omit<Props, 'range' | 'value' | 'name' | 'origin' | 'valuePlace' | 'buttons' | 'decreaseLabel' | 'increaseLabel' | 'startLabel' | 'endLabel' | 'onchange'> & { range: true; value?: undefined; name?: undefined; origin?: undefined; valuePlace?: 'label'; buttons?: false; decreaseLabel?: undefined; increaseLabel?: undefined; startLabel: string; endLabel: string; onchange?: (start: V, end: V) => void };

	let { label, value = $bindable(), range = false, start = $bindable(), end = $bindable(), minGap = 0, startLabel, endLabel, separator = 'a', min = 0, max = 100, step = 1, values, marks = false, origin, startText, endText, type = 'number', decimals, currency = 'MXN', valueText, valuePlace = 'label', buttons = false, decreaseLabel = 'Menos', increaseLabel = 'Más', size = 'default', help, error, name, startName, endName, disabled = false, onchange }: One | Range = $props();

	const uid = $props.id();
	const MINUS = 'M200-440v-80h560v80H200Z';
	const PLUS = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';

	/** With a list, a place is the one of a value in it, so all of them are as far from one another; without it, a place is the value itself. */
	const list = $derived(values?.map((one) => (typeof one === 'object' ? one : { value: one, label: undefined })));
	const free = $derived(!list && step === 'any');
	const by = $derived(!list && typeof step === 'number' && step > 0 ? step : 1);
	const lo = $derived(list ? 0 : min);
	const hi = $derived(list ? Math.max(0, list.length - 1) : Math.max(min, max));
	/** The decimals of the places where it stops: 0.1 + 0.2 is 0.3. */
	const digits = $derived(Math.max(decimalsIn(lo), decimalsIn(by)));
	const tidy = (place: number) => Number(place.toFixed(Math.min(100, digits)));
	/** The last place where it stops, which is under its limit when the steps do not reach it. */
	const top = $derived(free ? hi : tidy(lo + Math.floor((hi - lo) / by + 1e-9) * by));

	/** The nearest place where it can be, the one the browser also gives it. */
	function fit(place: number) {
		const near = free ? place : tidy(lo + Math.round((place - lo) / by) * by);
		return Math.min(top, Math.max(lo, near));
	}
	/** Where a place is along the bar, from 0 to 1. */
	const along = (place: number) => (hi > lo ? (place - lo) / (hi - lo) : 0);

	const placeOf = (one: V | undefined) => (list ? list.findIndex(({ value }) => value === one) : Number(one ?? NaN));
	/** What the product gives at a place. */
	const valueOf = (place: number) => (list ? list[place]?.value : place) as V;

	/** Where the circle of a value is; without a value, or with one that is not a number, at its end of the bar. */
	function spotOf(one: V | undefined, without: number) {
		const place = placeOf(one);
		return Number.isFinite(place) ? fit(place) : without;
	}
	/** The place of each circle. */
	const spots = $derived.by(() => {
		if (!range) return [spotOf(value, lo)];
		const last = spotOf(end, top);
		return [Math.min(spotOf(start, lo), last), last];
	});
	$effect(() => {
		for (const one of range ? [start, end] : [value]) {
			if (one === undefined || one === null) continue;
			const place = placeOf(one);
			if (list && place < 0) warnOnce('Slider', `\`${one}\` is not in its \`values\`: it is drawn at the first one.`);
			else if (place < lo || place > hi) warnOnce('Slider', `a value is out of its limits, ${one} of ${lo} to ${hi}: it is drawn at the nearest one.`);
		}
		if (range && placeOf(start) > placeOf(end)) warnOnce('Slider', 'its `start` is after its `end`: it is drawn at the end.');
	});

	function say(place: number) {
		const one = valueOf(place);
		if (one === undefined) return '';
		const name = list?.[place]?.label;
		if (name !== undefined) return name;
		// Where a finger stops with any step has more decimals than anyone reads
		const read = (free ? Number(place.toFixed(decimals ?? (type === 'money' ? decimalsOf(currency) : 0))) : one) as V;
		if (valueText) return valueText(read);
		return typeof read === 'string' ? read : sayNumber(read as number, type, currency, decimals);
	}
	const text = $derived(spots.map(say).join(` ${separator} `));

	/** More dots than these are a line. */
	const MOST = 101;
	const dots = $derived.by(() => {
		if (Array.isArray(marks)) {
			const all = marks.map((one) => (typeof one === 'object' ? { place: placeOf(one.value), label: one.label } : { place: placeOf(one), label: undefined }));
			const seen = all.filter(({ place }) => place >= lo && place <= hi);
			// Two of the same value, as an average that is also the most, are one: the first with a text
			return seen.filter((one) => one === (seen.find(({ place, label }) => place === one.place && label) ?? seen.find(({ place }) => place === one.place)));
		}
		const steps = Math.round((top - lo) / by);
		return !marks || free || steps >= MOST ? [] : Array.from({ length: steps + 1 }, (_, at) => ({ place: lo + at * by, label: undefined }));
	});
	const named = $derived(dots.filter(({ label }) => label));
	$effect(() => {
		if (marks === true && !dots.length) warnOnce('Slider', 'its `marks` need steps, and no more than 100: give it the list of where they go.');
	});
	/** Where the color comes from, when it is not the start of the bar. */
	const from = $derived(origin === undefined || range ? undefined : along(spotOf(origin, lo)));

	const over = $derived(valuePlace === 'thumb' && !range);
	/** How wide the value over the circle is, so it stops at the ends of the bar. Before it is measured, as in the page the server draws, its letters say about how much. */
	let wide = $state(0);
	function measure(node: HTMLElement) {
		const read = () => (wide = node.offsetWidth);
		read();
		if (typeof ResizeObserver === 'undefined') return;
		const watch = new ResizeObserver(read);
		watch.observe(node);
		return () => watch.disconnect();
	}

	/** Where the circles were when a person began to move one. */
	let was: number[] | undefined;
	/** Takes a circle to the place where it can be that is the nearest one to another. In a range it stops before the other circle. */
	function move(at: number, to: number) {
		was ??= spots;
		let place = fit(to);
		if (range) {
			const other = (spots[1 - at] + (at ? minGap : -minGap) - lo) / by;
			const stop = free ? lo + other * by : tidy(lo + (at ? Math.ceil(other - 1e-9) : Math.floor(other + 1e-9)) * by);
			place = at ? Math.max(place, stop) : Math.min(place, stop);
			// There is no room for that distance
			if (place < lo || place > top) return;
			[start, end] = (at ? [spots[0], place] : [place, spots[1]]).map(valueOf);
		} else value = valueOf(place);
	}
	/** Let go: the product hears it when it is not where it was. */
	function commit() {
		const before = was;
		was = undefined;
		if (before?.some((place, at) => place !== spots[at])) (onchange as ((...all: V[]) => void) | undefined)?.(...spots.map(valueOf));
	}

	// Two controls of the browser, one over the other, do not share a bar: the finger would move the one on top. In a range the bar takes
	// it and moves the nearest circle, and the controls are for the keyboard and the screen reader
	let bar = $state<HTMLElement>();
	let live = $state(false);
	$effect(() => {
		live = true;
	});
	/** The circle a finger has. */
	let held = $state<number>();
	let press: { pointer: number; x: number; y: number } | undefined;
	/** A finger has to go this far to say where it goes. */
	const SLOP = 4;

	function follow({ clientX, clientY, pointerType }: PointerEvent, whole = pointerType !== 'touch') {
		const { left, width } = bar!.getBoundingClientRect();
		const round = (bar!.querySelector<HTMLElement>('.t-slider-thumb')!.offsetWidth / bar!.offsetWidth) * width;
		const [x, y] = [clientX - press!.x, clientY - press!.y];
		// Until a finger goes sideways it can be scrolling the page, and one that went up or down is not for the bar anymore
		if (held === undefined && !whole) {
			if (Math.abs(y) >= SLOP && Math.abs(y) > Math.abs(x)) press = undefined;
			if (!press || Math.abs(x) < SLOP) return;
		}
		const to = lo + (hi - lo) * Math.min(1, Math.max(0, (clientX - left - round / 2) / (width - round)));
		if (held === undefined) {
			const [first, last] = spots;
			// Two in the same place: the one on the side it goes to
			const off = clientX - left - round / 2 - along(first) * (width - round);
			const side = Math.abs(off) > round / 2 ? off : x;
			if (first === last && Math.abs(side) < SLOP) return;
			held = first === last ? +(side > 0) : +(Math.abs(to - last) < Math.abs(to - first));
			bar!.querySelectorAll<HTMLInputElement>('input[type=range]')[held].focus({ preventScroll: true });
		}
		move(held, to);
	}
	function grab(event: PointerEvent) {
		if (!range || press || event.button || !event.isPrimary || bar!.querySelector('input')!.matches(':disabled')) return;
		press = { pointer: event.pointerId, x: event.clientX, y: event.clientY };
		bar!.setPointerCapture(event.pointerId);
		follow(event);
	}
	function release(event: PointerEvent) {
		if (event.pointerId !== press?.pointer) return;
		if (held === undefined && event.type === 'pointerup') follow(event, true);
		press = held = undefined;
		commit();
	}

	const names = $derived(range ? [startName, endName] : [name]);
	/** What the product gave first, where a reset goes back to. */
	const initial = untrack(() => ({ value, start, end }));
	/** Where a person took the circles that the server drew, before the page ran: it is read before Svelte puts the values they came with. */
	const early = [0, 1].map((at) => {
		const drawn = globalThis.document?.getElementById(`${uid}-${at}`);
		return drawn && drawn instanceof HTMLInputElement && !mine.has(drawn) && drawn.value !== drawn.defaultValue ? drawn.valueAsNumber : undefined;
	});
	$effect.pre(() =>
		untrack(() => {
			// The end goes twice: the two could have gone past where the other one was
			for (const at of range ? [1, 0, 1] : [0]) if (early[at] !== undefined) move(at, early[at]);
			commit();
		})
	);
	$effect(() => {
		const controls = () => bar!.querySelectorAll<HTMLInputElement>('input[type=range]');
		void range;
		for (const one of controls()) mine.add(one);
		return onForm(controls()[0], {
			sent() {},
			reset() {
				if (range) [start, end] = [initial.start, initial.end];
				else value = initial.value;
				// The browser has already put its own in each control, also when the value did not change
				flushSync();
				controls().forEach((one, at) => (one.valueAsNumber = spots[at]));
			}
		});
	});

	/** A finger that goes sideways on the bar is only for it: a sheet with the bar inside would go down with it. One that goes up or down is left to what is around. */
	function sideways(node: HTMLElement) {
		let from: Touch | undefined;
		let ours: boolean | undefined;
		const start = (event: TouchEvent) => {
			from = event.touches[0];
			ours = undefined;
		};
		const slide = (event: TouchEvent) => {
			const { clientX, clientY } = event.touches[0];
			const [x, y] = [Math.abs(clientX - from!.clientX), Math.abs(clientY - from!.clientY)];
			if (ours === undefined && Math.max(x, y) >= SLOP) ours = x >= y;
			if (ours !== false) event.stopPropagation();
		};
		node.addEventListener('touchstart', start, { passive: true });
		node.addEventListener('touchmove', slide, { passive: true });
		return () => {
			node.removeEventListener('touchstart', start);
			node.removeEventListener('touchmove', slide);
		};
	}

	const sided = $derived(buttons && !range);
	/** A button goes on while it is held, after a moment. */
	const FIRST = 400;
	const EVERY = 100;
	let delay: ReturnType<typeof setTimeout> | undefined;
	let repeat: ReturnType<typeof setInterval> | undefined;
	/** The press went on by itself, so its click moves nothing more. */
	let went = false;

	/** One step to a side, to the next place where it stops; with any step, a tenth of the bar. */
	function go(side: number) {
		const size = free ? (hi - lo) / 10 : by;
		const at = (spots[0] - lo) / size;
		const next = lo + size * (side > 0 ? Math.floor(at + 1e-6) + 1 : Math.ceil(at - 1e-6) - 1);
		move(0, free ? Number(next.toFixed(6)) : next);
	}
	function stop() {
		clearTimeout(delay);
		clearInterval(repeat);
		delay = repeat = undefined;
		commit();
	}
	function hold(event: PointerEvent, side: number) {
		// The other one can still be held, by another finger
		stop();
		went = false;
		if (event.button) return;
		const on = () => {
			went = true;
			go(side);
			// It is off from here, and hears no release
			if (spots[0] === (side > 0 ? top : lo)) stop();
		};
		delay = setTimeout(() => {
			on();
			if (delay) repeat = setInterval(on, EVERY);
		}, FIRST);
	}
	function click(event: MouseEvent, side: number) {
		// One of the keyboard has no press before it
		if (!went || !event.detail) go(side);
		went = false;
		commit();
	}
	$effect(() => {
		if (!disabled) return;
		press = held = undefined;
		untrack(stop);
	});
	$effect(() => () => {
		clearTimeout(delay);
		clearInterval(repeat);
	});
	/** The control itself says its value while it has the focus: what is seen is only heard with the buttons. */
	let focused = $state(false);
	const said = $derived(sided && !focused ? 'polite' : 'off');
</script>

{#snippet button(side: number, name: string, drawing: string)}
	<button type="button" class="t-slider-go" aria-label={name} disabled={disabled || spots[0] === (side > 0 ? top : lo)} onpointerdown={(event) => hold(event, side)} onpointerup={stop} onpointerleave={stop} onpointercancel={stop} onclick={(event) => click(event, side)}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={drawing} /></svg></button>
{/snippet}

{#snippet points()}{#each dots as { place } (place)}<i class="t-slider-mark" style:--t-slider-at={along(place)}></i>{/each}{/snippet}

{#snippet circle(at: number, name: string | undefined, describedby: string | undefined, wrong: boolean)}
	<!-- Its value goes last: the browser fits it in the limits and the steps it already has -->
	<input
		id="{uid}-{at}"
		type="range"
		min={lo}
		max={hi}
		step={free ? 'any' : by}
		value={spots[at]}
		name={list ? undefined : names[at]}
		{disabled}
		aria-label={name}
		aria-valuetext={say(spots[at])}
		aria-invalid={wrong ? 'true' : undefined}
		aria-describedby={describedby}
		oninput={(event) => {
			const control = event.currentTarget;
			move(at, control.valueAsNumber);
			control.valueAsNumber = spots[at];
		}}
		onchange={commit}
		onfocus={() => (focused = true)}
		onblur={() => (focused = false)}
	/>
	<span class={['t-slider-thumb', held === at && 'is-active']}></span>
	{#if list && names[at]}
		<!-- With a list the control has the place, and what is sent is its value. Until the page runs it goes in a select, which without a script is seen and is where it is chosen -->
		{#if live}<input type="hidden" name={names[at]} value={valueOf(spots[at])} {disabled} />{:else}<select class="t-input" name={names[at]} aria-label={name ?? label} {disabled}>{#each list as one, place (place)}<option value={one.value} selected={place === spots[at]}>{say(place)}</option>{/each}</select>{/if}
	{/if}
{/snippet}

<div
	class={['t-slider', size === 'small' && 't-slider--small', !free && 't-slider--steps', range && 't-slider--range', list && 't-slider--list', from !== undefined && 't-slider--from', sided && 't-slider--sides', live && 'is-live']}
	style:--t-slider-0={along(spots[0])}
	style:--t-slider-1={range ? along(spots[1]) : undefined}
	style:--t-slider-from={from}
	role={range || sided ? 'group' : undefined}
	aria-label={sided && over ? label : undefined}
	aria-labelledby={range || (sided && !over) ? `${uid}-label` : undefined}
>
	{#if !over}
		<div class="t-slider-head">
			{#if range}<span class="t-label" id="{uid}-label">{label}</span>{:else}<label class="t-label" id="{uid}-label" for="{uid}-0">{label}</label>{/if}
			<output class="t-slider-value" for={range ? `${uid}-0 ${uid}-1` : `${uid}-0`} aria-live={said}>{text}</output>
		</div>
	{/if}
	<FieldFrame {help} {error}>
		{#snippet children({ answer, describedby })}
			<div class="t-slider-row">
				{#if sided}{@render button(-1, decreaseLabel, MINUS)}{/if}
				<div class="t-slider-over">
					{#if over}<output class="t-slider-value" for="{uid}-0" aria-live={said} style:--t-slider-half={wide ? `${wide / 2}px` : `${text.length / 2}ch`} {@attach measure}>{text}</output>{/if}
					<!-- svelte-ignore a11y_no_static_element_interactions -->
					<div
						class="t-slider-bar"
						bind:this={bar}
						{@attach sideways}
						onpointerdown={grab}
						onpointermove={(event) => event.pointerId === press?.pointer && follow(event)}
						onpointerup={release}
						onpointercancel={release}
						onmousedown={(event) => range && event.preventDefault()}
					>
						<span class="t-slider-draw">
							<span class="t-slider-track"></span>
							<span class="t-slider-fill"></span>
							{@render points()}
							<span class="t-slider-on">{@render points()}</span>
						</span>
						{@render circle(0, range ? startLabel : over ? label : undefined, describedby, answer === 'error')}
						{#if range}{@render circle(1, endLabel, describedby, answer === 'error')}{/if}
					</div>
				</div>
				{#if sided}{@render button(1, increaseLabel, PLUS)}{/if}
			</div>
			{#if named.length}
				<div class="t-slider-names">{#each named as { place, label } (place)}<span class={[place === lo && 'is-first', place === hi && 'is-last']} style:--t-slider-at={along(place)}>{label}</span>{/each}</div>
			{/if}
			{#if startText || endText}<div class="t-slider-ends"><span>{startText}</span><span>{endText}</span></div>{/if}
		{/snippet}
	</FieldFrame>
</div>
