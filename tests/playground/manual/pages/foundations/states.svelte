<script module lang="ts">
	export const page = { title: 'States', group: 'Foundations', family: 'Forma y movimiento', order: 11.5 };
</script>

<script lang="ts">
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import See from '../../foundations/See.svelte';
	import TryButton from '../../docs/buttons/try-button.svelte';
	import TryChip from '../../docs/chip/try-chip.svelte';
	import TryField from '../../docs/field/try-field.svelte';
	import EachPiece from '../../states/EachPiece.svelte';
	import HeldPiece from '../../states/HeldPiece.svelte';
	import { stateNames, states, type StateName } from '../../states/states';
	import { orders, together } from '../../states/together';

	const button = { component: TryButton, control: '.t-btn', props: { variant: 'tonal' } };
	const field = { component: TryField, control: '.t-input', props: { label: 'Código', value: 'MURAL' } };
	/** Each state on a piece that has it. */
	const drawn: Record<StateName, { component: any; control: string; props: Record<string, unknown>; held?: string }> = {
		Reposo: button,
		Señalado: { ...button, held: 'is-hover' },
		Presionado: { ...button, held: 'is-active' },
		Elegido: { component: TryChip, control: 'button', props: { label: 'Hoy', pressed: true } },
		Foco: { ...button, held: 'is-focus' },
		Esperando: { ...button, props: { ...button.props, busy: true } },
		Apagado: { ...button, props: { ...button.props, disabled: true } },
		Revisando: { ...field, props: { ...field.props, checking: 'Revisando…' } },
		Comprobado: { ...field, props: { ...field.props, success: 'Sirve.' } },
		Error: { ...field, props: { ...field.props, error: 'Ya venció.', submitted: true } }
	};
</script>

<FoundationPage lede="Todas las piezas responden igual: la misma lista de estados, con los mismos nombres y las mismas cantidades. Cambia una pieza solo cuando hay una razón, y aquí se dice cuál.">
	<section data-section="list">
		<h2>The list</h2>
		<ul class="states">
			{#each stateNames as name (name)}
				<li data-state={name}>
					<div class="well"><HeldPiece {...drawn[name]} /></div>
					<div class="said"><b>{name}</b><p>{states[name].means}</p><p class="note">{states[name].changes}</p></div>
				</li>
			{/each}
		</ul>
		<See items={[{ what: 'Cómo va algo que avanza, como un pedido', path: 'foundations/statuses', where: 'Statuses' }]} />
	</section>

	<section data-section="together">
		<h2>When two meet</h2>
		<p>Lo elegido, el foco y lo que contesta un campo se suman a lo demás. En lo que sigue, gana el primero.</p>
		<ul class="orders">
			{#each orders as one (one.of)}<li data-order><span>{one.of}</span><b>{one.states.join(' > ')}</b></li>{/each}
		</ul>
		<ul class="pairs">
			{#each together as { a, b, wins, says, looks } (a + b)}
				<li data-pair="{a} {b}" data-wins={wins}>
					<div class="three">
						{#each looks as look, at (at)}<div class="one"><div class="well"><HeldPiece {...look} /></div><span>{[a, b, 'Los dos'][at]}</span></div>{/each}
					</div>
					<p><b>{wins ? `Gana ${wins.toLowerCase()}.` : 'Se suman.'}</b> <span class="note">{says}</span></p>
				</li>
			{/each}
		</ul>
	</section>

	<section data-section="pieces">
		<h2>Each piece</h2>
		<p>Elige una para verla en los estados que tiene. Avatar, Skeleton y Tooltip no salen porque no responden; ActionBar, AppBar y Popover, porque lo que responde en ellos son sus botones.</p>
		<EachPiece />
	</section>
</FoundationPage>

<style>
	.states,
	.orders,
	.pairs,
	.apart {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.states li {
		display: grid;
		grid-template-columns: 200px minmax(0, 1fr);
		gap: 20px;
		padding: 12px 0;
		border-bottom: 1px solid var(--line);
	}
	.well {
		display: grid;
		align-items: center;
		min-height: 96px;
		box-sizing: border-box;
		padding: 16px;
		border-radius: var(--radius-block);
		box-shadow: inset 0 0 0 1px var(--line);
	}
	.said {
		display: grid;
		gap: 4px;
		align-content: center;
		font: 400 15px/22px var(--font-text);
	}
	.said p {
		margin: 0;
	}
	.said b {
		font: 500 16px/24px var(--font-text);
	}
	.note {
		color: var(--text-muted);
	}
	.orders {
		display: grid;
		gap: 8px;
		font: 400 15px/22px var(--font-text);
	}
	.orders li {
		display: flex;
		flex-wrap: wrap;
		gap: 0 12px;
	}
	.orders span {
		flex: 0 0 200px;
		color: var(--text-muted);
	}
	b {
		font-weight: 500;
	}
	.pairs li {
		padding: 16px 0;
		border-bottom: 1px solid var(--line);
		font: 400 15px/22px var(--font-text);
	}
	.pairs p {
		margin: 12px 0 0;
	}
	.three {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 8px;
	}
	.one {
		display: grid;
		grid-template-rows: 1fr auto;
		gap: 4px;
		min-width: 0;
		font: 400 13px/18px var(--font-text);
		text-align: center;
	}
	.apart {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
		gap: 0 24px;
	}
	.apart li {
		display: grid;
		gap: 4px;
		align-content: start;
		padding: 16px 0;
		border-bottom: 1px solid var(--line);
		font: 400 15px/22px var(--font-text);
	}
	.apart li > b {
		font: 500 16px/24px var(--font-text);
	}
	.apart li > span {
		font: 400 13px/18px var(--font-text);
	}
	.apart p {
		margin: 0;
	}
	@media (max-width: 719px) {
		.three .well {
			padding: 12px 8px;
		}
		.states li {
			grid-template-columns: minmax(0, 1fr);
			gap: 12px;
			padding: 16px 0;
		}
	}
</style>
