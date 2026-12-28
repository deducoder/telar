<script lang="ts" module>
	export const piece = {
		title: 'Skeleton',
		board: 'Skeleton',
		states: [
			'Line',
			'Short line',
			'Block',
			'Pill',
			'Circle',
			'Loading list row'
		],
		checks: {
			'Line': '.t-skel.t-skel--line',
			'Short line': '.t-skel.t-skel--line',
			'Block': '.t-skel:not(.t-skel--line)',
			'Pill': '.t-skel.t-skel--pill',
			'Circle': '.t-skel.t-skel--circle',
			'Loading list row': 'div[aria-busy="true"] .t-skel'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Line"><span class="t-skel t-skel--line" style="width:60%"></span></State>
<State name="Short line"><span class="t-skel t-skel--line" style="width:30%"></span></State>
<State name="Block"><span class="t-skel" style="height:96px"></span></State>
<State name="Pill"><span class="t-skel t-skel--pill" style="width:120px;height:40px"></span></State>
<State name="Circle"><span class="t-skel t-skel--circle" style="width:64px"></span></State>
<State name="Loading list row"><div aria-busy="true" style="display:flex;gap:12px;align-items:center"><span class="t-skel" style="width:48px;height:48px"></span><span style="flex:1;display:flex;flex-direction:column;gap:8px"><span class="t-skel t-skel--line" style="width:220px"></span><span class="t-skel t-skel--line" style="width:120px"></span></span></div></State>
