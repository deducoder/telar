<script lang="ts" module>
	export const piece = {
		title: 'Time left',
		board: '05 Surfaces',
		states: [
			'Con tiempo',
			'Por vencer',
			'Vencido'
		],
		checks: {
			'Con tiempo': '.t-badge[role="timer"]:not(.t-badge--warning):not(.t-badge--muted)',
			'Por vencer': '.t-badge--warning[role="timer"]',
			'Vencido': '.t-badge--muted'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import TimeLeft from '../../../../components/TimeLeft.svelte';
</script>

<State name="Con tiempo"><TimeLeft minutes={12} warnAt={5} label={(m) => m + " min"} expiredLabel="Venció" announce={(m) => "Quedan " + m + " minutos"} /></State>
<State name="Por vencer"><TimeLeft minutes={4} warnAt={5} label={(m) => m + " min"} expiredLabel="Venció" announce={(m) => "Quedan " + m + " minutos"} /></State>
<State name="Vencido"><TimeLeft minutes={0} warnAt={5} label={(m) => m + " min"} expiredLabel="Venció" announce={(m) => "Quedan " + m + " minutos"} /></State>
