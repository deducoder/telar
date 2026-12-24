<script lang="ts">
	import Button from '../../../components/Button/Button.svelte';

	const { theme = 'light', disabledReason = 'Tiene 3 elementos. Muévelos a otra sección para poder eliminarla.' }: { theme?: string; disabledReason?: string } = $props();
</script>

<!-- A row and two columns, one that stretches what it holds and one that centers it: the reason keeps its place in all of them -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:grid;gap:24px">
	{#each ['display:block', 'display:flex;flex-direction:column;gap:16px', 'display:flex;flex-direction:column;align-items:center;gap:16px'] as style (style)}
		<div {style} data-place>
			<Button block disabled {disabledReason}>Eliminar</Button>
			<Button block variant="secondary">Guardar</Button>
		</div>
	{/each}
</div>
