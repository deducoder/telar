<script lang="ts">
	import Chip from '../../../components/Chip/Chip.svelte';
	import ChipGroup from '../../../components/ChipGroup/ChipGroup.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';

	// Filters, and tags that are removed, in a layer: `layer` is which one
	let { theme = 'light', layer = 'dialog' }: { theme?: string; layer?: 'dialog' | 'sheet' } = $props();
	let open = $state(false);
	let tags = $state(['Diseño', 'Papelería', 'Oferta']);
	let near = $state(false);
</script>

{#snippet body()}
	<div style="display:grid;gap:16px">
		<ChipGroup label="Filtrar" scroll>{#each ['Cerca', 'Abierto', 'Favoritos', 'Con entrega', 'Con foto'] as one (one)}{#if one === 'Cerca'}<Chip label={one} bind:pressed={near} />{:else}<Chip label={one} />{/if}{/each}</ChipGroup>
		<ChipGroup label="Etiquetas">{#each tags as tag (tag)}<Chip label={tag} size="small" removeLabel="Quitar {tag}" onremove={() => (tags = tags.filter((one) => one !== tag))} />{/each}</ChipGroup>
	</div>
{/snippet}

<div class="telar" data-theme={theme} data-near={near} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<button type="button" id="open" class="t-btn" onclick={() => (open = true)}>Abrir</button>
	{#if layer === 'dialog'}<Dialog bind:open label="Filtros">{@render body()}</Dialog>{:else}<Sheet bind:open title="Filtros" closeLabel="Cerrar">{@render body()}</Sheet>{/if}
</div>
