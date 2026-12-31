<script lang="ts">
	import { givenTo } from '../attempt';
	import type { LoadedAttempt } from '../documents';
	import { ownMode } from '../own-mode.svelte';
	import ExampleBar from './ExampleBar.svelte';
	import Inset from './Inset.svelte';

	/** The states of a component, all fixed and side by side: a row for each state and a column for each form of the piece. */
	let { loaded }: { loaded: LoadedAttempt } = $props();

	const Drawn = $derived(loaded.component);
	const states = $derived(loaded.attempt.states!);
	const mode = ownMode();
	/** A state of the pointer or the keyboard, held as the gallery of the piece does. */
	const held = (name?: string) => (cell: HTMLElement) => {
		if (name) for (const one of cell.querySelectorAll(states.control)) one.classList.add(...name.split(' '));
	};
</script>

<div class="box" class:small={states.small} data-state-table>
	<Inset theme={mode.now} wide>
		<table class:columns={states.columns} class:words={states.words} class:sized={states.forms.some(({ width }) => width)} style:--forms={states.forms.length}>
			<thead><tr><th scope="col"><span class="t-vh">Estado</span></th>{#each states.forms as { name, width } (name)}<th scope="col" style:width={width && `${width}px`}>{name}</th>{/each}</tr></thead>
			<tbody>
				{#each states.rows as { name, held: state, props } (name)}
					<tr>
						<th scope="row">{name}</th>
						{#each states.forms as form (form.name)}
							<td class:own={form.width} style:min-width={form.width && `${form.width}px`}>{#if form.without?.includes(name)}<span class="none">No aplica</span>{:else}<div inert {@attach held(state)}><Drawn {...givenTo(form.props, props)} /></div>{/if}</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</Inset>
	<ExampleBar onmode={mode.toggle} modeLabel="Cambiar el modo de los estados" />
</div>

<style>
	/* Only the arrangement of Telar pieces */
	.box {
		margin-top: 8px;
		border: 1px solid var(--line);
		border-radius: var(--radius-block);
		overflow: clip;
		container-type: inline-size;
	}
	table {
		width: 100%;
		border-collapse: separate;
		border-spacing: 8px 12px;
		table-layout: fixed;
		font: 400 15px/22px var(--font-text);
	}
	th {
		padding: 0;
		text-align: left;
		font-weight: 400;
	}
	thead th {
		font: 500 14px/20px var(--font-text);
	}
	thead th:first-child {
		width: 84px;
	}
	td {
		padding: 0;
	}
	.none {
		color: var(--text-muted);
	}
	/* Its row and its column already say what it is */
	td :global(.t-label) {
		position: absolute;
		clip-path: inset(50%);
	}
	/* Its rows are what answers, and not what is over them */
	td :global(.t-table-head) {
		display: none;
	}
	/* A swatch keeps its room for the rings of what is chosen and of the focus, which a column does not give to a line of five */
	td :global(.t-swatches) {
		grid-template-columns: repeat(auto-fill, 44px);
		justify-content: start;
		column-gap: 16px;
	}
	/* The outline of what is dragged goes around the piece: its room, so it does not cross the one next to it */
	td :global(.t-file.is-drop:not(.t-file--compact)) {
		margin: 12px;
	}
	/* The text of a tooltip, held open: over its control and at its distance, in the cell and not over the page */
	td > div:has(> :global(.t-tipped > .is-on)) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		gap: 8px;
	}
	td :global(.t-tipped > .is-on) {
		order: -1;
		/* Placed only so that its arrow stays on it */
		position: relative !important;
		z-index: auto;
		max-width: 100%;
		opacity: 1 !important;
		visibility: visible !important;
	}
	/* The middle of its button, which starts where the text does */
	td :global(.t-tipped > .is-on > .t-arrow) {
		left: 54px;
	}
	/* The box of a popover, held open: under its button and in the cell, not over the page */
	td > div:has(> :global(div > .t-popover-wrap.is-on)) > :global(div) {
		display: grid !important;
		justify-items: start;
		gap: 8px;
	}
	tr:has(:global(.t-popover-wrap.is-on)) > * {
		vertical-align: top;
	}
	/* The middle of its button, which starts where the box does */
	td :global(.t-popover-wrap.is-on > .t-arrow) {
		left: 48px;
	}
	td :global(.t-popover-wrap.is-on) {
		position: relative !important;
		inset: auto !important;
		max-width: 100%;
		opacity: 1 !important;
		visibility: visible !important;
		transform: none !important;
		translate: none !important;
	}
	/* On a computer with a mouse the button of each one is narrower, and so is its middle nearer */
	@media (min-width: 1024px) and (hover: hover) and (pointer: fine) {
		td :global(.t-tipped > .is-on > .t-arrow) {
			left: 47px;
		}
		td :global(.t-popover-wrap.is-on > .t-arrow) {
			left: 40px;
		}
	}
	/* On a phone each state is its name with its forms under it */
	@media (max-width: 719px) {
		table:not(.columns, .words),
		table:not(.columns, .words) :is(tbody, tr, tbody th, td) {
			display: block;
		}
		table:not(.columns, .words) thead {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
		table:not(.columns, .words) tr + tr {
			margin-top: 20px;
		}
		table:not(.columns, .words) tbody th {
			color: var(--text-muted);
		}
		table:not(.columns, .words) td {
			margin-top: 8px;
		}
		/* The longest name of a column has to leave room before the next one, whatever the width of the phone: each is as wide as its name needs, and they take the gaps of the edges and of the name of the state, which draw nothing */
		.columns {
			width: calc(100% + 24px);
			margin-inline: -16px -8px;
			table-layout: auto;
		}
		.columns thead th {
			font: 500 13px/18px var(--font-text);
		}
		/* Side by side, the only state needs no name in sight: its room goes to the columns */
		.columns thead th:first-child {
			width: 0;
		}
		.columns tbody th {
			position: absolute;
			clip-path: inset(50%);
		}
		/* What has its own width is not alone in a line */
		table.sized tbody tr {
			display: grid;
			grid-template-columns: max-content minmax(0, 1fr);
			gap: 0 24px;
			align-items: start;
		}
		table.sized :is(tbody th, td:not(.own)) {
			grid-column: 1 / -1;
		}
		.small table:not(.columns, .words) tbody tr {
			display: grid;
			grid-template-columns: repeat(3, max-content);
			gap: 12px 20px;
		}
		.small table:not(.columns, .words) tbody th {
			grid-column: 1 / -1;
			margin-bottom: -4px;
		}
		.small table:not(.columns, .words) td {
			margin-top: 0;
		}
	}
	/* As wide as their words: where the name of the state leaves them no room, it goes over them, and they stay under their names. Small pieces still have it here */
	@container (max-width: 759px) {
		:where(.box:not(.small)) .words,
		:where(.box:not(.small)) .words :is(thead, tbody, tbody th, td) {
			display: block;
		}
		:where(.box:not(.small)) .words tr {
			display: grid;
			grid-template-columns: repeat(var(--forms), minmax(0, 1fr));
			gap: 8px;
		}
		:where(.box:not(.small)) .words tbody tr {
			margin-top: 20px;
		}
		:where(.box:not(.small)) .words thead th:first-child {
			position: absolute;
			clip-path: inset(50%);
		}
		:where(.box:not(.small)) .words tbody th {
			grid-column: 1 / -1;
			color: var(--text-muted);
		}
	}
	/* And where not even alone they fit in a line, three in each */
	@container (max-width: 599px) {
		.words,
		.words :is(tbody, tbody th, td) {
			display: block;
		}
		.words thead {
			position: absolute;
			clip-path: inset(50%);
		}
		.words tr {
			display: grid;
			grid-template-columns: repeat(3, max-content);
			gap: 12px;
		}
		.small .words tr {
			column-gap: 20px;
		}
		.words tbody tr + tr {
			margin-top: 20px;
		}
		.words tbody tr:first-child {
			margin-top: 0;
		}
		.words tbody th {
			grid-column: 1 / -1;
			margin-bottom: -4px;
			color: var(--text-muted);
		}
	}
	@container (max-width: 319px) {
		:where(.box:not(.small)) .words tr {
			grid-template-columns: repeat(2, max-content);
		}
	}
</style>
