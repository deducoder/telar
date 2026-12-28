<script lang="ts">
	import Badge from '../../../../../components/Badge/Badge.svelte';
	import Button from '../../../../../components/Button/Button.svelte';
	import Dialog from '../../../../../components/Dialog/Dialog.svelte';

	let open = $state(false);
</script>

<Button variant="secondary" onclick={() => (open = true)}>Ver solicitud</Button>
<Dialog bind:open label="Solicitud 9QW2" width={560}>
	{#snippet header()}
		<div class="head">
			<h2>Solicitud 9QW2</h2>
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Cerrar" onclick={() => (open = false)}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg>
			</button>
		</div>
		<Badge status="attention" label="Quedan 12 min" plain />
	{/snippet}
	<div class="detail">
		<div class="t-items">
			<div class="t-item"><i>3 ×</i><span>Elemento tres<small>Detalle breve</small></span></div>
		</div>
		<div class="t-total"><div><span>Total</span><small>Por cotizar · Transferencia</small></div><span>$180.00 + envío</span></div>
	</div>
	{#snippet footer()}
		<div class="t-decide">
			<Button variant="secondary" onclick={() => (open = false)}>Rechazar</Button>
			<Button onclick={() => (open = false)}>Cotizar</Button>
		</div>
	{/snippet}
</Dialog>

<style>
	.head{ display:flex;align-items:center;gap:4px}
	.head h2{ flex:1;min-width:0}
	.detail{ display:grid;gap:16px}
</style>
