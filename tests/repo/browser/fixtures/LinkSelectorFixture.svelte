<script lang="ts">
	import LinkSelector from '../../../../components/LinkSelector/LinkSelector.svelte';

	// `words` long gives labels that do not fit a narrow phone; `current` is the index of the page, empty for none
	let { theme = 'light', words = 'short', current = '0' }: { theme?: string; words?: string; current?: string } = $props();

	const labels = words === 'long' ? ['Resumen general', 'Actividad reciente', 'Configuración avanzada', 'Historial completo'] : ['Resumen', 'Actividad', 'Ajustes'];
	const links = labels.map((label, i) => ({ href: `#page-${i}`, label }));
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<LinkSelector label="Secciones" {links} current={current === '' ? undefined : Number(current)} />
</div>
