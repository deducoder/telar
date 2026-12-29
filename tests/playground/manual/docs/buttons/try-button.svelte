<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';

	let { kind = 'send', ...props }: { kind?: string; [prop: string]: any } = $props();
</script>

{#if kind === 'remove'}
	<Button {...props}>
		Quitar
	</Button>
{:else}
	<Button {...props}>
		Enviar
	</Button>
{/if}
