<script lang="ts" module>
	export const piece = {
		title: 'RangeField',
		board: 'RangeField',
		states: [
			'No values',
			'With times',
			'With dates',
			'With error'
		],
		checks: {
			'No values': '.t-range > div:first-child > label.t-vh ~ div input.t-input:not(.is-error)',
			'With times': '.t-range .t-affix > .t-ico + input.t-input[type="time"]:not(.is-error)',
			'With dates': '.t-range label.t-vh ~ div .t-affix > .t-ico + input.t-input[type="date"]',
			'With error': '.t-range:has(input.is-error[aria-invalid="true"]) + .t-field-foot .t-help--error'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import RangeField from '../../../components/RangeField/RangeField.svelte';
</script>

<State name="No values"><RangeField startLabel="Desde" endLabel="Hasta" separator="a" error="La hora final no puede ir antes de la inicial" type="time" /></State>
<State name="With times"><RangeField start="09:00" end="18:00" startLabel="Desde" endLabel="Hasta" separator="a" error="La hora final no puede ir antes de la inicial" type="time" /></State>
<State name="With dates"><RangeField start="2026-12-01" end="2026-12-31" startLabel="Inicio" endLabel="Fin" separator="a" error="El fin no puede ir antes del inicio." type="date" /></State>
<State name="With error"><RangeField start="18:00" end="09:00" startLabel="Desde" endLabel="Hasta" separator="a" error="La hora final no puede ir antes de la inicial" type="time" submitted /></State>
