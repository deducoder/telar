<script lang="ts">
	import Toolbar from '../../../../../components/Toolbar/Toolbar.svelte';

	let { pilled = false, search = '', view = 'lista', chosen = {}, ...props }: { pilled?: boolean; search?: string; view?: string; chosen?: Record<string, string | null>; [prop: string]: any } = $props();
</script>

{#if pilled}
	<Toolbar bind:search bind:view bind:chosen {...props}>
		{#snippet pills()}
			<button class="t-pill" aria-pressed="true">Todas</button>
			<button class="t-pill" aria-pressed="false">Sección uno</button>
			<button class="t-pill" aria-pressed="false">Sección dos</button>
		{/snippet}
	</Toolbar>
{:else}
	<Toolbar bind:search bind:view bind:chosen {...props} />
{/if}
