<script lang="ts">
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import SidePanel from '../../../components/SidePanel/SidePanel.svelte';
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';

	// A day inside a box that is not a sheet: the panel of a desktop, the dialog it turns into, or a question
	let { theme = 'light', box = 'panel' }: { theme?: string; box?: string } = $props();
	let day = $state<string | null>('2026-12-22');
</script>

{#snippet field()}<DatePicker id="day" label="Fecha de inicio" bind:value={day} />{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh;display:flex;justify-content:flex-end">
	{#if box === 'dialog'}
		<Dialog open title="Title" message={field} confirmLabel="Confirm" cancelLabel="Cancel" />
	{:else}
		<SidePanel title="Title" label="Detail" optionsLabel="Options" viewLabel="View" closeLabel="Close" view={box === 'view' ? 'dialog' : 'panel'}>
			{#if box === 'panel'}{#each Array(14) as _, i (i)}<p style="margin:0">Lo de antes</p>{/each}{/if}
			{@render field()}
		</SidePanel>
	{/if}
	<output id="value">{day}</output>
</div>
