<script lang="ts" module>
	export const piece = {
		title: 'Divider',
		board: 'Divider',
		states: [
			'Default'
		],
		checks: {
			'Default': 'p + hr.t-divider + p'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Divider from '../../../components/Divider/Divider.svelte';
</script>

<State name="Default"><div style="display:flex;flex-direction:column;gap:16px;font:400 16px/24px var(--font-text)"><p style="margin:0">Lo primero</p><Divider /><p style="margin:0">Lo segundo</p></div></State>
