<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import CommandPalette from '../../../../../components/CommandPalette/CommandPalette.svelte';

	let { ...props }: { [prop: string]: any } = $props();
	let open = $state(false);
</script>

<Button variant="secondary" onclick={() => (open = true)}>Abrir la paleta</Button>
<CommandPalette {...props} bind:open />
