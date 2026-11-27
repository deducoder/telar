<script lang="ts">
	import CommandPalette from '../../../../components/CommandPalette.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(false);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh">
	<button type="button" id="opener" onclick={() => (open = true)}>Abrir</button>
	<p style="margin:0;height:1200px">La página de abajo</p>
	<CommandPalette bind:open label="Buscar" placeholder="Buscar o ejecutar" closeLabel="Cerrar" />
</div>
