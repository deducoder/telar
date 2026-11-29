<script lang="ts">
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	let { theme = 'light', slow = false }: { theme?: string; slow?: boolean } = $props();
	let busy = $state(false);
	let open = $state(true);
	let section = $state(false);
	let chosen = $state<string[]>([]);
	const w = window as unknown as { __saved: unknown[]; __done: number };
	w.__saved = [];
	w.__done = 0;
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open title="Item" closeLabel="Close" doneLabel="Save" onsubmit={() => w.__saved.push([...chosen])}>
		<button type="button" id="more" onclick={() => (section = true)}>Options</button>
		<span id="summary">{chosen.length ? chosen.join(', ') : 'None'}</span>
	</Sheet>
	<Sheet bind:open={section} section title="Options" subtitle="Item" closeLabel="Close" backLabel="Back" doneLabel="Done" {busy} onsubmit={() => { w.__done++; if (slow) { busy = true; setTimeout(() => (busy = false), 600); } }}>
		{#each ['One', 'Two', 'Three'] as option (option)}
			<label class="t-choice"><input type="checkbox" class="t-check" bind:group={chosen} value={option} /><span>{option}</span></label>
		{/each}
	</Sheet>
</div>
