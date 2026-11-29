<script lang="ts" module>
	export const piece = {
		title: 'Scroll back',
		board: '06 Navigation',
		states: [
			'Button only',
			'With title'
		],
		checks: {
			'Button only': '.t-iconbtn--float.t-float-in.is-on[aria-label="Regresar"]',
			'With title': '.t-header--float.is-on .ttl'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import ScrollBack from '../../../../components/ScrollBack/ScrollBack.svelte';
const frame = 'position:relative;height:240px;width:100%;overflow:hidden;transform:translateZ(0);border:1px solid var(--line);border-radius:var(--radius-card);background:var(--surface)';
	let t1 = $state<HTMLElement>();
	let t2 = $state<HTMLElement>();
</script>

<State name="Button only"><div style={frame}><div bind:this={t1} style="position:absolute;top:-300px;height:10px"></div><ScrollBack target={t1} backLabel="Regresar" /></div></State>
<State name="With title"><div style={frame}><div bind:this={t2} style="position:absolute;top:-300px;height:10px"></div><ScrollBack target={t2} backLabel="Regresar" title="Elemento uno" /></div></State>
