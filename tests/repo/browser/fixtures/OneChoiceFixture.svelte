<script lang="ts">
	import OneChoice from '../../../../components/OneChoice/OneChoice.svelte';
	import MultiChoice from '../../../../components/MultiChoice/MultiChoice.svelte';

	// `count` options; the first one with `detail` and, with `off`, one that cannot be chosen; `pair` draws a MultiChoice under it to compare
	let { theme = 'light', count = '9', detail = '', off = '', pair = '' }: { theme?: string; count?: string; detail?: string; off?: string; pair?: string } = $props();
	const names = ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve'];
	const options = names.slice(0, Number(count)).map((label, i) => ({ value: `v${i + 1}`, label, detail: i === 0 && detail ? detail : undefined, disabled: i === 0 && off === 'true' }));
	let value = $state<string | undefined>('v2');
	let several = $state(['v2']);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;width:328px;display:flex;flex-direction:column;gap:16px">
	<div id="one"><OneChoice bind:value {options} label="Categories" placeholder="Choose one" doneLabel="Done" closeLabel="Close" /></div>
	{#if pair}
		<div id="several"><MultiChoice bind:value={several} {options} label="Several" doneLabel="Done" closeLabel="Close" summary={(chosen) => chosen.map((option) => option.label).join(', ')} count={(chosen, total) => `${chosen} of ${total}`} /></div>
	{/if}
	<output id="value">{value ?? ''}</output>
</div>
