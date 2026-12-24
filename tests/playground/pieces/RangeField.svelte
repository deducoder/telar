<script lang="ts" module>
	export const piece = {
		title: 'RangeField',
		board: 'RangeField',
		states: [
			'No values',
			'With times',
			'With dates',
			'Number',
			'Money',
			'Percent',
			'Quantity',
			'Quantity at its limits',
			'Optional, with help',
			'With error',
			'With one wrong box',
			'Disabled'
		],
		checks: {
			'No values': '.t-range > div:first-child > label.t-vh ~ div input.t-input:not(.is-error)',
			'With times': '.t-range .t-affix > .t-ico + input.t-input[type="time"]:not(.is-error)',
			'With dates': '.t-range .t-affix > .t-ico + input.t-input[type="date"]',
			'Number': '.t-range input.t-input[inputmode="numeric"]',
			'Money': '.t-range .t-affix > .pre + input.t-input',
			'Percent': '.t-range .t-affix:has(> .suf) > input.t-input',
			'Quantity': '.t-range .t-stepper--field > button:first-child + input + button',
			'Quantity at its limits': '.t-range > div:last-child .t-stepper--field > button:first-child:disabled',
			'Optional, with help': '.t-field:has(> .t-label > .t-label-opt) > .t-range + .t-field-foot .t-help',
			'With error': '.t-range:has(> div:first-child .is-error):has(> div:last-child .is-error) + .t-field-foot .t-help--error',
			'With one wrong box': '.t-range:not(:has(> div:first-child .is-error)):has(> div:last-child .is-error) + .t-field-foot .t-help--error',
			'Disabled': '.t-range .t-stepper--field > input:disabled'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import RangeField from '../../../components/RangeField/RangeField.svelte';

	const hours = { label: 'Horario de atención', type: 'time', startLabel: 'Desde', endLabel: 'Hasta', separator: 'a', error: 'La hora final no puede ir antes de la inicial.' } as const;
	const days = { label: 'Vigencia', type: 'date', startLabel: 'Inicio', endLabel: 'Fin', separator: 'a', error: 'El fin no puede ir antes del inicio.' } as const;
	const numbers = { startLabel: 'Desde', endLabel: 'Hasta', separator: 'a', error: 'El final no puede ser menor que el inicio.' };
	const people = { label: 'Personas por grupo', type: 'quantity', min: 1, max: 20, startLabel: 'Mínimo', endLabel: 'Máximo', separator: 'a', decreaseLabel: 'Menos', increaseLabel: 'Más', error: 'El mínimo no puede pasar del máximo.' } as const;
</script>

<State name="No values"><RangeField {...hours} /></State>
<State name="With times"><RangeField {...hours} start="09:00" end="18:00" /></State>
<State name="With dates"><RangeField {...days} start="2026-12-01" end="2026-12-31" /></State>
<State name="Number"><RangeField {...numbers} label="Habitantes" type="number" start={1000} end={12500} /></State>
<State name="Money"><RangeField {...numbers} label="Precio" type="money" start={150} end={900} /></State>
<State name="Percent"><RangeField {...numbers} label="Descuento" type="percent" start={10} end={25} /></State>
<State name="Quantity"><RangeField {...people} start={2} end={8} /></State>
<State name="Quantity at its limits"><RangeField {...people} start={4} end={4} /></State>
<State name="Optional, with help"><RangeField {...days} optional="opcional" help="Vacía, no termina." start="2026-12-01" end="2026-12-31" /></State>
<State name="With error"><RangeField {...hours} start="18:00" end="09:00" submitted /></State>
<State name="With one wrong box"><RangeField {...days} start="2026-12-01" end="2027-01-15" max="2026-12-31" invalidText={() => 'Elige un día de 2026.'} submitted /></State>
<State name="Disabled"><RangeField {...people} start={2} end={8} disabled /></State>
