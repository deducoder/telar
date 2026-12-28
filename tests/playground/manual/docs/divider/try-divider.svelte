<script lang="ts">
	import Divider from '../../../../../components/Divider/Divider.svelte';

	let { ...props }: { [prop: string]: any } = $props();
</script>

<div style="display:flex;flex-direction:column;gap:16px">
	<p style="margin:0">Lo primero</p>
	<Divider {...props} />
	<p style="margin:0">Lo segundo</p>
</div>
