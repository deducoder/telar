<script lang="ts">
	import Question from './Question.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let dialog = $state(true);
	let sheet = $state(false);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Question bind:open={dialog} title="Pregunta" yes="Si" no="No" message={inside} />
</div>

{#snippet inside()}
	<button type="button" id="open-sheet" onclick={() => (sheet = true)}>Abrir hoja</button>
	<Sheet bind:open={sheet} title="Hoja" closeLabel="Cerrar hoja"><p>Contenido</p></Sheet>
{/snippet}
