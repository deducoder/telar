<script lang="ts">
	import Figures from '../../../../../components/Figures/Figures.svelte';

	let { ...props }: { [prop: string]: any } = $props();
</script>

<Figures {...props} />
