<script lang="ts">
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	// `dirty`: the section One has changes; `rootDirty`: the sheet under it has them.
	let { theme = 'light', dirty = false, rootDirty = false }: { theme?: string; dirty?: boolean; rootDirty?: boolean } = $props();
	let open = $state(false);
	let one = $state(false);
	let two = $state(false);
	let size = $state<'half' | 'full'>('half');
	let name = $state('');
	let note = $state('');
	const w = window as unknown as { __log: string[] };
	w.__log = [];
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<button type="button" id="open" onclick={() => (open = true)}>Open</button>
	<button type="button" id="shut" onclick={() => (open = false)}>Shut</button>
	<Sheet bind:open bind:size title="Item" subtitle="Root" closeLabel="Close" dirty={rootDirty} onclose={() => w.__log.push('root')}>
		<label class="t-label" for="name">Name</label>
		<input class="t-input" id="name" bind:value={name} />
		{#each Array.from({ length: 30 }, (_, i) => i + 1) as n (n)}
			<p style="margin:0;flex:none;height:32px">Row {n}</p>
		{/each}
		<button type="button" id="open-one" onclick={() => (one = true)}>One</button>
		<button type="button" id="grow" onclick={() => (size = 'full')}>Grow</button>
		<Sheet bind:open={one} section size="full" title="One" subtitle="Root" closeLabel="Close" backLabel="Back" doneLabel="Done" {dirty} onsubmit={() => w.__log.push('one-submit')} onclose={() => w.__log.push('one')}>
			<input class="t-input" id="note" aria-label="Note" bind:value={note} />
			{#each Array.from({ length: 30 }, (_, i) => i + 1) as n (n)}
				<p style="margin:0;flex:none;height:32px">Line {n}</p>
			{/each}
			<button type="button" id="open-two" onclick={() => (two = true)}>Two</button>
		</Sheet>
	</Sheet>
	<Sheet bind:open={two} section title="Two" subtitle="One" closeLabel="Close" backLabel="Back" onclose={() => w.__log.push('two')}>
		<p id="deep" style="margin:0">Deep</p>
	</Sheet>
</div>
