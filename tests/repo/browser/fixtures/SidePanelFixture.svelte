<script lang="ts">
	import DesktopShell from '../../../../components/DesktopShell.svelte';
	import SideNav from '../../../../components/SideNav.svelte';
	import SidePanel from '../../../../components/SidePanel.svelte';

	let { theme = 'light', long = '', view = '' }: { theme?: string; long?: string; view?: string } = $props();
	const groups = [{ name: 'General', items: [{ href: '#a', label: 'Home', icon: 'M200-200h560v-560H200v560Z' }] }];
	const account = { href: '#d', label: 'Your account', icon: 'M200-200h560v-560H200v560Z' };
	let asking = $state(false);
	const title = $derived(long ? 'A very long title of a request that does not fit in the panel at all' : 'Request 9QW2');
</script>

{#snippet nav()}
	<SideNav label="Main" name="Name" plan="Plan" {groups} {account} collapseLabel="Collapse menu" expandLabel="Open menu" storageKey="fixture-panel-nav" />
{/snippet}
{#snippet panel()}
	<SidePanel {title} time="10:43" label="Detail" optionsLabel="Options" viewLabel="View in dialog" panelLabel="View in panel" closeLabel="Close" view={view === 'dialog' ? 'dialog' : 'panel'} onoptions={() => (asking = true)} confirmation={asking ? { title: 'Reject request?', message: 'We tell whoever sent it.', confirmLabel: 'Reject', cancelLabel: 'Back', destructive: true, oncancel: () => (asking = false), onconfirm: () => (asking = false) } : undefined}>
		{#snippet status()}<span class="t-badge t-badge--warning">12 min left</span>{/snippet}
		<p>Body</p>
		{#snippet actions()}<button class="t-btn t-btn--secondary">Reject</button><button class="t-btn t-btn--primary">Accept</button>{/snippet}
	</SidePanel>
{/snippet}

<div class="telar" data-theme={theme} style="width:100vw;height:100vh">
	<DesktopShell title="Requests" {nav} {panel}>
		<div class="t-board" style="height:300px"></div>
	</DesktopShell>
</div>
