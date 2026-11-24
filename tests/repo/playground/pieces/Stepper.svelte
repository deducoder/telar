<script lang="ts" module>
	export const piece = {
		title: 'Stepper',
		board: '03 Fields',
		states: [
			'Normal',
			'En el mínimo',
			'En el máximo',
			'Pequeño',
			'Pequeño, con quitar',
			'Como campo'
		],
		checks: {
			'Normal': '.t-stepper:not(.t-stepper--small):not(.t-stepper--field) > button:not(:disabled) + output',
			'En el mínimo': '.t-stepper > button[aria-label="Quitar uno"]:disabled',
			'En el máximo': '.t-stepper > button[aria-label="Agregar uno"]:disabled',
			'Pequeño': '.t-stepper--small',
			'Pequeño, con quitar': '.t-stepper--small > button[aria-label="Quitar del carrito"]',
			'Como campo': '.t-field > label.t-label + .t-stepper--field > input'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Stepper from '../../../../components/Stepper.svelte';
</script>

<State name="Normal"><Stepper value={2} min={1} max={9} decreaseLabel="Quitar uno" increaseLabel="Agregar uno" label="Cantidad" /></State>
<State name="En el mínimo"><Stepper value={1} min={1} max={9} decreaseLabel="Quitar uno" increaseLabel="Agregar uno" label="Cantidad" /></State>
<State name="En el máximo"><Stepper value={9} min={1} max={9} decreaseLabel="Quitar uno" increaseLabel="Agregar uno" label="Cantidad" maxText="Máximo" /></State>
<State name="Pequeño"><Stepper variant="small" value={3} min={1} max={9} decreaseLabel="Quitar uno" increaseLabel="Agregar uno" label="Cantidad" /></State>
<State name="Pequeño, con quitar"><Stepper variant="small" value={1} min={1} max={9} decreaseLabel="Quitar uno" increaseLabel="Agregar uno" removeLabel="Quitar del carrito" onremove={() => {}} label="Cantidad" /></State>
<State name="Como campo"><Stepper variant="field" value={30} min={0} max={100} step={5} decreaseLabel="Menos" increaseLabel="Más" label="Descuento" /></State>
