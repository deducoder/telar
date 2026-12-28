<script lang="ts">
	import Choice from '../../../components/Choice/Choice.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import SheetTaskHead from './SheetTaskHead.svelte';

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
	<Sheet bind:open size="full" label="Item">
		{#snippet header()}<SheetTaskHead title="Item" onclose={() => (open = false)} done="Save" form="item" />{/snippet}
		<form id="item" onsubmit={(event) => { event.preventDefault(); w.__saved += 1; }}>
		<Choice
			multiple
			bind:value
			{options}
			label="Categories"
			doneLabel="Done"
			closeLabel="Close"
			summary={(chosen) => chosen.map((option) => option.label).join(', ')}
			count={(chosen, total) => `${chosen} of ${total}`}
		/>
		</form>
		<button type="button" id="own" onclick={() => (section = true)}>Own section</button>
		<Sheet bind:open={section} section label="Own">
			{#snippet header()}<SheetTaskHead title="Own" back close="Back" onclose={() => (section = false)} done="Ready" form="own-form" />{/snippet}
			<form id="own-form" onsubmit={(event) => { event.preventDefault(); w.__inner += 1; section = false; }}><input id="inner" class="t-input" aria-label="Inner" /></form>
		</Sheet>
	</Sheet>
	<button type="button" id="shut" onclick={() => (open = false)}>Shut</button>
</div>
