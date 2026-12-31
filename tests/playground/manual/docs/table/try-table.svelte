<script lang="ts">
	import Table, { type Column } from '../../../../../components/Table/Table.svelte';

	let { blank = false, choosing = false, panel = false, current = '', selected = [], ...props }: { blank?: boolean; choosing?: boolean; panel?: boolean; current?: string; selected?: string[]; [prop: string]: any } = $props();
</script>

{#if blank}
	<Table {...props}>
		{#snippet empty()}
			<div class="t-empty">
				<h4>Aún no hay nada</h4>
				<p>Lo que agregues sale aquí.</p>
			</div>
		{/snippet}
	</Table>
{:else}
	{#if choosing}
		{#if panel}
			<Table {...props} {current} onopen={(row) => (current = row.id)} bind:selected />
		{:else}
			<Table {...props} bind:selected />
		{/if}
	{:else}
		{#if panel}
			<Table {...props} {current} onopen={(row) => (current = row.id)} />
		{:else}
			<Table {...props} />
		{/if}
	{/if}
{/if}
