<script lang="ts" module>
	export const piece = {
		title: 'Fab',
		board: '01 Buttons',
		states: [
			'Extended',
			'As link',
			'Over tab bar'
		],
		checks: {
			'Extended': '.t-fab-wrap > button.t-fab .t-fab-l + .t-fab-m + .t-fab-r ~ .lbl',
			'As link': '.t-fab-wrap > a.t-fab[href="#nuevo"] > .lbl',
			'Over tab bar': '.t-fab-wrap--tabs > button.t-fab'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Fab from '../../../../components/Fab/Fab.svelte';
const frame = 'position:relative;height:240px;width:100%;overflow:hidden;transform:translateZ(0);border:1px solid var(--line);border-radius:var(--radius-card);background:var(--surface)';
	const ADD = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
</script>

<State name="Extended"><div style={frame}><Fab label="Agregar elemento" icon={ADD} /></div></State>
<State name="As link"><div style={frame}><Fab label="Agregar elemento" icon={ADD} href="#nuevo" /></div></State>
<State name="Over tab bar"><div style={frame}><Fab label="Agregar elemento" icon={ADD} withTabBar /></div></State>
