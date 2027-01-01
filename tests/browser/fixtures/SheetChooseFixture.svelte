<script lang="ts">
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import SheetTaskHead from './SheetTaskHead.svelte';

	let { theme = 'light', slow = false }: { theme?: string; slow?: boolean } = $props();
	let busy = $state(false);
	let open = $state(true);
	let section = $state(false);
	let chosen = $state<string[]>([]);
	const w = window as unknown as { __saved: unknown[]; __done: number };
	w.__saved = [];
	w.__done = 0;
	/** The section goes back once what its button started is over. */
	async function done(event: SubmitEvent) {
		event.preventDefault();
		w.__done++;
		if (slow) {
			busy = true;
			// fixed wait: how long the product takes
			await new Promise((over) => setTimeout(over, 600));
			busy = false;
		}
		section = false;
	}
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open label="Item">
		{#snippet header()}<SheetTaskHead title="Item" onclose={() => (open = false)} done="Save" form="item" />{/snippet}
		<form id="item" onsubmit={(event) => { event.preventDefault(); w.__saved.push([...chosen]); }}></form>
		<button type="button" id="more" onclick={() => (section = true)}>Options</button>
		<span id="summary">{chosen.length ? chosen.join(', ') : 'None'}</span>
	</Sheet>
	<Sheet bind:open={section} section label="Options" {busy}>
		{#snippet header()}<SheetTaskHead title="Options" detail="Item" back close="Back" onclose={() => (section = false)} done="Done" form="options" {busy} />{/snippet}
		<form id="options" onsubmit={done}>
			{#each ['One', 'Two', 'Three'] as option (option)}
				<label class="t-choice"><input type="checkbox" class="t-check" bind:group={chosen} value={option} /><span>{option}</span></label>
			{/each}
		</form>
	</Sheet>
</div>
