<script lang="ts" module>
	export const piece = {
		title: 'Option group',
		board: '02 Selection',
		states: [
			'Segmented',
			'Swatches',
			'Tiles',
			'Typefaces',
			'Rows'
		],
		checks: {
			'Segmented': '.t-seg[role="radiogroup"] > button[role="radio"][aria-checked="true"]',
			'Swatches': '.t-swatches > .t-swatch[aria-checked="true"]',
			'Tiles': '.t-tiles > .t-tile[aria-checked="true"] > b',
			'Typefaces': '.t-tiles:has(.t-tile > b:is([style*="font-family:serif"],[style*="font-family: serif"])):has(.t-tile > b:is([style*="font-family:monospace"],[style*="font-family: monospace"])):has(.t-tile > b:is([style*="font-family:sans-serif"],[style*="font-family: sans-serif"]))',
			'Rows': '.t-field[role="radiogroup"]:has(.t-choice > .t-radio:checked):has(.t-choice.is-off > .t-radio:disabled)'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import OptionGroup from '../../../../components/OptionGroup/OptionGroup.svelte';
</script>

<State name="Segmented"><OptionGroup kind="segmented" label="Vista" value="l" options={[{ value: 'm', label: 'Día' }, { value: 'l', label: 'Semana' }, { value: 'd', label: 'Mes' }]} /></State>
<State name="Swatches"><OptionGroup kind="swatches" label="Color" value="v" options={[{ value: 'r', label: 'Rojo', color: '#b3261e' }, { value: 'v', label: 'Verde', color: '#2e6b3f' }, { value: 'a', label: 'Azul', color: '#233f91' }]} /></State>
<State name="Tiles"><OptionGroup kind="tiles" label="Tamaño" value="m" options={[{ value: 's', label: 'Chico', sample: 'Ch' }, { value: 'm', label: 'Mediano', sample: 'M' }, { value: 'g', label: 'Grande', sample: 'G' }]} /></State>
<State name="Typefaces"><OptionGroup kind="tiles" label="Letra" value="serif" options={[{ value: 'serif', label: 'Serif', sample: 'Aa', font: 'serif' }, { value: 'mono', label: 'Mono', sample: 'Aa', font: 'monospace' }, { value: 'sans', label: 'Sans', sample: 'Aa', font: 'sans-serif' }]} /></State>
<State name="Rows"><OptionGroup kind="rows" label="Opción" value="e" options={[{ value: 'e', label: 'Estándar', trailing: 'Gratis' }, { value: 'x', label: 'Exprés', trailing: '$60' }, { value: 'p', label: 'No disponible', disabled: true }]} /></State>
