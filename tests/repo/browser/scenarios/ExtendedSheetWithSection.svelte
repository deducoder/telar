<script lang="ts" module>
	export const device = {
		title: 'Hoja extendida con sección',
		note: 'Teclado y acción fija',
		steps: [
			'La hoja abre extendida: toca el botón More para entrar a la sección.',
			'Toca el campo de la sección: el teclado no lo tapa y la hoja lo mantiene a la vista.',
			'Cierra el teclado: la hoja regresa a su lugar sin saltar.',
			'Regresa de la sección con el gesto y luego cierra la hoja.'
		]
	};
</script>

<script lang="ts">
	import Sheet from '../../../../components/Sheet.svelte';

	// An extended sheet with a field that opens a section, and a field inside the section.
	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(true);
	let size = $state<'half' | 'full'>('full');
	let section = $state(false);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open bind:size title="Details" closeLabel="Close">
		<input class="t-input" aria-label="Name" />
		<button type="button" id="more" class="t-btn t-btn--secondary" onclick={() => (section = true)}>More</button>
		<div style="height:600px"></div>
		<input class="t-input" aria-label="Last field" />
		{#snippet action()}<button class="t-btn t-btn--primary t-btn--block">Save</button>{/snippet}
	</Sheet>
	<Sheet bind:open={section} section title="More" closeLabel="Close" backLabel="Back">
		<input id="inside" class="t-input" aria-label="Inside" />
		<div style="height:600px"></div>
	</Sheet>
</div>
