<script lang="ts">
	import Contents from '../../../../../components/Contents/Contents.svelte';

	let { ...props }: { [prop: string]: any } = $props();
</script>

<div style="max-width:272px;margin-inline:auto">
	<Contents {...props} />
</div>
