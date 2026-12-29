<script lang="ts">
	import OptionGroup from '../../../../../components/OptionGroup/OptionGroup.svelte';

	let { value = '', ...props }: { value?: string; [prop: string]: any } = $props();
</script>

<OptionGroup {...props} bind:value />
