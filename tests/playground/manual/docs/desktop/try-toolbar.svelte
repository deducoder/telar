<script lang="ts">
	import Toolbar from '../../../../../components/Toolbar/Toolbar.svelte';

	let { filters = false, search = '', view = 'lista', ...props }: { filters?: boolean; search?: string; view?: string; [prop: string]: any } = $props();
</script>

{#if filters}
	<Toolbar bind:search bind:view {...props}>
		{#snippet pills()}
			<button class="t-pill" aria-pressed="true">Todas</button>
			<button class="t-pill" aria-pressed="false">Sección uno</button>
			<button class="t-pill" aria-pressed="false">Sección dos</button>
		{/snippet}
	</Toolbar>
{:else}
	<Toolbar bind:search bind:view {...props} />
{/if}
