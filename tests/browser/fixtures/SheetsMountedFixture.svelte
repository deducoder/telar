<script lang="ts">
	import { untrack } from 'svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';

	// A sheet and the sections written in it, open with the page as at its address: `deep` opens three of them, not one
	let { theme = 'light', deep = '' }: { theme?: string; deep?: string } = $props();
	let outer = $state(true);
	let one = $state(true);
	let two = $state(untrack(() => !!deep));
	let three = $state(untrack(() => !!deep));
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open={outer} title="Ajustes" closeLabel="Cerrar">
		<p>Ajustes</p>
		<Sheet bind:open={one} title="Avisos" closeLabel="Cerrar">
			<p>Avisos</p>
			<button type="button" class="t-btn" id="more" onclick={() => (two = true)}>Más</button>
			<Sheet bind:open={two} title="Aviso" closeLabel="Cerrar">
				<p>Aviso</p>
				<Sheet bind:open={three} title="Sonido" closeLabel="Cerrar"><p>Sonido</p></Sheet>
			</Sheet>
		</Sheet>
	</Sheet>
</div>
