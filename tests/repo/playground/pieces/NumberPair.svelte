<script lang="ts" module>
	export const piece = {
		title: 'Number pair',
		board: '03 Fields',
		states: [
			'Normal',
			'En el mínimo',
			'Iguales'
		],
		checks: {
			'Normal': '.t-pair > .t-field + .t-field .t-stepper--field',
			'En el mínimo': '.t-pair > .t-field:first-child button[aria-label="Menos"]:disabled',
			'Iguales': '.t-pair > .t-field:first-child button[aria-label="Menos"]:not(:disabled)'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import NumberPair from '../../../../components/NumberPair.svelte';
</script>

<State name="Normal"><NumberPair first={2} second={4} firstLabel="Mínimo" secondLabel="Máximo" decreaseLabel="Menos" increaseLabel="Más" help="El máximo no puede ser menor que el mínimo." /></State>
<State name="En el mínimo"><NumberPair first={1} second={4} min={1} firstLabel="Mínimo" secondLabel="Máximo" decreaseLabel="Menos" increaseLabel="Más" help="El máximo no puede ser menor que el mínimo." /></State>
<State name="Iguales"><NumberPair first={3} second={3} firstLabel="Mínimo" secondLabel="Máximo" decreaseLabel="Menos" increaseLabel="Más" help="El máximo no puede ser menor que el mínimo." /></State>
