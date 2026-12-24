<script lang="ts">
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import SidePanel from '../../../components/SidePanel/SidePanel.svelte';
	import Autocomplete from '../../../components/Autocomplete/Autocomplete.svelte';

	// A city inside what holds it: a sheet that is at half its height, the panel of a desktop or a question
	let { theme = 'light', box = 'sheet' }: { theme?: string; box?: string } = $props();
	let open = $state(true);
	let closed = $state(false);
	let city = $state<string | null>(null);
	const options = ['Campeche', 'Ciudad de México', 'Comitán', 'Guadalajara', 'San Cristóbal de las Casas', 'San Juan Chamula', 'San Luis Potosí'].map((label) => ({ value: label, label }));
</script>

{#snippet field()}<Autocomplete id="city" label="Ciudad" clearLabel="Quitar la ciudad" emptyLabel={(text) => `No hay ciudades con «${text}». Revisa cómo está escrita.`} countLabel={(count) => (count === 1 ? '1 ciudad' : `${count} ciudades`)} {options} bind:value={city} />{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh;display:flex;justify-content:flex-end">
	{#if box === 'dialog'}
		<Dialog bind:open title="Title" message={field} confirmLabel="Confirm" cancelLabel="Cancel" />
	{:else if box === 'panel'}
		<SidePanel title="Title" label="Detail" optionsLabel="Options" viewLabel="View" closeLabel="Close">{@render field()}</SidePanel>
	{:else}
		<Sheet bind:open size="half" title="Title" closeLabel="Close" onclose={() => (closed = true)}>
			{@render field()}
			{#each Array(20) as _, i (i)}<p>Lo que sigue</p>{/each}
		</Sheet>
	{/if}
	<output id="closed">{closed}</output>
	<output id="value">{city}</output>
</div>
