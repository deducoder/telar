<script lang="ts" module>
	export const piece = {
		title: 'Removed place',
		board: '04 Lists',
		states: [
			'Row',
			'Card'
		],
		checks: {
			'Row': '.t-row.t-removed[role="status"] > button.t-btn--text.t-btn--small.t-removed-undo[aria-label="Deshacer quitar Elemento dos"]',
			'Card': '.t-cardgrid > .t-card--sell.t-removed > .t-removed-over > button.t-removed-undo'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import RemovedPlace from '../../../../components/RemovedPlace/RemovedPlace.svelte';
</script>

<State name="Row">
	<RemovedPlace undoLabel="Deshacer" undoName="Deshacer quitar Elemento dos" removedLabel="Quitado">
		<span class="ph t-img t-img--thumb"></span><span>Elemento dos<small>Detalle breve</small></span>
	</RemovedPlace>
</State>
<State name="Card">
	<div class="t-cardgrid">
		<div class="t-card t-card--photo t-card--sell"><span class="t-card-ph"><span class="ph t-img"></span></span><h4>Elemento uno</h4><p class="t-card-desc">Descripción breve</p></div>
		<RemovedPlace shape="card" undoLabel="Deshacer" undoName="Deshacer quitar Elemento dos" removedLabel="Quitado">
			<span class="t-card-ph"><span class="ph t-img"></span></span><h4>Elemento dos</h4><p class="t-card-desc">Descripción breve</p>
		</RemovedPlace>
	</div>
</State>
