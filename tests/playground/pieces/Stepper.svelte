<script lang="ts" module>
	export const piece = {
		title: 'Stepper',
		board: '03 Inputs',
		states: [
			'Default',
			'At minimum',
			'At maximum',
			'Small',
			'Small, with remove',
			'As field',
			'Help',
			'With error',
			'Checking',
			'With success',
			'As field, with error'
		],
		checks: {
			'Default': '.t-stepper:not(.t-stepper--small):not(.t-stepper--field) > button:not(:disabled) + output',
			'At minimum': '.t-stepper > button[aria-label="Quitar uno"]:disabled',
			'At maximum': '.t-stepper > button[aria-label="Agregar uno"]:disabled',
			'Small': '.t-stepper--small',
			'Small, with remove': '.t-stepper--small > button[aria-label="Quitar"]',
			'As field': '.t-field > label.t-label + .t-stepper--field > input',
			'Help': '.t-field > span.t-label:has(.t-label-opt) + .t-stepper + .t-field-foot .t-help',
			'With error': '.t-stepper.is-error:not(.t-stepper--field) + .t-field-foot .t-help--error',
			'Checking': '.t-stepper + .t-field-foot .t-help--info .t-ico--running',
			'With success': '.t-stepper.is-ok + .t-field-foot .t-help--success',
			'As field, with error': '.t-stepper--field.is-error:has(> input[aria-invalid="true"]) + .t-field-foot .t-help--error'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Stepper from '../../../components/Stepper/Stepper.svelte';
</script>

<State name="Default"><Stepper value={2} min={1} max={9} decreaseLabel="Quitar uno" increaseLabel="Agregar uno" label="Cantidad" /></State>
<State name="At minimum"><Stepper value={1} min={1} max={9} decreaseLabel="Quitar uno" increaseLabel="Agregar uno" label="Cantidad" /></State>
<State name="At maximum"><Stepper value={9} min={1} max={9} decreaseLabel="Quitar uno" increaseLabel="Agregar uno" label="Cantidad" maxText="Máximo" /></State>
<State name="Small"><Stepper variant="small" value={3} min={1} max={9} decreaseLabel="Quitar uno" increaseLabel="Agregar uno" label="Cantidad" /></State>
<State name="Small, with remove"><Stepper variant="small" value={1} min={1} max={9} decreaseLabel="Quitar uno" increaseLabel="Agregar uno" removeLabel="Quitar" onremove={() => {}} label="Cantidad" /></State>
<State name="As field"><Stepper variant="field" value={30} min={0} max={100} step={5} decreaseLabel="Menos" increaseLabel="Más" label="Descuento" /></State>
<State name="Help"><Stepper value={2} min={1} max={9} decreaseLabel="Quitar uno" increaseLabel="Agregar uno" label="Sillas para niños" optional="opcional" help="Cuenta a los bebés." /></State>
<State name="With error"><Stepper value={6} min={1} max={9} decreaseLabel="Quitar uno" increaseLabel="Agregar uno" label="Personas" error="Solo quedan 4 lugares." /></State>
<State name="Checking"><Stepper value={4} min={1} max={9} decreaseLabel="Quitar uno" increaseLabel="Agregar uno" label="Personas" checking="Buscando lugar…" /></State>
<State name="With success"><Stepper value={4} min={1} max={9} decreaseLabel="Quitar uno" increaseLabel="Agregar uno" label="Personas" success="Hay lugar para 4." /></State>
<State name="As field, with error"><Stepper variant="field" value={30} min={0} max={100} step={5} decreaseLabel="Menos" increaseLabel="Más" label="Descuento" error="Con este precio, lo más es 20." /></State>
