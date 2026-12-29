<script lang="ts">
	import CopyButton from '../../../../../components/CopyButton/CopyButton.svelte';

	let { ...props }: { [prop: string]: any } = $props();
</script>

<CopyButton {...props} />
