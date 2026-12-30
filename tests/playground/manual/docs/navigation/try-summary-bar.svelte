<script lang="ts">
	import SummaryBar from '../../../../../components/SummaryBar/SummaryBar.svelte';

	let { ...props }: { [prop: string]: any } = $props();
</script>

<SummaryBar {...props} />
