<script lang="ts">
	import Dialog from '../../../../../../components/Dialog/Dialog.svelte';

	let open = $state(false);
</script>

<button type="button" class="t-btn t-btn--secondary" onclick={() => (open = true)}>Eliminar sección</button>
<Dialog bind:open title="¿Eliminar Sección uno?" message="Se elimina para siempre. Los elementos que tenga se quedan sin sección." confirmLabel="Eliminar la sección para siempre" cancelLabel="Conservar la sección" destructive onconfirm={() => (open = false)} oncancel={() => (open = false)} />
