<script lang="ts">
	import Skeleton from '../../../../../components/Skeleton/Skeleton.svelte';

	let { loading = true, ...props }: { loading?: boolean; [prop: string]: any } = $props();
</script>

<div aria-busy={loading}>
	{#if loading}
		<Skeleton {...props} />
	{/if}
</div>
