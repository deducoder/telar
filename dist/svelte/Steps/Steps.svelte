<script lang="ts">
	import '../shared/hold.js';
	import { STATUS_SYMBOLS, symbolMarkup, type Status, type StatusTone } from '../shared/status';

	interface Props {
		/** The steps of the process, in order. The product writes the name and chooses the status; the symbol and the tone are Telar's. */
		steps: { name: string; detail?: string; status: Status }[];
		/** `horizontal` for three to five short names, under a bar. A single step is always drawn in vertical. */
		layout?: 'vertical' | 'horizontal';
		/** What the steps are of, for a screen reader, when no title next to them says it. */
		label?: string;
		/** The words of each status, as they are read after the name of the step. */
		statusLabels?: Partial<Record<Status, string>>;
		/** The detail of the steps that are left, while another one stops the process. */
		heldLabel?: string;
	}

	let { steps, layout = 'vertical', label, statusLabels, heldLabel = 'En pausa' }: Props = $props();

	const WORDS: Record<Status, string> = { done: 'hecho', running: 'en curso', waiting: 'pendiente', scheduled: 'programado', paused: 'en pausa', failed: 'con error', attention: 'con aviso', disabled: 'deshabilitado' };
	/** The process has not got to these. */
	const AHEAD: Status[] = ['waiting', 'scheduled', 'disabled'];
	/** Any of these stops the process, a warning too: one that only informs goes in the detail of a step that is running. */
	const STOPS: Status[] = ['failed', 'attention', 'paused'];
	/** What would go on if another step did not stop the process. */
	const GOES_ON: Status[] = ['running', 'waiting', 'scheduled'];

	const vertical = $derived(layout === 'vertical' || steps.length === 1);
	const words = $derived({ ...WORDS, ...statusLabels });
	const ended = $derived(steps.every((step) => step.status === 'done'));
	const stopped = $derived(steps.findIndex((step) => STOPS.includes(step.status)));
	/** The step the process is at: the one that stopped it or, if none did, the one that is running. */
	const current = $derived(stopped >= 0 ? stopped : steps.findIndex((step) => step.status === 'running'));

	const held = (status: Status) => stopped >= 0 && GOES_ON.includes(status);
	/** A step done is not yet a success: green says that the whole process ended. And only what stopped the process keeps its color. */
	function tone(status: Status): StatusTone {
		if (stopped >= 0 && !STOPS.includes(status)) return 'muted';
		return status === 'done' && !ended ? 'info' : STATUS_SYMBOLS[status].tone;
	}
</script>

{#snippet symbol(status: Status)}
	<span class="t-step-sym"><svg class="t-ico" viewBox={STATUS_SYMBOLS[status].viewBox} aria-hidden="true">{@html symbolMarkup(status)}</svg></span>
{/snippet}

{#if steps.length}
	<ol class={['t-steps', vertical && 't-steps--vertical']} aria-label={label}>
		{#each steps as step, i (i)}
			{@const stops = STOPS.includes(step.status)}
			<li
				class={['t-step', `t-step--${tone(step.status)}`, step.status === 'done' && 'is-done', !AHEAD.includes(step.status) && 'is-reached', i === current && 'is-current', stops && !vertical && 'is-stopped']}
				aria-current={i === current ? 'step' : undefined}
			>
				{#if vertical}
					{@render symbol(held(step.status) ? 'paused' : step.status)}
					<span class="t-step-t"><b>{step.name}<span class="t-vh">, {words[step.status]}</span></b><small>{held(step.status) ? heldLabel : step.detail}</small></span>
				{:else}
					<span class="t-step-t"><b>{#if stops}{@render symbol(step.status)}{/if}{step.name}<span class="t-vh">, {words[step.status]}</span></b></span>
				{/if}
			</li>
		{/each}
	</ol>
{/if}
