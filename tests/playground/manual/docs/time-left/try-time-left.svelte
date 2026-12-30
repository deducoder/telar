<script lang="ts">
	import TimeLeft from '../../../../../components/TimeLeft/TimeLeft.svelte';

	let { ...props }: { [prop: string]: any } = $props();
</script>

<TimeLeft {...props} />
