<script lang="ts">
	import ActionSheet from '../../../../components/ActionSheet/ActionSheet.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const w = window as unknown as { __opened: string[]; __chosen: string[] };
	w.__opened = [];
	w.__chosen = [];
	const names = ['Elemento uno', 'Elemento dos', 'Elemento tres', 'Elemento cuatro'];
	const actions = ['Compartir', 'Duplicar', 'Mover', 'Borrar'].map((label) => ({ value: label, label }));
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:8px;min-height:100vh">
	{#each names as name (name)}
		<div class="t-row t-row--open">
			<button type="button" class="t-row-open" onclick={() => w.__opened.push(name)}>{name}<small>Detalle breve</small></button>
			<ActionSheet {actions} title={name} closeLabel="Cerrar" label="Opciones de {name}" triggerClass="t-iconbtn t-iconbtn--plain" onselect={(value) => w.__chosen.push(`${name}: ${value}`)}>
				{#snippet trigger()}⋮{/snippet}
			</ActionSheet>
		</div>
	{/each}
</div>
