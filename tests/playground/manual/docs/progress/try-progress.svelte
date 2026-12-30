<script lang="ts">
	import Progress from '../../../../../components/Progress/Progress.svelte';

	let { ...props }: { [prop: string]: any } = $props();
</script>

<Progress {...props} />
