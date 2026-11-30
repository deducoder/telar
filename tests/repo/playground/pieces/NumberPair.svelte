<script lang="ts" module>
	export const piece = {
		title: 'Number pair',
		board: '03 Inputs',
		states: [
			'Default',
			'At minimum',
			'Equal'
		],
		checks: {
			'Default': '.t-pair > .t-field + .t-field .t-stepper--field',
			'At minimum': '.t-pair > .t-field:first-child button[aria-label="Menos"]:disabled',
			'Equal': '.t-pair > .t-field:first-child button[aria-label="Menos"]:not(:disabled)'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import NumberPair from '../../../../components/NumberPair/NumberPair.svelte';
</script>

<State name="Default"><NumberPair first={4} second={2} firstLabel="Lleva" secondLabel="Paga" decreaseLabel="Menos" increaseLabel="Más" help="Paga 2 de cada 4. Lo que paga no puede pasar de lo que lleva." /></State>
<State name="At minimum"><NumberPair first={2} second={1} min={1} firstLabel="Lleva" secondLabel="Paga" decreaseLabel="Menos" increaseLabel="Más" help="Paga 1 de cada 2. Lo que paga no puede pasar de lo que lleva." /></State>
<State name="Equal"><NumberPair first={3} second={3} margin={0} firstLabel="Lleva" secondLabel="Paga" decreaseLabel="Menos" increaseLabel="Más" help="Paga 3 de cada 3. Lo que paga no puede pasar de lo que lleva." /></State>
