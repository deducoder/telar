<script lang="ts" module>
	export const piece = {
		title: 'Fila de opción',
		board: '02 Selection',
		states: ['Normal', 'Seleccionada', 'Con hover', 'Apagada', 'Con precio'],
		checks: {
			'Normal': 'label.t-choice:not(.is-hover):not(.is-off):not(:has(input:checked))',
			'Seleccionada': 'label.t-choice:has(input:checked)',
			'Con hover': 'label.t-choice.is-hover',
			'Apagada': 'label.t-choice.is-off:has(input:disabled)',
			'Con precio': 'label.t-choice .x'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Normal">
	<label class="t-choice"><input class="t-radio" type="radio" name="choice-normal" /><span>Bebidas</span></label>
</State>
<State name="Seleccionada">
	<label class="t-choice"><input class="t-radio" type="radio" name="choice-selected" checked /><span>Platillos</span></label>
</State>
<State name="Con hover">
	<label class="t-choice is-hover"><input class="t-radio" type="radio" name="choice-hover" /><span>Postres</span></label>
</State>
<State name="Apagada">
	<label class="t-choice is-off"><input class="t-radio" type="radio" name="choice-off" disabled /><span>Entrega a domicilio</span></label>
</State>
<State name="Con precio">
	<label class="t-choice"><input class="t-check" type="checkbox" /><span>Salsa extra</span><span class="x">+$10</span></label>
</State>
