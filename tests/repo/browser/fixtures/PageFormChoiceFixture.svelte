<script lang="ts">
	import MultiChoice from '../../../../components/MultiChoice/MultiChoice.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let value = $state(['v2']);
	const options = ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve'].map((label, i) => ({ value: `v${i + 1}`, label }));
	const w = window as unknown as { __page: number };
	w.__page = 0;
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;width:328px">
	<form
		onsubmit={(event) => {
			event.preventDefault();
			w.__page += 1;
		}}
	>
		<MultiChoice
			bind:value
			{options}
			label="Categories"
			doneLabel="Done"
			closeLabel="Close"
			summary={(chosen) => chosen.map((option) => option.label).join(', ')}
			count={(chosen, total) => `${chosen} of ${total}`}
		/>
	</form>
</div>
