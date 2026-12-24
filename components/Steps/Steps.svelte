<script lang="ts">
	import '../shared/hold.js';
	import { STATUS_SYMBOLS, symbolMarkup, type Status } from '../shared/status';

	interface Props {
		/** The steps of the process, in order. The product writes the name and chooses the status; the symbol and the tone are Telar's. */
		steps: { name: string; detail?: string; status: Status }[];
		/** What the steps are of, for a screen reader, when no title next to them says it. */
		label?: string;
		/** The words of each status, as they are read after the name of the step. */
		statusLabels?: Partial<Record<Status, string>>;
	}

	let { steps, label, statusLabels }: Props = $props();

	const WORDS: Record<Status, string> = { done: 'hecho', running: 'en curso', waiting: 'pendiente', scheduled: 'programado', paused: 'en pausa', failed: 'con error', attention: 'con aviso', disabled: 'deshabilitado' };
	/** The process has not got to these. */
	const AHEAD: Status[] = ['waiting', 'scheduled', 'disabled'];

	const words = $derived({ ...WORDS, ...statusLabels });
	const ended = $derived(steps.every((step) => step.status === 'done'));
	/** The step the process is at: none when none is running. */
	const current = $derived(steps.findIndex((step) => step.status === 'running'));

	/** A step done is not yet a success: green says that the whole process ended. */
	const tone = (status: Status) => (status === 'done' && !ended ? 'info' : STATUS_SYMBOLS[status].tone);
</script>

{#snippet symbol(status: Status)}
	<span class="t-step-sym"><svg class="t-ico" viewBox={STATUS_SYMBOLS[status].viewBox} aria-hidden="true">{@html symbolMarkup(status)}</svg></span>
{/snippet}

{#if steps.length}
	<ol class="t-steps t-steps--vertical" aria-label={label}>
		{#each steps as step, i (i)}
			<li
				class={['t-step', `t-step--${tone(step.status)}`, step.status === 'done' && 'is-done', !AHEAD.includes(step.status) && 'is-reached', i === current && 'is-current']}
				aria-current={i === current ? 'step' : undefined}
			>
				{@render symbol(step.status)}
				<span class="t-step-t"><b>{step.name}<span class="t-vh">, {words[step.status]}</span></b><small>{step.detail}</small></span>
			</li>
		{/each}
	</ol>
{/if}
