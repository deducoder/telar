<script lang="ts">
	import DesktopShell from '../../../../components/DesktopShell/DesktopShell.svelte';
	import SideNav from '../../../../components/SideNav/SideNav.svelte';
	import SidePanel from '../../../../components/SidePanel/SidePanel.svelte';
	import Dialog from '../../../../components/Dialog/Dialog.svelte';

	// A desktop with its navigation, a detail in the side panel and a dialog over all of it.
	let { theme = 'light' }: { theme?: string } = $props();
	const groups = [{ name: 'General', items: [{ href: '#a', label: 'Home', icon: 'M200-200h560v-560H200v560Z' }] }];
	const account = { href: '#d', label: 'Your account', icon: 'M200-200h560v-560H200v560Z' };
	let asking = $state(false);
</script>

{#snippet nav()}
	<SideNav label="Main" name="Name" plan="Plan" {groups} {account} collapseLabel="Collapse menu" expandLabel="Open menu" storageKey="scenario-desktop-nav" />
{/snippet}
{#snippet panel()}
	<SidePanel title="Request 9QW2" time="10:43" label="Detail" optionsLabel="Options" viewLabel="View in dialog" panelLabel="View in panel" closeLabel="Close">
		<p>Body</p>
		{#snippet actions()}<button class="t-btn t-btn--primary" onclick={() => (asking = true)}>Reject</button>{/snippet}
	</SidePanel>
{/snippet}

<div class="telar" data-theme={theme} style="width:100vw;height:100vh">
	<DesktopShell title="Requests" {nav} {panel}>
		<div class="t-board" style="height:300px"></div>
	</DesktopShell>
	<Dialog bind:open={asking} title="Reject request?" message="We tell whoever sent it." confirmLabel="Reject" cancelLabel="Back" destructive />
</div>
