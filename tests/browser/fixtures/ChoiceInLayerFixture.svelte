<script lang="ts">
	import Choice from '../../../components/Choice/Choice.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';

	// A task of the product that asks for one of many: in a sheet on a phone and in a dialog from 600, as the product mounts it
	let { theme = 'light', surface = 'sheet' }: { theme?: string; surface?: string } = $props();
	const options = ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve'].map((label, i) => ({ value: `v${i + 1}`, label }));
	let open = $state(false);
	let value = $state<string | null>('v2');
</script>

{#snippet header()}<h2 id="task">Editar elemento</h2>{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px">
	<button type="button" class="t-btn" id="open" onclick={() => (open = true)}>Editar</button>
	{#if surface === 'dialog'}
		<Dialog bind:open label="Editar elemento" {header}><Choice label="Estado" {options} bind:value /></Dialog>
	{:else}
		<Sheet bind:open label="Editar elemento" {header}><Choice label="Estado" {options} bind:value /></Sheet>
	{/if}
	<output id="value">{value}</output>
</div>
