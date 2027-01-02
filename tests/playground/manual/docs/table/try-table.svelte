<script lang="ts">
	import Table, { type Column } from '../../../../../components/Table/Table.svelte';
	import Toolbar from '../../../../../components/Toolbar/Toolbar.svelte';

	let { blank = false, choosing = false, panel = false, current = '', selected = [], filtering = false, chosen = {}, ...props }: { blank?: boolean; choosing?: boolean; panel?: boolean; current?: string; selected?: string[]; filtering?: boolean; chosen?: Record<string, string | null>; [prop: string]: any } = $props();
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
	{#if filtering}
		<div class="screen">
			<div class="tools"><Toolbar searchLabel="Buscar" filters={props.filters} bind:chosen /></div>
			{#if choosing}
				{#if panel}
					<Table {...props} {current} onopen={(row) => (current = row.id)} bind:selected bind:chosen />
				{:else}
					<Table {...props} bind:selected bind:chosen />
				{/if}
			{:else}
				{#if panel}
					<Table {...props} {current} onopen={(row) => (current = row.id)} bind:chosen />
				{:else}
					<Table {...props} bind:chosen />
				{/if}
			{/if}
		</div>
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
{/if}

<style>
	/* On a phone the table filters by itself, from its title */
	.screen{ display:grid;gap:16px;container-type:inline-size}
	@container (max-width:599.98px){.tools{ display:none}}
</style>
