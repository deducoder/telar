<script lang="ts">
	import Sheet from '../../../components/Sheet/Sheet.svelte';

	// `load`: the sheet and its section open from code once the page loads, as an address of the page opens them.
	let { load = false }: { load?: boolean } = $props();
	let open = $state(false);
	let section = $state(false);
	$effect(() => {
		if (!load) return;
		open = true;
		// fixed wait: how long the product takes
		setTimeout(() => (section = true), 400);
	});
</script>

<div class="telar" data-theme="light" style="background:var(--surface);color:var(--text);height:100vh">
	<button type="button" id="open" onclick={() => (open = true)}>Open</button>
	<Sheet bind:open title="Ajustes" closeLabel="Cerrar">
		<div class="t-group">
			<button type="button" class="t-dl-row" id="open-section" onclick={() => (section = true)}>Avisos</button>
		</div>
		<Sheet bind:open={section} section title="Avisos" closeLabel="Cerrar" backLabel="Regresar">
			<div class="t-group">
				<button type="button" class="t-dl-row" id="first">Pedido listo</button>
				<button type="button" class="t-dl-row">Pedido en camino</button>
			</div>
		</Sheet>
	</Sheet>
</div>
