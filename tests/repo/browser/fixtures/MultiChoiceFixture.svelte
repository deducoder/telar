<script lang="ts">
	import MultiChoice from '../../../../components/MultiChoice/MultiChoice.svelte';

	let { theme = 'light', count = '9', detail = '', off = '' }: { theme?: string; count?: string; detail?: string; off?: string } = $props();
	const names = ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve'];
	const options = names.slice(0, Number(count)).map((label, i) => ({ value: `v${i + 1}`, label, detail: i === 0 && detail ? detail : undefined, disabled: i === 0 && off === 'true' }));
	let value = $state(['v2', 'v5']);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;width:328px">
	<MultiChoice
		bind:value
		{options}
		label="Categories"
		doneLabel="Done"
		closeLabel="Close"
		summary={(chosen) => chosen.map((option) => option.label).join(', ')}
		count={(chosen, total) => `${chosen} of ${total}`}
	/>
	<output id="value">{value.join(',')}</output>
</div>
