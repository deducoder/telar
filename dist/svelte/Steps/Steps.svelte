<script lang="ts">
	import { untrack } from 'svelte';
	import '../shared/hold.js';
	import { STATUS_SYMBOLS, symbolMarkup, type Status, type StatusTone } from '../shared/status';

	interface Props {
		/** The steps of the process, in order. The product writes the name and chooses the status; the symbol and the tone are Telar's. */
		steps: { name: string; detail?: string; status: Status }[];
		/** `horizontal` for three to five short names, under a bar: a single step is drawn in vertical. `compact` for a place that is not the one of the process: only the step it is at, over the bar. */
		layout?: 'vertical' | 'horizontal' | 'compact';
		/** What the steps are of, for a screen reader, when no title next to them says it. */
		label?: string;
		/** The words of each status, as they are read after the name of the step. */
		statusLabels?: Partial<Record<Status, string>>;
		/** The detail of the steps that are left, while another one stops the process. */
		heldLabel?: string;
		/** In compact, which step it is at and how many there are. */
		countLabel?: (step: number, total: number) => string;
	}

	let { steps, layout = 'vertical', label, statusLabels, heldLabel = 'En pausa', countLabel = (step, total) => `${step} de ${total}` }: Props = $props();

	const WORDS: Record<Status, string> = { done: 'hecho', running: 'en curso', waiting: 'pendiente', scheduled: 'programado', paused: 'en pausa', failed: 'con error', attention: 'con aviso', disabled: 'deshabilitado' };
	/** The process has not got to these. */
	const AHEAD: Status[] = ['waiting', 'scheduled', 'disabled'];
	/** Any of these stops the process, a warning too: one that only informs goes in the detail of a step that is running. */
	const STOPS: Status[] = ['failed', 'attention', 'paused'];
	/** What would go on if another step did not stop the process. */
	const GOES_ON: Status[] = ['running', 'waiting', 'scheduled'];

	const vertical = $derived(layout === 'vertical' || (layout === 'horizontal' && steps.length === 1));
	const words = $derived({ ...WORDS, ...statusLabels });
	const ended = $derived(steps.every((step) => step.status === 'done'));
	const stopped = $derived(steps.findIndex((step) => STOPS.includes(step.status)));
	/** The step the process is at: the one that stopped it or, if none did, the one that is running. */
	const current = $derived(stopped >= 0 ? stopped : steps.findIndex((step) => step.status === 'running'));

	/** The step that compact names: the one it is at, the next one when none is running and the last one when all are done. */
	const named = $derived(current >= 0 ? current : ended ? steps.length - 1 : steps.findIndex((step) => step.status !== 'done'));

	const held = (status: Status) => stopped >= 0 && GOES_ON.includes(status);
	/** The word a screen reader hears after the name: what is seen, so a step on hold is not said to be running. */
	const wordOf = (status: Status) => (held(status) ? heldLabel : words[status]);
	/** A step done is not yet a success: green says that the whole process ended. And only what stopped the process keeps its color. */
	function tone(status: Status): StatusTone {
		if (stopped >= 0 && !STOPS.includes(status)) return 'muted';
		return status === 'done' && !ended ? 'info' : STATUS_SYMBOLS[status].tone;
	}

	/** What a place shows: a symbol, the detail of a step or the text of the line of compact. Another `key` is another thing to show. */
	type Shown = { key: string; status?: Status; turns?: boolean; text?: string; word?: string; stops?: boolean };
	/** One of them drawn. While a place changes it holds two: the one that leaves and the one that arrives after it. `seen` is how much of one
	 * was seen when it had to leave before it finished coming in. */
	type Face = Shown & { id: number; goes?: 'leaving' | 'arriving'; seen?: number };

	const symbolOf = (step: Props['steps'][number], turns: boolean): Shown => {
		const status = held(step.status) ? 'paused' : step.status;
		return { key: status, status, turns: turns && status === 'running' };
	};
	/** What each place shows now, in the order of the steps: two places a step in vertical, one in horizontal, and the two of the line in compact. */
	const shown = $derived.by((): (Shown | undefined)[] => {
		if (!steps.length) return [];
		if (vertical) return steps.flatMap((step, i) => {
			const text = held(step.status) ? heldLabel : step.detail;
			return [symbolOf(step, i === current), text ? { key: text, text } : undefined];
		});
		if (layout === 'horizontal') return steps.map((step) => (STOPS.includes(step.status) ? symbolOf(step, false) : undefined));
		const { name: text, status } = steps[named];
		const stops = STOPS.includes(status);
		return [symbolOf(steps[named], true), { key: `${named} ${text} ${stops ? words[status] : ''}`, text, word: words[status], stops }];
	});

	let ids = 0;
	const still = (all: (Shown | undefined)[]): Face[][] => all.map((one) => (one ? [{ ...one, id: ids++ }] : []));
	let box = $state<HTMLElement>();
	let bars = $state<HTMLElement>();
	const root = $derived(box ?? bars);
	let places = $state.raw(untrack(() => still(shown)));
	/** The drawing the places belong to: with another one, or with more or fewer steps, nothing is the same step that changed. */
	let form = untrack(() => `${layout} ${steps.length}`);
	/** While the process that just ended turns green, step by step. */
	let ending = $state(false);
	let wasEnded = untrack(() => ended);
	/** The last change: an older one that ends says nothing. */
	let change = $state(0);

	/** How much of it is seen, from 0 to 1: what waits for another one to leave is not seen yet. */
	const seenOf = (face: Face) => (face.goes === 'arriving' ? Number(getComputedStyle(root!.querySelector(`[data-face="${face.id}"]`)!).opacity) : 1);

	function turnInto(faces: Face[], next: Shown | undefined): Face[] {
		const last = faces.find((face) => face.goes !== 'leaving');
		if (last?.key === next?.key) return faces.map((face) => (face === last ? { ...face, ...next } : face));
		const left = faces.flatMap((face): Face[] => {
			if (face.goes === 'leaving') return [face];
			const seen = seenOf(face);
			return seen > 0 ? [{ ...face, goes: 'leaving', seen: seen < 1 ? seen : undefined }] : [];
		});
		return next ? [...left, { ...next, id: ids++, goes: 'arriving' }] : left;
	}

	$effect.pre(() => {
		const next = shown;
		const now = `${layout} ${steps.length}`;
		const done = ended;
		untrack(() => {
			// With nothing drawn there is nothing to change from: the steps that arrive are in their place at once
			const same = !!root && now === form;
			ending = done && same && (ending || !wasEnded);
			wasEnded = done;
			places = same ? next.map((one, i) => turnInto(places[i], one)) : still(next);
			form = now;
			if (root) change++;
		});
	});

	// What left goes when its movement ends: at once when there is none, with less motion or while the piece is not shown, so it does not
	// play when the piece is shown again
	$effect(() => {
		const mine = change;
		if (!mine || !root) return;
		const moving = root.getAnimations?.({ subtree: true }).filter((one) => one.effect?.getTiming().iterations !== Infinity) ?? [];
		const settle = () => {
			if (mine !== change) return;
			ending = false;
			places = places.map((faces) => faces.filter((face) => face.goes !== 'leaving').map((face) => ({ ...face, goes: undefined })));
		};
		if (moving.length) Promise.allSettled(moving.map((one) => one.finished)).then(settle);
		else untrack(settle);
	});
</script>

{#snippet symbols(faces: Face[])}
	<span class="t-step-sym">
		{#each faces as { id, goes, status, turns, seen } (id)}
			<svg class={['t-ico', turns && 't-ico--running', goes && `is-${goes}`, seen && 'is-cut']} style:--t-seen={seen} data-face={id} viewBox={STATUS_SYMBOLS[status!].viewBox} aria-hidden="true">{@html symbolMarkup(status!)}</svg>
		{/each}
	</span>
{/snippet}

{#snippet said(status: Status)}<span class="t-vh">, {wordOf(status)}</span>{/snippet}

{#snippet list()}
	<ol bind:this={bars} class={['t-steps', vertical && 't-steps--vertical', layout === 'compact' && 't-steps--compact', ending && 'is-ending']} aria-label={label}>
		{#each steps as step, i (i)}
			{@const stops = STOPS.includes(step.status)}
			<li
				class={['t-step', `t-step--${tone(step.status)}`, step.status === 'done' && 'is-done', !AHEAD.includes(step.status) && 'is-reached', i === current && 'is-current', stops && layout === 'horizontal' && !vertical && 'is-stopped']}
				style:--i={ending ? i : undefined}
				aria-current={i === current ? 'step' : undefined}
			>
				{#if vertical}
					{@render symbols(places[2 * i])}
					<span class="t-step-t"><b data-name={step.name}><span>{step.name}</span>{#if !held(step.status)}{@render said(step.status)}{/if}</b><small>{#each places[2 * i + 1] as { id, goes, text, seen } (id)}<span class={[goes && `is-${goes}`, seen && 'is-cut']} style:--t-seen={seen} data-face={id} aria-hidden={goes === 'leaving' || undefined}>{text}</span>{/each}</small></span>
				{:else if layout === 'compact'}
					<span>{step.name}, {wordOf(step.status)}</span>
				{:else}
					<span class="t-step-t"><b data-name={step.name}>{#if places[i].length}{@render symbols(places[i])}{/if}<span>{step.name}</span>{@render said(step.status)}</b></span>
				{/if}
			</li>
		{/each}
	</ol>
{/snippet}

{#if steps.length && layout === 'compact'}
	{@const { status } = steps[named]}
	<div class="t-steps-box" bind:this={box}>
		<div class={['t-steps-line', `t-step--${tone(status)}`]}>
			{@render symbols(places[0])}
			<span class="t-steps-now">
				<!-- Room for the longest text it can say, so the piece is as tall in every step -->
				{#each steps as step, i (i)}{#each STOPS as stop (stop)}<span class="t-steps-room" data-name={step.name} data-word={words[stop]}>{' '}</span>{/each}{/each}
				{#each places[1] as { id, goes, text, word, stops, seen } (id)}
					<span class={[goes && `is-${goes}`, seen && 'is-cut']} style:--t-seen={seen} data-face={id} aria-hidden={goes === 'leaving' || undefined}><b>{text}<span class="t-vh">,{#if !stops}{' '}{word}{/if}</span></b>{#if stops}{' '}<em>{word}</em>{/if}</span>
				{/each}
			</span>
			{#if steps.length > 1}
				<!-- Room for the widest count too: a wider one would leave less for the name -->
				<small>{#each steps as _, i (i)}<span data-count={countLabel(i + 1, steps.length)}></span>{/each}<span>{countLabel(named + 1, steps.length)}</span></small>
			{/if}
		</div>
		{@render list()}
	</div>
{:else if steps.length}
	{@render list()}
{/if}
