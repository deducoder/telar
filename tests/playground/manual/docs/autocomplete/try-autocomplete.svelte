<script lang="ts">
	import Autocomplete from '../../../../../components/Autocomplete/Autocomplete.svelte';

	let { value = null, ...props }: { value?: string | null; [prop: string]: any } = $props();
</script>

<Autocomplete {...props} bind:value />
