<script lang="ts">
	import Button from '../../../components/Button/Button.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';

	// `lines`: how much content the sheet has over its lower zone. `check`: the sheet saves, so its body goes in a form.
	const { theme = 'light', lines = 3, size = 'half', check = '' }: { theme?: string; lines?: number; size?: 'half' | 'full'; check?: string } = $props();
	let open = $state(true);
	let section = $state(false);
	const ends = $derived(check ? { doneLabel: 'Guardar', onsubmit: () => {} } : {});
</script>

{#snippet content(count: number)}
	{#each Array.from({ length: count }, (_, i) => i) as line (line)}<p class="line" style="margin:0;padding:12px 0">Línea {line + 1}</p>{/each}
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open {size} title="Editar sección" closeLabel="Cerrar" {...ends}>
		{@render content(Number(lines))}
		{#snippet actions()}
			<Button block variant="secondary" onclick={() => (section = true)}>Duplicar</Button>
			<Button block variant="text" danger disabled disabledReason="Tiene 3 elementos.">Eliminar</Button>
			<div class="t-decide"><Button variant="secondary">Ocultar</Button><Button>Mostrar</Button></div>
		{/snippet}
	</Sheet>
	<Sheet bind:open={section} section title="Opciones" closeLabel="Cerrar" {...ends}>
		{@render content(Number(lines))}
		{#snippet actions()}<Button block variant="text" danger>Quitar</Button>{/snippet}
	</Sheet>
</div>
