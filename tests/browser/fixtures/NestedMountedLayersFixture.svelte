<script lang="ts">
	import Layer from '../../../components/Layer/Layer.svelte';

	// Layers written one in the other, all open from the start, as a page loads at a deep address: `deep` adds a third
	let { theme = 'light', deep = '' }: { theme?: string; deep?: string } = $props();
	let one = $state(true);
	let two = $state(true);
	let three = $state(true);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Layer bind:open={one} class="t-dialog" label="One">
		<button type="button">In one</button>
		<Layer bind:open={two} class="t-dialog" label="Two">
			<button type="button">In two</button>
			{#if deep}
				<Layer bind:open={three} class="t-dialog" label="Three">
					<button type="button">In three</button>
				</Layer>
			{/if}
		</Layer>
	</Layer>
</div>
