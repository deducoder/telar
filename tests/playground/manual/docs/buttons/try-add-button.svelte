<script lang="ts">
	import AddButton from '../../../../../components/AddButton/AddButton.svelte';

	let { ...props }: { [prop: string]: any } = $props();
</script>

<AddButton {...props} />
