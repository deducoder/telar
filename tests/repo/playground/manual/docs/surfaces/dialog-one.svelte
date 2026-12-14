<script lang="ts">
	import Dialog from '../../../../../../components/Dialog/Dialog.svelte';

	let open = $state(false);
</script>

<button type="button" class="t-btn t-btn--secondary" onclick={() => (open = true)}>Guardar el cambio</button>
<Dialog bind:open title="Se guardó el cambio" message="Lo verás en la lista en unos minutos." confirmLabel="Entendido" onconfirm={() => (open = false)} oncancel={() => (open = false)} />
