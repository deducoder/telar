<script lang="ts">
	import Dialog from '../../../components/Dialog/Dialog.svelte';

	// A question a person opens from its button, counting what it answers
	let { theme = 'light', destructive = '', alone = '', long = '' }: { theme?: string; destructive?: string; alone?: string; long?: string } = $props();
	let open = $state(false);
	let confirmed = $state(0);
	let cancelled = $state(0);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh">
	<button type="button" id="before">Antes</button>
	<button type="button" id="ask" onclick={() => (open = true)}>Preguntar</button>
	<Dialog
		bind:open
		title="¿Eliminar?"
		message={long ? 'Se elimina para siempre, con sus precios, sus fotos y todo lo que alguien escribió en él.' : 'Se elimina para siempre.'}
		confirmLabel="Eliminar"
		cancelLabel={alone ? undefined : 'Cancelar'}
		destructive={!!destructive}
		onconfirm={() => confirmed++}
		oncancel={() => cancelled++}
	/>
	<output id="confirmed">{confirmed}</output><output id="cancelled">{cancelled}</output>
</div>
