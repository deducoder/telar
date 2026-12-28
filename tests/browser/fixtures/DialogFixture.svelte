<script lang="ts">
	import Question from './Question.svelte';

	let { theme = 'light', answers = 'pair' }: { theme?: string; answers?: string } = $props();

	const cases: Record<string, { yes: string; no?: string; destructive?: boolean }> = {
		pair: { yes: 'Publicar', no: 'Ahora no' },
		destructive: { yes: 'Eliminar', no: 'Cancelar', destructive: true },
		long: { yes: 'Eliminar la sección para siempre', no: 'Conservar la sección', destructive: true },
		one: { yes: 'Entendido' }
	};
	let open = $state(true);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Question bind:open title="¿Eliminar Sección uno?" message="Se elimina para siempre. Los elementos que tenga se quedan sin sección." {...cases[answers]} />
</div>
