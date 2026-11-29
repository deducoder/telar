<script lang="ts">
	import MultiChoice from '../../../../components/MultiChoice/MultiChoice.svelte';
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let value = $state(['v2']);
	const options = ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve'].map((label, i) => ({ value: `v${i + 1}`, label }));
</script>

<!-- A region with its own theme inside the sheet, as a product writes it: it is a `.telar` that moves with the sheet. -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet open size="full" title="Item" closeLabel="Close">
		<div class="telar" data-theme="dark" style="--accent:#a33">
			<MultiChoice
				bind:value
				{options}
				label="Categories"
				doneLabel="Done"
				closeLabel="Close"
				summary={(chosen) => chosen.map((option) => option.label).join(', ')}
				count={(chosen, total) => `${chosen} of ${total}`}
			/>
		</div>
	</Sheet>
</div>
