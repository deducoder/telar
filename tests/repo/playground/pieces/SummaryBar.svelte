<script lang="ts" module>
	export const piece = {
		title: 'Summary bar',
		board: '06c Tracker compact',
		states: [
			'With selection',
			'Disabled action'
		],
		checks: {
			'With selection': '.t-sumbar-wrap .t-sumbar button:not(:disabled)',
			'Disabled action': '.t-sumbar button:disabled[aria-describedby]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import SummaryBar from '../../../../components/SummaryBar/SummaryBar.svelte';
const frame = 'position:relative;height:240px;width:100%;overflow:hidden;transform:translateZ(0);border:1px solid var(--line);border-radius:var(--radius-card);background:var(--surface)';
</script>

<State name="With selection"><div style={frame}><SummaryBar visible title="3 elementos" detail="Total $180" actionLabel="Ver selección" /></div></State>
<State name="Disabled action"><div style={frame}><SummaryBar visible title="0 elementos" actionLabel="Ver selección" disabled disabledReason="Elige al menos un elemento" /></div></State>
