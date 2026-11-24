<script lang="ts" module>
	export const device = {
		title: 'Página larga con capas',
		note: 'Barras de Safari',
		steps: [
			'Con la hoja, el diálogo y el aviso abiertos, desplaza la página hacia arriba y hacia abajo.',
			'Mira las barras de Safari ocultarse y mostrarse.',
			'La hoja, el diálogo y el aviso se quedan en la pantalla visible, sin saltos.'
		]
	};
</script>

<script lang="ts">
	import Sheet from '../../../../components/Sheet.svelte';
	import Dialog from '../../../../components/Dialog.svelte';
	import Toast from '../../../../components/Toast.svelte';

	// A long page, scrolled down, with a sheet, a dialog over it and a toast.
	let { theme = 'light' }: { theme?: string } = $props();
	const toast = { id: 1, tone: 'ok' as const, text: 'Saved' };
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text)">
	<div style="height:4000px;padding:16px"><p>A long page</p></div>
	<Sheet open title="Title" closeLabel="Close">
		<p>Content</p>
	</Sheet>
	<Dialog open title="Sure?" message="This cannot be undone." confirmLabel="Yes" cancelLabel="No" />
	<Toast {toast} />
</div>
