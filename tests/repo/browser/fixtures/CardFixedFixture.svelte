<script lang="ts">
	import Card from '../../../../components/Card/Card.svelte';

	let { theme = 'light', width = '360' }: { theme?: string; width?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="width:{width}px;padding:16px;box-sizing:border-box;background:var(--surface);display:flex;flex-direction:column;gap:12px">
	<Card title="Request 7F3K" time="10:41 · 2 min ago" summary="2 × One, 1 × Two" totalLabel="Total" totalHelp="Waits for you" total="$145.00">
		{#snippet actions()}<button class="t-btn t-btn--secondary">Reject</button><button class="t-btn t-btn--primary">Accept</button>{/snippet}
	</Card>
	<Card title="Request 9QW2" time="10:43" summary="A very long summary of what the card holds that never fits in one single line of the card at all" totalLabel="Total" totalHelp="To quote · Transfer" total="$180.00 + shipping" current>
		{#snippet end()}<span class="t-badge t-badge--warning">12 min</span>{/snippet}
		{#snippet actions()}<button class="t-btn t-btn--secondary">Reject</button><button class="t-btn t-btn--primary">Quote</button>{/snippet}
	</Card>
	<Card title="Request 2KD4" time="10:25 · ready 6 min ago" summary="1 × Twelve" totalLabel="Total" totalHelp="Pay on delivery" total="$85.00" help="Delivered with its code" />
</div>
