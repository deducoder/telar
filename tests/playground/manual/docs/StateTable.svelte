<script lang="ts">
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
		if (name) cell.querySelector(states.control)!.classList.add(name);
	};
</script>

<div class="box" class:small={states.small} data-state-table>
	<Inset theme={mode.now} wide>
		<table>
			<thead><tr><th scope="col"><span class="t-vh">Estado</span></th>{#each states.forms as { name } (name)}<th scope="col">{name}</th>{/each}</tr></thead>
			<tbody>
				{#each states.rows as { name, held: state, props } (name)}
					<tr>
						<th scope="row">{name}</th>
						{#each states.forms as form (form.name)}
							<td><div inert {@attach held(state)}><Drawn {...form.props} {...props} /></div></td>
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
	}
	table {
		width: 100%;
		border-collapse: separate;
		border-spacing: 8px 12px;
		table-layout: fixed;
		font: 400 14px/20px var(--font-text);
	}
	th {
		padding: 0;
		text-align: left;
		font-weight: 400;
	}
	thead th {
		font-weight: 500;
	}
	thead th:first-child {
		width: 84px;
	}
	td {
		padding: 0;
	}
	/* Its row and its column already say what it is */
	td :global(.t-label) {
		position: absolute;
		clip-path: inset(50%);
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
		position: static !important;
		max-width: 100%;
		opacity: 1 !important;
		visibility: visible !important;
	}
	/* On a phone each state is its name with its forms under it */
	@media (max-width: 719px) {
		table,
		tbody,
		tr,
		tbody th,
		td {
			display: block;
		}
		thead {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
		tr + tr {
			margin-top: 20px;
		}
		tbody th {
			color: var(--text-muted);
		}
		td {
			margin-top: 8px;
		}
		.small tbody tr {
			display: grid;
			grid-template-columns: repeat(3, max-content);
			gap: 12px 20px;
		}
		.small tbody th {
			grid-column: 1 / -1;
			margin-bottom: -4px;
		}
		.small td {
			margin-top: 0;
		}
	}
</style>
