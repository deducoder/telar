<script lang="ts">
	import DesktopShell from '../../../../components/DesktopShell/DesktopShell.svelte';
	import SideNav from '../../../../components/SideNav/SideNav.svelte';
	import SidePanel from '../../../../components/SidePanel/SidePanel.svelte';
	import Board from '../../../../components/Board/Board.svelte';

	let { theme = 'light', panel = '', shell = '1' }: { theme?: string; panel?: string; shell?: string } = $props();
	const groups = [{ name: 'General', items: [{ href: '#a', label: 'Home', icon: 'M200-200h560v-560H200v560Z' }] }];
	const account = { href: '#d', label: 'Your account', icon: 'M200-200h560v-560H200v560Z' };
	const columns = [
		{ key: 'new', title: 'New', count: 3 },
		{ key: 'doing', title: 'Doing', count: 2 },
		{ key: 'done', title: 'Done', count: 2 }
	];
	let value = $state('new');
</script>

{#snippet nav()}
	<SideNav label="Main" name="Name" plan="Plan" {groups} {account} collapseLabel="Collapse menu" expandLabel="Open menu" storageKey="fixture-board-nav" />
{/snippet}
{#snippet side()}
	<SidePanel title="Request" label="Detail" optionsLabel="Options" viewLabel="View" closeLabel="Close">
		<p>Body</p>
	</SidePanel>
{/snippet}
{#snippet cards(key: string)}
	<div class="t-card" style="height:120px" data-col={key}>{key}</div>
	<div class="t-card" style="height:120px" data-col={key}>{key}</div>
{/snippet}

<div class="telar" data-theme={theme} style="width:100vw;height:100vh;background:var(--surface)">
	{#if shell === '1'}
		<DesktopShell title="Requests" {nav} panel={panel === '1' ? side : undefined}>
			<Board {columns} label="State" bind:value column={cards} />
		</DesktopShell>
	{:else}
		<div style="padding:24px"><Board {columns} label="State" bind:value column={cards} /></div>
	{/if}
</div>
