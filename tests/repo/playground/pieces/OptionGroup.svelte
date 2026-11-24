<script lang="ts" module>
	export const piece = {
		title: 'Option group',
		board: '02 Selection',
		states: [
			'Segmentado',
			'Colores',
			'Mosaicos',
			'Filas'
		],
		checks: {
			'Segmentado': '.t-seg[role="radiogroup"] > button[role="radio"][aria-checked="true"]',
			'Colores': '.t-swatches > .t-swatch[aria-checked="true"]',
			'Mosaicos': '.t-tiles > .t-tile[aria-checked="true"] > b',
			'Filas': '.t-field[role="radiogroup"]:has(.t-choice > .t-radio:checked):has(.t-choice.is-off > .t-radio:disabled)'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import OptionGroup from '../../../../components/OptionGroup.svelte';
</script>

<State name="Segmentado"><OptionGroup kind="segmented" label="Cómo lo quieres" value="l" options={[{ value: 'm', label: 'Mesa' }, { value: 'l', label: 'Llevar' }, { value: 'd', label: 'Domicilio' }]} /></State>
<State name="Colores"><OptionGroup kind="swatches" label="Color" value="v" options={[{ value: 'r', label: 'Rojo', color: '#b3261e' }, { value: 'v', label: 'Verde', color: '#2e6b3f' }, { value: 'a', label: 'Azul', color: '#233f91' }]} /></State>
<State name="Mosaicos"><OptionGroup kind="tiles" label="Tamaño" value="m" options={[{ value: 's', label: 'Chico', sample: 'Ch' }, { value: 'm', label: 'Mediano', sample: 'M' }, { value: 'g', label: 'Grande', sample: 'G' }]} /></State>
<State name="Filas"><OptionGroup kind="rows" label="Envío" value="e" options={[{ value: 'e', label: 'Estándar', trailing: '3 a 5 días' }, { value: 'x', label: 'Exprés', trailing: '$60' }, { value: 'p', label: 'Recoger en tienda', disabled: true }]} /></State>
