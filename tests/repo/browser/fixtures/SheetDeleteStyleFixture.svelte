<script lang="ts">
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	let { theme = 'light', disabled = '' }: { theme?: string; disabled?: string } = $props();
	let open = $state(true);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open title="Editar sección" closeLabel="Cerrar" size="full">
		<section class="t-group" id="above">
			<div class="t-line"><span>Visible<small>Se muestra en la lista</small></span><input class="t-switch" type="checkbox" checked aria-label="Visible" /></div>
		</section>
		<div class="t-sheet-delete">
			{#if disabled}
				<button class="t-btn t-btn--text t-btn--danger t-btn--block" type="button" disabled aria-describedby="why">Eliminar sección</button>
				<span class="t-help" id="why">Tiene 3 elementos. Muévelos a otra sección para poder eliminarla.</span>
			{:else}
				<button class="t-btn t-btn--text t-btn--danger t-btn--block" type="button">Eliminar sección</button>
			{/if}
		</div>
	</Sheet>
</div>
