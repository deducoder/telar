<script lang="ts">
	import DatePicker from '../../../../../components/DatePicker/DatePicker.svelte';

	let { value = null, ...props }: { value?: string | null; [prop: string]: any } = $props();
</script>

<DatePicker {...props} bind:value />
