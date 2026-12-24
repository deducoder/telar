<script lang="ts">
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
	const word = (status: Status) => (held(status) ? heldLabel : words[status]);
	/** A step done is not yet a success: green says that the whole process ended. And only what stopped the process keeps its color. */
	function tone(status: Status): StatusTone {
		if (stopped >= 0 && !STOPS.includes(status)) return 'muted';
		return status === 'done' && !ended ? 'info' : STATUS_SYMBOLS[status].tone;
	}
</script>

{#snippet symbol(status: Status, turns = false)}
	<span class="t-step-sym"><svg class={['t-ico', turns && 't-ico--running']} viewBox={STATUS_SYMBOLS[status].viewBox} aria-hidden="true">{@html symbolMarkup(status)}</svg></span>
{/snippet}

{#snippet said(status: Status)}<span class="t-vh">, {word(status)}</span>{/snippet}

{#snippet list()}
	<ol class={['t-steps', vertical && 't-steps--vertical', layout === 'compact' && 't-steps--compact']} aria-label={label}>
		{#each steps as step, i (i)}
			{@const stops = STOPS.includes(step.status)}
			<li
				class={['t-step', `t-step--${tone(step.status)}`, step.status === 'done' && 'is-done', !AHEAD.includes(step.status) && 'is-reached', i === current && 'is-current', stops && layout === 'horizontal' && !vertical && 'is-stopped']}
				aria-current={i === current ? 'step' : undefined}
			>
				{#if vertical}
					{@render symbol(held(step.status) ? 'paused' : step.status, i === current && step.status === 'running')}
					<span class="t-step-t"><b data-name={step.name}><span>{step.name}</span>{#if !held(step.status)}{@render said(step.status)}{/if}</b><small>{held(step.status) ? heldLabel : step.detail}</small></span>
				{:else if layout === 'compact'}
					<span>{step.name}, {word(step.status)}</span>
				{:else}
					<span class="t-step-t"><b data-name={step.name}>{#if stops}{@render symbol(step.status)}{/if}<span>{step.name}</span>{@render said(step.status)}</b></span>
				{/if}
			</li>
		{/each}
	</ol>
{/snippet}

{#if steps.length && layout === 'compact'}
	{@const { name, status } = steps[named]}
	<div class="t-steps-box">
		<div class={['t-steps-line', `t-step--${tone(status)}`]}>
			{@render symbol(status, status === 'running')}
			<span class="t-steps-now">
				<!-- Room for the longest text it can say, so the piece is as tall in every step -->
				{#each steps as step, i (i)}{#each STOPS as stop (stop)}<span class="t-steps-room" data-name={step.name} data-word={words[stop]}>{' '}</span>{/each}{/each}
				<span><b>{name}{#if STOPS.includes(status)}<span class="t-vh">,</span>{:else}{@render said(status)}{/if}</b>{#if STOPS.includes(status)}{' '}<em>{words[status]}</em>{/if}</span>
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
