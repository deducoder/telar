<script lang="ts">
	import Tracker from '../../../../components/Tracker/Tracker.svelte';
	import SummaryBar from '../../../../components/SummaryBar/SummaryBar.svelte';
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	let { theme = 'light', mode = 'alone' }: { theme?: string; mode?: string } = $props();
	let open = $state(mode === 'sheet');
	const steps = ['Recibido', 'En proceso', 'Listo', 'Entregado'];
</script>

{#snippet tracker()}
	<Tracker inline={mode === 'both'} href="#estado" label="Ver estado" status="En proceso" code="7F3K" {steps} step={1} stepsLabel="Paso 2 de 4: En proceso" />
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<p style="padding:16px">Contenido de la pantalla</p>
	{#if mode === 'both'}
		<SummaryBar visible title="2 elementos" actionLabel="Continuar" above={tracker} />
	{:else if mode === 'many'}
		<Tracker href="#historial" label="Ver historial" status="" steps={[]} step={0} stepsLabel="" many={{ title: '2 en curso', detail: '1 listo · 1 en proceso' }} />
	{:else}
		{@render tracker()}
	{/if}
	{#if mode === 'sheet'}
		<Sheet bind:open title="Hoja" closeLabel="Cerrar"><p>Dentro de la hoja</p></Sheet>
	{/if}
</div>
