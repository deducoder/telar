<script lang="ts">
	import TimePicker from '../../../../../components/TimePicker/TimePicker.svelte';

	let { value = null, ...props }: { value?: string | null; [prop: string]: any } = $props();
</script>

<TimePicker {...props} bind:value />
