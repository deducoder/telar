<script lang="ts" module>
	export const piece = {
		title: 'SidePanel',
		board: 'Side panel',
		states: [
			'Zones',
			'Panel',
			'Dialog',
			'With status',
			'Phone sheet',
			'Tablet sheet',
			'Busy',
			'Confirmation'
		],
		// Each state is a window of its own width, so a check names the frame and, after `>>>`, what must exist inside it
		checks: {
			'Zones': 'iframe >>> .t-sidepanel--zones .t-sidepanel-foot .t-decide > .t-btn--secondary + .t-btn--primary',
			'Panel': 'iframe >>> aside.t-sidepanel .t-sidepanel-head button[aria-label="Opciones"]',
			'Dialog': 'iframe >>> .t-dialog--view .t-sidepanel-head button[aria-label="Ver en panel"]',
			'With status': 'iframe >>> aside.t-sidepanel > .t-badge--warning',
			'Phone sheet': 'iframe >>> .t-sheet .body > .t-sidepanel-acts',
			'Tablet sheet': 'iframe >>> .t-sheet button[aria-label="Ver en diálogo"]',
			'Busy': 'iframe >>> .t-sheet button[aria-label="Cerrar"][aria-disabled="true"]',
			'Confirmation': 'iframe >>> .t-dialog[role="alertdialog"]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';

	// The panel, the dialog and the sheet depend on the width of the window, not of the box they are in: each state is the page of
	// the fixture in an iframe of the width of its device, drawn smaller when the screen is narrower than that.
	let { mode = 'light' }: { mode?: 'light' | 'dark' } = $props();
	let room = $state(0);
	const frames = {
		Zones: { width: 1024, height: 520, query: '&zones=1' },
		Panel: { width: 1024, height: 520, query: '' },
		Dialog: { width: 720, height: 560, query: '&view=dialog' },
		'With status': { width: 1024, height: 520, query: '&badge=1' },
		'Phone sheet': { width: 390, height: 640, query: '' },
		'Tablet sheet': { width: 720, height: 640, query: '' },
		Busy: { width: 390, height: 640, query: '&busy=1' },
		Confirmation: { width: 390, height: 640, query: '&asking=1' }
	};
</script>

{#snippet device(name: keyof typeof frames)}
	{@const frame = frames[name]}
	{@const scale = room ? Math.min(1, room / frame.width) : 1}
	<div class="box" style:height="{frame.height * scale}px" bind:clientWidth={room}>
		<iframe title={name} src="?fixture=SidePanelPiece&theme={mode}{frame.query}" style:width="{frame.width}px" style:height="{frame.height}px" style:transform="scale({scale})"></iframe>
	</div>
{/snippet}

<State name="Zones">{@render device('Zones')}</State>
<State name="Panel">{@render device('Panel')}</State>
<State name="Dialog">{@render device('Dialog')}</State>
<State name="With status">{@render device('With status')}</State>
<State name="Phone sheet">{@render device('Phone sheet')}</State>
<State name="Tablet sheet">{@render device('Tablet sheet')}</State>
<State name="Busy">{@render device('Busy')}</State>
<State name="Confirmation">{@render device('Confirmation')}</State>

<style>
	.box {
		position: relative;
		width: 100%;
		overflow: hidden;
		border: 1px solid var(--line);
		border-radius: var(--radius-card);
		background: var(--surface);
	}
	iframe {
		display: block;
		border: 0;
		transform-origin: 0 0;
	}
</style>
