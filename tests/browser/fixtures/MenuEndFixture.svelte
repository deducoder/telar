<script lang="ts">
	import Card from '../../../components/Card/Card.svelte';
	import Menu from '../../../components/Menu/Menu.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';

	// `at` is what holds the menu; `filler` is the height of what comes before it, and `more` of what comes after; `side` `left` puts its button at the left edge
	let { theme = 'light', at = 'card', filler = '1200', more = '0', center = '', side = 'right' }: { theme?: string; at?: string; filler?: string; more?: string; center?: string; side?: string } = $props();
	let open = $state(false);
	let sheet = $state(true);
	// The product opens and closes it through `open`, with no touch on its button
	(window as unknown as { __open: (value: boolean) => void }).__open = (value) => (open = value);
</script>

{#snippet menu()}
	<Menu
		bind:open
		label="More"
		center={!!center}
		triggerClass="t-iconbtn"
		items={['Rename', 'Duplicate', 'Share', 'Archive', 'Remove'].map((label) => ({ value: label, label }))}
	>
		{#snippet trigger()}<span>...</span>{/snippet}
	</Menu>
{/snippet}
{#snippet content()}
	<div style="height:{filler}px;flex:none"></div>
	<div id="last" style="flex:none;display:flex;flex-direction:column;align-items:{center ? 'center' : side === 'left' ? 'flex-start' : 'flex-end'}">
		{#if at === 'card'}
			<div style="align-self:stretch"><Card title="Last card" detail="The end of the list">{#snippet options()}{@render menu()}{/snippet}</Card></div>
		{:else}
			{@render menu()}
		{/if}
	</div>
	{#if more !== '0'}<div style="height:{more}px;flex:none"></div>{/if}
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text)">
	{#if at === 'sheet'}
		<Sheet bind:open={sheet} title="Title" closeLabel="Close">{@render content()}</Sheet>
	{:else}
		{@render content()}
	{/if}
</div>
