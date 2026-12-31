<script lang="ts">
	import Meter from '../../../../../components/Meter/Meter.svelte';

	let { ...props }: { [prop: string]: any } = $props();
</script>

<Meter {...props} />
