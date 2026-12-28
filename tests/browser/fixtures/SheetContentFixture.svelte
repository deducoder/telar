<script lang="ts">
	import Sheet from '../../../components/Sheet/Sheet.svelte';

	let { theme = 'light', off = '' }: { theme?: string; off?: string } = $props();
	let open = $state(false);
	let first = $state(false);
	let second = $state(false);
	const SHARE = 'M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h120v80H240v400h480v-400H600v-80h120q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm200-240v-447l-64 64-56-57 160-160 160 160-56 57-64-64v447h-80Z';
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<button type="button" id="open" onclick={() => (open = true)}>Open</button>
	<!-- What Telar draws in its head next to the title, which only its internal props ask for -->
	<Sheet bind:open title="Root" closeLabel="Close">
		{#snippet internalHeadStatus()}Root detail{/snippet}
		{#snippet internalHeadEnd()}<button type="button" class="t-iconbtn" aria-label="Share" disabled={!!off}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={SHARE} /></svg></button>{/snippet}
		<p style="margin:0">Root content</p>
		<button type="button" id="open-first" onclick={() => (first = true)}>First</button>
	</Sheet>
	<Sheet bind:open={first} section title="First" closeLabel="Back" backLabel="Back">
		<p style="margin:0">First content</p>
		<form onsubmit={(event) => { event.preventDefault(); first = false; }}><button type="submit">Save</button></form>
		<button type="button" id="open-second" onclick={() => (second = true)}>Second</button>
	</Sheet>
	<Sheet bind:open={second} section title="Second" closeLabel="Back" backLabel="Back">
		<p style="margin:0">Second content</p>
	</Sheet>
</div>
