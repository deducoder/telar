<script lang="ts">
	import Sheet from '../../../components/Sheet/Sheet.svelte';

	// `under`: the section opens over a sheet, which shows it in its frame; without it the section is a layer of its own.
	const { theme = 'light', under = '' }: { theme?: string; under?: string } = $props();
	let sheet = $state(true);
	let section = $state(false);
	let saved = $state(0);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<button type="button" id="open" onclick={() => (section = true)}>Abrir</button>
	{#if under}<Sheet bind:open={sheet} title="Ajustes" closeLabel="Cerrar"><button type="button" id="inside" onclick={() => (section = true)}>Abrir</button></Sheet>{/if}
	<Sheet bind:open={section} section title="Editar sección" closeLabel="Cerrar" doneLabel="Listo" onsubmit={() => saved++}>
		<input name="name" aria-label="Nombre" required />
		{#snippet actions()}<button type="submit" id="delete" formaction="/sections/1/delete" formmethod="post" formnovalidate>Eliminar</button>{/snippet}
	</Sheet>
	<output id="saved">{saved}</output>
</div>
