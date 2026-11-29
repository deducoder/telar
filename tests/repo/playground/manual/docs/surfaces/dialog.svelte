<script lang="ts">
	import Dialog from '../../../../../../components/Dialog/Dialog.svelte';

	let open = $state(false);
</script>

<button type="button" class="t-btn t-btn--secondary" onclick={() => (open = true)}>Eliminar elemento</button>
<Dialog bind:open title="¿Eliminar este elemento?" message="No se puede deshacer." confirmLabel="Eliminar" cancelLabel="Cancelar" destructive onconfirm={() => (open = false)} oncancel={() => (open = false)} />
