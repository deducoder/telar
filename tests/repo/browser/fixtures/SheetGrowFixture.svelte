<script lang="ts">
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	let { theme = 'light', section = '' }: { theme?: string; section?: string } = $props();
	let open = $state(false);
	let size = $state<'half' | 'full'>('half');
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<button type="button" id="open" onclick={() => (open = true)}>Open</button>
	<button type="button" id="half" onclick={() => (size = 'half')}>Half</button>
	<Sheet bind:open bind:size section={section === '1'} title="Title" closeLabel="Close" backLabel="Back">
		<button type="button" id="grow" onclick={() => (size = 'full')}>Grow</button>
		<button type="button" id="shrink" onclick={() => (size = 'half')}>Shrink</button>
		{#each { length: size === 'full' ? 22 : 2 } as _, line (line)}
			<p style="margin:0">Line {line}</p>
		{/each}
	</Sheet>
</div>
