<script lang="ts">
	import RangeField from '../../../../../components/RangeField/RangeField.svelte';

	let { apart = '', numeric = false, start = '', end = '', least = null, most = null, ...props }: { apart?: string; numeric?: boolean; start?: string; end?: string; least?: number | null; most?: number | null; [prop: string]: any } = $props();
</script>

{#if apart}
	<div class="t-field">
		<div class="t-label-row">
			<span class="t-label" id="period">{apart}</span>
			<button type="button" class="t-btn t-btn--text t-btn--small" aria-label="Quitar {apart}">Quitar</button>
		</div>
		{#if numeric}
			<RangeField {...props} bind:start={least} bind:end={most} />
		{:else}
			<RangeField {...props} bind:start bind:end />
		{/if}
	</div>
{:else}
	{#if numeric}
		<RangeField {...props} bind:start={least} bind:end={most} />
	{:else}
		<RangeField {...props} bind:start bind:end />
	{/if}
{/if}
