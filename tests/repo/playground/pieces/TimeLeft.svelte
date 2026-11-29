<script lang="ts" module>
	export const piece = {
		title: 'Time left',
		board: '09b Detail sheet',
		states: [
			'With time',
			'Running out',
			'Expired'
		],
		checks: {
			'With time': '.t-badge[role="timer"]:not(.t-badge--warning):not(.t-badge--muted)',
			'Running out': '.t-badge--warning[role="timer"]',
			'Expired': '.t-badge--muted'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import TimeLeft from '../../../../components/TimeLeft/TimeLeft.svelte';
</script>

<State name="With time"><TimeLeft minutes={12} warnAt={5} label={(m) => m + " min"} expiredLabel="Venció" announce={(m) => "Quedan " + m + " minutos"} /></State>
<State name="Running out"><TimeLeft minutes={4} warnAt={5} label={(m) => m + " min"} expiredLabel="Venció" announce={(m) => "Quedan " + m + " minutos"} /></State>
<State name="Expired"><TimeLeft minutes={0} warnAt={5} label={(m) => m + " min"} expiredLabel="Venció" announce={(m) => "Quedan " + m + " minutos"} /></State>
