<script lang="ts" module>
	export const piece = {
		title: 'Range field',
		board: '03 Fields',
		states: [
			'Sin valores',
			'Con horario',
			'Con error'
		],
		checks: {
			'Sin valores': '.t-range > .t-affix:first-child input.t-input:not(.is-error)[aria-label="Desde"]',
			'Con horario': '.t-range input.t-input:not(.is-error)[aria-label="Hasta"]',
			'Con error': '.t-range:has(input.is-error[aria-invalid="true"]) + .t-help--error'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import RangeField from '../../../../components/RangeField.svelte';
</script>

<State name="Sin valores"><RangeField startLabel="Desde" endLabel="Hasta" separator="a" error="La hora final debe ser después de la inicial" type="time" /></State>
<State name="Con horario"><RangeField start="09:00" end="18:00" startLabel="Desde" endLabel="Hasta" separator="a" error="La hora final debe ser después de la inicial" type="time" /></State>
<State name="Con error"><RangeField start="18:00" end="09:00" startLabel="Desde" endLabel="Hasta" separator="a" error="La hora final debe ser después de la inicial" type="time" submitted /></State>
