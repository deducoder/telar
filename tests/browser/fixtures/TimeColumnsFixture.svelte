<script lang="ts">
	import TimeColumns from '../../../components/TimeColumns/TimeColumns.svelte';

	let { theme = 'light', value = '10:30', min, max, step = '1', cycle = '24', drawn = 'true', folded = 'false' }: { theme?: string; value?: string; min?: string; max?: string; step?: string; cycle?: string; drawn?: string; folded?: string } = $props();
	// svelte-ignore state_referenced_locally
	let time = $state<string | null>(value || null);
	/** Every time it gave, in its order. */
	let given = $state<string[]>([]);
	(window as unknown as { set: (next: string | null) => void }).set = (next) => (time = next);
</script>

{#snippet panel()}
	<div class="t-times" id="panel" style="width:176px;display:{drawn === 'true' ? 'grid' : 'none'}">
		<TimeColumns value={time} {min} {max} step={Number(step)} hourCycle={Number(cycle) as 12 | 24} hourLabel="Hora" minuteLabel="Minuto" onpick={(next) => { time = next; given.push(next); }} />
	</div>
{/snippet}

<!-- The two columns in the panel of a field of 176, in a page that scrolls -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:2000px;padding:16px;box-sizing:border-box">
	{#if folded === 'true'}<details><summary>Abrir</summary>{@render panel()}</details>{:else}{@render panel()}{/if}
	<output id="value">{time}</output>
	<output id="given">{given.join(' ')}</output>
</div>
