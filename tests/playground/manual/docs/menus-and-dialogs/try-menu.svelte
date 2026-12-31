<script lang="ts">
	import Menu from '../../../../../components/Menu/Menu.svelte';

	let { look = 'text', ...props }: { look?: string; [prop: string]: any } = $props();
</script>

{#if look === 'icon'}
	<div style="display:flex;justify-content:flex-end">
		<Menu {...props}>
			{#snippet trigger()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z" /></svg>{/snippet}
		</Menu>
	</div>
{:else if look === 'alone'}
	<div style="display:flex;justify-content:center">
		<Menu {...props}>
			{#snippet trigger()}Opciones{/snippet}
		</Menu>
	</div>
{:else}
	<div style="display:flex;justify-content:flex-end">
		<Menu {...props}>
			{#snippet trigger()}Opciones{/snippet}
		</Menu>
	</div>
{/if}
