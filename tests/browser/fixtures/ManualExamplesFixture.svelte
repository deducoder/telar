<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import DocDemo from '../../playground/manual/docs/DocDemo.svelte';
	import { demoOf } from '../../playground/manual/documents';
	import { playgroundTheme, shareTheme } from '../../playground/theme.svelte';

	// Examples of the manual with their piece drawn open and with the states of one screen, in a page longer than the window
	const theme = playgroundTheme();
	shareTheme(theme);

	type Example = Omit<ComponentProps<typeof DocDemo>, 'views'> & { states: { file: string; name?: string; text?: string }[] };
	const examples: Example[] = [
		{ id: 'sheet', title: 'Sheet', drawn: 560, states: [{ file: 'sheets/medium' }], caption: 'Una hoja abierta.' },
		{ id: 'dialog', title: 'Dialog', drawn: 440, states: [{ file: 'dialog/dialog-task' }] },
		{ id: 'menu', title: 'Menu', drawn: 440, states: [{ file: 'surfaces/card-with-actions' }] },
		{ id: 'palette', title: 'Command palette', drawn: 560, states: [{ file: 'command-palette/palette' }] },
		{ id: 'vertical', title: 'Steps', states: [{ file: 'steps/vertical' }] },
		{
			id: 'summary-bar-states',
			title: 'Summary bar',
			states: [
				{ file: 'navigation/summary-bar', name: 'Normal', text: 'Cuenta arriba, total abajo.' },
				{ file: 'navigation/summary-bar-disabled', name: 'Apagada', text: 'El resumen se queda y dice por qué.' },
				{ file: 'navigation/summary-bar-large-figures', name: 'Cifras grandes', text: 'Solo número y unidad.' },
				{ file: 'navigation/summary-bar-desktop', name: 'En computadora', text: 'Centrada, sobre el borde inferior.' }
			]
		},
		{
			id: 'save-photo-states',
			title: 'Task',
			drawn: 560,
			states: [
				{ file: 'sheets/save-photo', name: 'Lista', text: 'La hoja envía su formulario con la foto.' },
				{ file: 'sheets/save-photo-busy', name: 'Guardando', text: 'Mientras guarda, la hoja no se cierra.' }
			]
		}
	];
	const load = Promise.all(examples.map(async ({ states, ...rest }) => ({ ...rest, views: await Promise.all(states.map(async ({ file, ...one }) => ({ ...one, id: file.split('/')[1], demo: (await demoOf(file))! }))) })));
</script>

<div class="telar" data-theme={theme.mode} style="padding:16px;min-height:100dvh">
	<button type="button" class="t-btn t-btn--secondary" data-mode onclick={() => theme.toggle()}>Cambiar de modo</button>
	<div style="max-width:800px;margin:0 auto">
		{#await load then all}
			{#each all as one (one.id)}<DocDemo {...one} />{/each}
		{/await}
	</div>
	<div style="height:600px"></div>
</div>
