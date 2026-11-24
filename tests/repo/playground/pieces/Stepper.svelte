<script lang="ts" module>
	export const piece = {
		title: 'Stepper',
		board: '03 Fields',
		states: [
			'Default',
			'At minimum',
			'At maximum',
			'Small',
			'Small, with remove',
			'As field'
		],
		checks: {
			'Default': '.t-stepper:not(.t-stepper--small):not(.t-stepper--field) > button:not(:disabled) + output',
			'At minimum': '.t-stepper > button[aria-label="Quitar uno"]:disabled',
			'At maximum': '.t-stepper > button[aria-label="Agregar uno"]:disabled',
			'Small': '.t-stepper--small',
			'Small, with remove': '.t-stepper--small > button[aria-label="Quitar del carrito"]',
			'As field': '.t-field > label.t-label + .t-stepper--field > input'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Stepper from '../../../../components/Stepper.svelte';
</script>

<State name="Default"><Stepper value={2} min={1} max={9} decreaseLabel="Quitar uno" increaseLabel="Agregar uno" label="Cantidad" /></State>
<State name="At minimum"><Stepper value={1} min={1} max={9} decreaseLabel="Quitar uno" increaseLabel="Agregar uno" label="Cantidad" /></State>
<State name="At maximum"><Stepper value={9} min={1} max={9} decreaseLabel="Quitar uno" increaseLabel="Agregar uno" label="Cantidad" maxText="Máximo" /></State>
<State name="Small"><Stepper variant="small" value={3} min={1} max={9} decreaseLabel="Quitar uno" increaseLabel="Agregar uno" label="Cantidad" /></State>
<State name="Small, with remove"><Stepper variant="small" value={1} min={1} max={9} decreaseLabel="Quitar uno" increaseLabel="Agregar uno" removeLabel="Quitar del carrito" onremove={() => {}} label="Cantidad" /></State>
<State name="As field"><Stepper variant="field" value={30} min={0} max={100} step={5} decreaseLabel="Menos" increaseLabel="Más" label="Descuento" /></State>
