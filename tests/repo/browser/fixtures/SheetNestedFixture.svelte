<script lang="ts">
	import MultiChoice from '../../../../components/MultiChoice/MultiChoice.svelte';
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(true);
	let section = $state(false);
	let value = $state(['v2']);
	const options = ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve'].map((label, i) => ({ value: `v${i + 1}`, label }));
	const w = window as unknown as { __saved: number; __inner: number };
	w.__saved = 0;
	w.__inner = 0;
</script>

<!-- The section is rendered where the product writes it: inside the body of the sheet under it. -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open size="full" title="Item" closeLabel="Close" doneLabel="Save" onsubmit={() => (w.__saved += 1)}>
		<MultiChoice
			bind:value
			{options}
			label="Categories"
			doneLabel="Done"
			closeLabel="Close"
			summary={(chosen) => chosen.map((option) => option.label).join(', ')}
			count={(chosen, total) => `${chosen} of ${total}`}
		/>
		<button type="button" id="own" onclick={() => (section = true)}>Own section</button>
		<Sheet bind:open={section} section title="Own" closeLabel="Close" backLabel="Back" doneLabel="Ready" onsubmit={() => (w.__inner += 1)}>
			<input id="inner" class="t-input" aria-label="Inner" />
		</Sheet>
	</Sheet>
	<button type="button" id="shut" onclick={() => (open = false)}>Shut</button>
</div>
