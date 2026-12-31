<script lang="ts">
	import Question from './Question.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(true);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Question bind:open title="¿Eliminar Sección uno?" message="Se elimina para siempre. Los elementos que tenga se quedan sin sección." yes="Eliminar la sección para siempre" no="Conservar la sección" destructive />
</div>
