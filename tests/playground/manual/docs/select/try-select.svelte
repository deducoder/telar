<script lang="ts">
	import Select from '../../../../../components/Select/Select.svelte';

	let { value = null, ...props }: { value?: string | null; [prop: string]: any } = $props();
</script>

<Select label="Avisarme por" {...props} bind:value />
