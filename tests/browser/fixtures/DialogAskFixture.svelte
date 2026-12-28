<script lang="ts">
	import Question from './Question.svelte';

	// A question a person opens from its button, counting what it answers. `long`: a long message, and with `answers` long answers too, one over the other
	let { theme = 'light', destructive = '', alone = '', long = '' }: { theme?: string; destructive?: string; alone?: string; long?: string } = $props();
	const message = $derived(`Se elimina para siempre${long ? ', con sus precios, sus fotos y todo lo que alguien escribió en él' : ''}.${long === 'answers' ? ' No se puede deshacer.' : ''}`);
	let open = $state(false);
	let confirmed = $state(0);
	let cancelled = $state(0);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh">
	<button type="button" id="before">Antes</button>
	<button type="button" id="ask" onclick={() => (open = true)}>Preguntar</button>
	<Question
		bind:open
		title="¿Eliminar?"
		{message}
		yes={long === 'answers' ? 'Eliminar la sección' : 'Eliminar'}
		no={alone ? undefined : long === 'answers' ? 'Conservar la sección' : 'Cancelar'}
		destructive={!!destructive}
		onyes={() => confirmed++}
		onno={() => cancelled++}
	/>
	<output id="confirmed">{confirmed}</output><output id="cancelled">{cancelled}</output>
</div>
