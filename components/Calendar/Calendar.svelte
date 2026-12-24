<script module lang="ts">
	/** What an arrow moves: what the title says. */
	export type Step = 'month' | 'year' | 'years';
</script>

<script lang="ts">
	import { flushSync, tick, untrack } from 'svelte';
	import '../shared/hold.js';
	import { FIRST, LAST, addDays, addMonths, firstOfMonth, isWithin, monthOf, readDay, today, weekday, weeksOf, within, writer, yearOf, type Day } from '../shared/dates';
	import { milliseconds, token } from '../shared/motion';

	interface Props {
		/** The day that is chosen, as `YYYY-MM-DD`. */
		value?: string | null;
		/** The first and the last day that can be chosen, as `YYYY-MM-DD`. */
		min?: string;
		max?: string;
		/** The language of the names of the months and the days. */
		locale: string;
		/** What touching the title does, for a screen reader. */
		yearsLabel: string;
		/** The names of the arrows, from what they move: a month, a year or 20 years. */
		prevLabel: (step: Step) => string;
		nextLabel: (step: Step) => string;
		/** A day was touched, also one of the months next to the one that is seen. */
		onpick?: (day: string) => void;
	}

	let { value, min, max, locale, yearsLabel, prevLabel, nextLabel, onpick }: Props = $props();

	const LEFT = 'M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z';
	const RIGHT = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';
	const DOWN = 'M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z';

	const chosen = $derived(readDay(value));
	const first = $derived(readDay(min) ?? FIRST);
	const last = $derived(readDay(max) ?? LAST);
	let now = $state(today());

	/** What the calendar shows, and the day it is at: its month, its year and its 20 years are the ones that are seen. */
	interface Seen {
		view: 'days' | 'years' | 'months';
		at: Day;
	}
	/** What was asked for; it is seen once what was there has left. */
	let wanted = $state.raw<Seen>({ view: 'days', at: today() });
	let seen = $state.raw<Seen>({ view: 'days', at: today() });
	/** The day it was at when the title opened the years: the title again goes back to it. */
	let from = $state.raw<Day>(today());

	/** Goes to the month of the chosen day, or to the one of today. */
	export function start() {
		stop();
		now = today();
		wanted = seen = { view: 'days', at: within(chosen ?? now, first, last) };
	}

	let body = $state<HTMLElement>();
	let heading = $state<HTMLElement>();
	/** Takes the focus to where it is: a day, a year or a month. */
	export function focus() {
		body?.querySelector<HTMLElement>('button[tabindex="0"]')?.focus();
	}

	const YEARS = 20;
	const pageOf = (day: Day) => Math.floor(yearOf(day) / YEARS) * YEARS;

	let step = 0;
	let moving: Animation[] = [];
	let leaving = false;
	/** Leaves what moves where it is going. Says whether something was moving. */
	function stop(): boolean {
		const was = moving.length > 0;
		step++;
		for (const one of moving) one.cancel();
		moving = [];
		leaving = false;
		return was;
	}
	$effect(() => () => void stop());

	/** The month, the year or the 20 years of what is shown. */
	const pageIn = ({ view, at }: Seen) => (view === 'days' ? firstOfMonth(at) : view === 'months' ? yearOf(at) : pageOf(at));

	/** Draws what was asked for. */
	function settle() {
		const inside = body?.contains(document.activeElement);
		seen = wanted;
		flushSync();
		// What had the focus may be gone
		if (inside) focus();
	}

	/**
	 * Goes to another view as a sheet goes to a section: its title and its content leave together to one side, and the new ones come
	 * from the other. To another month, year or 20 years only the content moves, to the side of the arrow, and the title fades in its place.
	 * `side` is 1 when it goes on and -1 when it goes back. Asked again on the way, it goes at once to the last one.
	 */
	function go(next: Seen, side: 1 | -1) {
		const turns = next.view !== wanted.view;
		const same = !turns && pageIn(next) === pageIn(wanted);
		wanted = next;
		if (same) return void (leaving || settle());
		const was = stop();
		if (!body?.animate || !heading) return settle();
		const [content, name] = [body, heading];
		const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
		const reach = parseFloat(token(content, '--move-reveal')) || 0;
		const fades = calm || !turns;
		const out = calm ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-reach * side}px)` }];
		const come = calm ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translateX(${reach * side}px)` }, { opacity: 1, transform: 'none' }];
		const outName = fades ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-reach * side}px)` }];
		const comeName = fades ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translateX(${reach * side}px)` }, { opacity: 1, transform: 'none' }];
		const mine = step;
		const after = (then: () => void) =>
			void Promise.all(moving.map((one) => one.finished)).then(
				() => mine === step && then(),
				() => {}
			);
		const arrive = () => {
			const gone = moving;
			leaving = false;
			settle();
			for (const one of gone) one.cancel();
			const timing = { duration: milliseconds(token(content, '--motion-base')), easing: token(content, '--ease-out') };
			moving = [content.animate(come, timing), name.animate(comeName, timing)];
			after(() => (moving = []));
		};
		if (was) return arrive();
		leaving = true;
		const timing = { duration: milliseconds(token(content, '--motion-fast')), easing: token(content, '--ease-in'), fill: 'forwards' as const };
		moving = [content.animate(out, timing), name.animate(outName, timing)];
		after(arrive);
	}

	/** The same day of another month, or the nearest one that can be chosen. */
	const near = (months: number) => within(addMonths(wanted.at, months), first, last);

	function turn() {
		if (wanted.view !== 'days') return go({ view: 'days', at: from }, -1);
		from = wanted.at;
		go({ view: 'years', at: wanted.at }, 1);
	}

	const STEPS: Record<Seen['view'], { step: Step; months: number }> = { days: { step: 'month', months: 1 }, months: { step: 'year', months: 12 }, years: { step: 'years', months: YEARS * 12 } };
	const unit = $derived(STEPS[wanted.view].step);
	/** Whether there is a day to choose before or after what is seen. */
	const more = $derived.by(() => {
		const { view, at } = wanted;
		if (view === 'days') return { before: first < firstOfMonth(at), after: last.slice(0, 7) > at.slice(0, 7) };
		if (view === 'months') return { before: yearOf(first) < yearOf(at), after: yearOf(last) > yearOf(at) };
		return { before: pageOf(first) < pageOf(at), after: pageOf(last) > pageOf(at) };
	});
	function move(side: 1 | -1) {
		if (side < 0 ? more.before : more.after) go({ view: wanted.view, at: near(side * STEPS[wanted.view].months) }, side);
	}

	/** The keys of a grid: the arrows go by one and by row, Home and End to the ends of the row, and Page Up and Page Down do what the arrows of the title do. */
	function onkeydown(event: KeyboardEvent) {
		if (event.ctrlKey || event.metaKey || event.altKey) return;
		const { view, at } = wanted;
		const wide = view === 'days' ? 7 : view === 'years' ? 4 : 3;
		const column = view === 'days' ? weekday(at) : view === 'years' ? (yearOf(at) - pageOf(at)) % wide : monthOf(at) % wide;
		const ones: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -wide, ArrowDown: wide, Home: -column, End: wide - 1 - column };
		const pages: Record<string, number> = { PageUp: -1, PageDown: 1 };
		let next: Day;
		if (event.key in ones) next = view === 'days' ? within(addDays(at, ones[event.key]), first, last) : near(ones[event.key] * (view === 'years' ? 12 : 1));
		else if (event.key in pages) next = near(pages[event.key] * (view === 'days' && event.shiftKey ? 12 : STEPS[view].months));
		else return;
		event.preventDefault();
		if (next !== at) go({ view, at: next }, next > at ? 1 : -1);
	}

	start();

	const capital = (text: string) => text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
	const month = $derived(writer(locale, { month: 'long' }));
	const full = $derived(writer(locale, { dateStyle: 'full' }));
	const long = $derived(writer(locale, { weekday: 'long' }));
	const short = $derived(writer(locale, { weekday: 'short' }));

	const at = $derived(seen.at);
	const weeks = $derived(weeksOf(at));
	const title = $derived(seen.view === 'days' ? `${capital(month(at))} ${yearOf(at)}` : seen.view === 'months' ? `${yearOf(at)}` : `${pageOf(at)} – ${pageOf(at) + YEARS - 1}`);

	/** A year or a month to choose. */
	interface Choice {
		text: string;
		/** How many months it is from where the calendar is. */
		away: number;
		off: boolean;
		on: boolean;
		now: boolean;
	}
	const years = $derived(
		Array.from({ length: YEARS }, (_, i): Choice => {
			const year = pageOf(at) + i;
			return { text: String(year), away: (year - yearOf(at)) * 12, off: year < yearOf(first) || year > yearOf(last), on: year === yearOf(from), now: year === yearOf(now) };
		})
	);
	const months = $derived(
		Array.from({ length: 12 }, (_, i): Choice => {
			const day = addMonths(firstOfMonth(at), i - monthOf(at));
			return { text: capital(month(day)), away: i - monthOf(at), off: day < firstOfMonth(first) || day > last, on: i === monthOf(from), now: day === firstOfMonth(now) };
		})
	);
	/** The last day it was given or gave: with another one, put by the product, it goes to its month. */
	let known = untrack(() => value);
	$effect(() => {
		if (value === known) return;
		known = value;
		const inside = body?.contains(document.activeElement);
		untrack(start);
		if (inside) void tick().then(focus);
	});

	/** While what was there leaves, a finger or a mouse chooses nothing, and Enter chooses where the keys already asked to go. */
	const asked = (event: MouseEvent) => leaving && !event.detail && wanted.view === seen.view;
	function pick(day: Day, event: MouseEvent) {
		if (asked(event)) day = wanted.at;
		else if (leaving) return;
		if (!isWithin(day, first, last)) return;
		// The month stays as it is while the calendar goes away
		known = day;
		onpick?.(day);
	}
	function choose(one: Choice, view: Seen['view'], event: MouseEvent) {
		const here = asked(event);
		if (!here && (leaving || one.off)) return;
		go({ view, at: here ? wanted.at : near(one.away) }, view === 'days' ? -1 : 1);
	}
	const rows = (all: Choice[], wide: number) => Array.from({ length: all.length / wide }, (_, i) => all.slice(i * wide, (i + 1) * wide));
</script>

{#snippet arrow(on: boolean, label: string, icon: string, side: 1 | -1)}
	<button type="button" class={['t-iconbtn t-iconbtn--plain', !on && 'is-disabled']} aria-label={label} aria-disabled={on ? undefined : 'true'} onclick={() => move(side)}>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={icon} /></svg>
	</button>
{/snippet}

{#snippet choices(all: Choice[], wide: number, name: string, next: Seen['view'])}
	<div class={['t-cal-choices', wide === 3 && 't-cal-choices--months']} role="grid" aria-label={name}>
		{#each rows(all, wide) as row, i (i)}
			<div role="row">
				{#each row as one (one.text)}
					<div role="gridcell" aria-selected={one.on}>
						<button
							type="button"
							class={[one.on && 'is-on']}
							tabindex={one.away === 0 ? 0 : -1}
							aria-current={one.now ? 'date' : undefined}
							aria-disabled={one.off ? 'true' : undefined}
							onclick={(event) => choose(one, next, event)}><span>{one.text}</span></button
						>
					</div>
				{/each}
			</div>
		{/each}
	</div>
{/snippet}

<div class="t-cal-head">
	{@render arrow(more.before, prevLabel(unit), LEFT, -1)}
	<button type="button" class="t-cal-title" aria-expanded={wanted.view !== 'days'} aria-label={seen.view === 'days' ? `${title}, ${yearsLabel}` : undefined} onclick={turn}>
		<span class="t-cal-name" bind:this={heading}><span aria-live="polite">{title}</span><svg class={['t-ico', seen.view !== 'days' && 'is-up']} viewBox="0 -960 960 960" aria-hidden="true"><path d={DOWN} /></svg></span>
	</button>
	{@render arrow(more.after, nextLabel(unit), RIGHT, 1)}
</div>
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="t-cal-body" bind:this={body} {onkeydown}>
	{#if seen.view === 'years'}
		{@render choices(years, 4, title, 'months')}
	{:else if seen.view === 'months'}
		{@render choices(months, 3, title, 'days')}
	{:else}
		<div class="t-cal-days" role="grid" aria-label={title}>
			<div class="t-cal-week" role="row">
				{#each weeks[0] as day, i (i)}<span role="columnheader" aria-label={long(day!)}>{capital([...short(day!)].slice(0, 2).join(''))}</span>{/each}
			</div>
			<!-- Every month is drawn anew: a week that both have would go from gray to black before the eyes -->
			{#key at.slice(0, 7)}
				{#each weeks as week, i (i)}
					<div role="row">
						{#each week as day, i (i)}
							{#if day}
								<div role="gridcell" aria-selected={day === chosen}>
									<button
										type="button"
										class={[monthOf(day) !== monthOf(at) && 'is-out', day === chosen && 'is-on']}
										tabindex={day === at ? 0 : -1}
										data-day={day}
										aria-current={day === now ? 'date' : undefined}
										aria-disabled={isWithin(day, first, last) ? undefined : 'true'}
										aria-label={full(day)}
										onclick={(event) => pick(day, event)}><span>{Number(day.slice(8))}</span></button
									>
								</div>
							{:else}<div role="gridcell"></div>{/if}
						{/each}
					</div>
				{/each}
			{/key}
		</div>
	{/if}
</div>
