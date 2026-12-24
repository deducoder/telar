<script lang="ts" module>
	export const piece = {
		title: 'Progress',
		board: '07 Feedback',
		states: [
			'Halfway',
			'Done',
			'With an error',
			'Without a value',
			'Error without a value',
			'Long name',
			'Several together'
		],
		checks: {
			'Halfway': '.t-progress--info[aria-valuenow="64"]',
			'Done': '.t-progress--success .t-progress-end > svg',
			'With an error': '.t-progress--danger[aria-valuenow="64"] .t-progress-end > svg',
			'Without a value': '.t-progress--unknown.t-progress--info:not([aria-valuenow])',
			'Error without a value': '.t-progress--unknown.t-progress--danger',
			'Long name': '.t-progress--info > span > span + .t-progress-end',
			'Several together': '.t-meters > .t-progress:nth-child(3)'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Progress from '../../../components/Progress/Progress.svelte';
</script>

<State name="Halfway"><Progress label="Subiendo 3 fotos" value={64} valueLabel="64 %" /></State>
<State name="Done"><Progress label="3 fotos" value={100} valueLabel="Listo" /></State>
<State name="With an error"><Progress label="Subiendo 3 fotos" value={64} error="Se detuvo" /></State>
<State name="Without a value"><Progress label="Preparando tu archivo" /></State>
<State name="Error without a value"><Progress label="Preparando tu archivo" error="Se detuvo" /></State>
<State name="Long name"><Progress label="Subiendo las fotos de la visita al taller de la semana pasada" value={64} valueLabel="64 %" /></State>
<State name="Several together"><div class="t-meters"><Progress label="Fotos" value={100} valueLabel="Listo" /><Progress label="Notas" value={10} error="Se detuvo" /><Progress label="Archivos" value={30} valueLabel="30 %" /></div></State>
