<script lang="ts">
	import Badge from '../../../../../components/Badge/Badge.svelte';

	let { ...props }: { [prop: string]: any } = $props();
</script>

<Badge {...props} />
