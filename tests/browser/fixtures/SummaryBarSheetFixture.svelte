<script lang="ts">
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import SummaryBar from '../../../components/SummaryBar/SummaryBar.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(true);
</script>

{#snippet before()}<a id="above" href="#estado" style="display:flex;align-items:center;height:64px;box-sizing:border-box;padding:0 20px;border-radius:var(--radius-pill);background:var(--surface-raised);color:var(--text)">En proceso</a>{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<p style="padding:16px">Contenido de la pantalla</p>
	<SummaryBar visible title="2 elementos" actionLabel="Continuar" above={before} />
	<Sheet bind:open title="Hoja" closeLabel="Cerrar"><p>Dentro de la hoja</p></Sheet>
</div>
