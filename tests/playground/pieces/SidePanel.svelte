<script lang="ts" module>
	export const piece = {
		title: 'SidePanel',
		board: 'Side panel',
		states: ['Zones', 'With status', 'Question over it'],
		// Each state is a window of the width of a computer, so a check names the frame and, after `>>>`, what must exist inside it
		checks: {
			'Zones': 'iframe >>> .t-sidepanel--zones .t-sidepanel-foot .t-decide > .t-btn--secondary + .t-btn--primary',
			'With status': 'iframe >>> .t-sidepanel-head > .t-badge--plain',
			'Question over it': 'iframe >>> .t-dialog[role="alertdialog"]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';

	// The width of the panel depends on the width of the window, not of the box it is in: each state is the page of the fixture in
	// an iframe of the width of a computer, drawn smaller when the screen is narrower than that.
	let { mode = 'light' }: { mode?: 'light' | 'dark' } = $props();
	let room = $state(0);
	const frames = {
		Zones: { width: 1024, height: 520, query: '' },
		'With status': { width: 1024, height: 520, query: '&badge=1' },
		'Question over it': { width: 1024, height: 520, query: '&asking=1' }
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
<State name="With status">{@render device('With status')}</State>
<State name="Question over it">{@render device('Question over it')}</State>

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
