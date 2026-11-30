<script lang="ts" module>
	export const piece = {
		title: 'Tracker',
		board: '06c Tracker compact',
		states: [
			'In progress',
			'Ready',
			'Several in progress'
		],
		checks: {
			'In progress': 'a.t-tracker:not(.is-ready):not(.is-many) .t-steps--compact',
			'Ready': 'a.t-tracker.is-ready',
			'Several in progress': 'a.t-tracker.is-many small'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Tracker from '../../../../components/Tracker/Tracker.svelte';
	const frame = 'position:relative;height:120px;width:100%;overflow:hidden;transform:translateZ(0);border:1px solid var(--line);border-radius:var(--radius-card);background:var(--surface)';
</script>

<State name="In progress"><div style={frame}><Tracker href="#solicitud" label="Seguir la solicitud 7F3K" stepsLabel="Paso 2 de 4: En proceso" steps={["Recibido", "En proceso", "Revisión", "Listo"]} step={1} status="En proceso" code="7F3K" /></div></State>
<State name="Ready"><div style={frame}><Tracker href="#solicitud" label="Seguir la solicitud 7F3K" stepsLabel="Paso 2 de 4: En proceso" steps={["Recibido", "En proceso", "Revisión", "Listo"]} step={3} status="Listo" code="7F3K" ready /></div></State>
<State name="Several in progress"><div style={frame}><Tracker href="#historial" label="Ver solicitudes en curso" stepsLabel="2 en curso" steps={["Recibido", "En proceso", "Revisión", "Listo"]} step={1} status="En proceso" many={{ title: "2 en curso", detail: "1 listo · 1 en proceso" }} /></div></State>
