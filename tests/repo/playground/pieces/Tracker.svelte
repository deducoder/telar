<script lang="ts" module>
	export const piece = {
		title: 'Tracker',
		board: '05 Surfaces',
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
	import Tracker from '../../../../components/Tracker.svelte';
	const frame = 'position:relative;height:120px;width:100%;overflow:hidden;transform:translateZ(0);border:1px solid var(--line);border-radius:var(--radius-card);background:var(--surface)';
</script>

<State name="In progress"><div style={frame}><Tracker href="#pedido" label="Seguir el pedido 1042" stepsLabel="Paso 2 de 4: En preparación" steps={["Recibido", "En preparación", "En camino", "Entregado"]} step={1} status="En preparación" code="1042" /></div></State>
<State name="Ready"><div style={frame}><Tracker href="#pedido" label="Seguir el pedido 1042" stepsLabel="Paso 2 de 4: En preparación" steps={["Recibido", "En preparación", "En camino", "Entregado"]} step={3} status="Listo para recoger" code="1042" ready /></div></State>
<State name="Several in progress"><div style={frame}><Tracker href="#historial" label="Ver pedidos en curso" stepsLabel="2 en curso" steps={["Recibido", "En preparación", "En camino", "Entregado"]} step={1} status="En preparación" many={{ title: "2 en curso", detail: "1 listo · 1 en proceso" }} /></div></State>
