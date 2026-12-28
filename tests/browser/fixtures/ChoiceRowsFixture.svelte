<script lang="ts">
	import Choice from '../../../components/Choice/Choice.svelte';

	// `count` options, several at once or, with `one`, a single one; the first has `detail` and, with `off`, cannot be chosen
	let { theme = 'light', count = '9', detail = '', off = '', one = '' }: { theme?: string; count?: string; detail?: string; off?: string; one?: string } = $props();
	const names = ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve'];
	const options = names.slice(0, Number(count)).map((label, i) => ({ value: `v${i + 1}`, label, detail: i === 0 && detail ? detail : undefined, disabled: i === 0 && off === 'true' }));
	let several = $state(['v2', 'v5']);
	let single = $state<string | null>('v2');
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;width:328px">
	{#if one}
		<Choice bind:value={single} {options} label="Categories" doneLabel="Done" closeLabel="Close" />
	{:else}
		<Choice
			multiple
			bind:value={several}
			{options}
			label="Categories"
			doneLabel="Done"
			closeLabel="Close"
			summary={(chosen) => chosen.map((option) => option.label).join(', ')}
			count={(chosen, total) => `${chosen} of ${total}`}
		/>
	{/if}
	<output id="value">{one ? single : several.join(',')}</output>
</div>
