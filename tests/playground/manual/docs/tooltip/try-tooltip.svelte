<script lang="ts">
	import Tooltip from '../../../../../components/Tooltip/Tooltip.svelte';
	import Button from '../../../../../components/Button/Button.svelte';

	let { disabled = false, ...props }: { disabled?: boolean; [prop: string]: any } = $props();
</script>

<Tooltip {...props}>
	<Button variant="secondary" {disabled}>Publicar</Button>
</Tooltip>
