<script lang="ts">
	import DesktopShell from '../../../components/DesktopShell/DesktopShell.svelte';
	import SideNav from '../../../components/SideNav/SideNav.svelte';
	import Badge from '../../../components/Badge/Badge.svelte';
	import SidePanel from '../../../components/SidePanel/SidePanel.svelte';

	let { theme = 'light', long = '', view = '', acts = 'two', lines = '0', busy = '', labels = '', badge = 'yes', time = '10:43' }: { time?: string; badge?: string; theme?: string; long?: string; view?: string; acts?: string; lines?: string; busy?: string; labels?: string } = $props();
	// Long labels do not fit in half the row, so the decisions stack; `over` has one that does not fit in the row whole.
	const reject = $derived(labels === 'over' ? 'Reject the request, give back what was paid for it and tell the person who sent it' : labels === 'long' ? 'Reject and tell whoever sent it' : 'Reject');
	const accept = $derived(labels === 'long' ? 'Accept and start preparing it' : 'Accept');
	const groups = [{ name: 'General', items: [{ href: '#a', label: 'Home', icon: 'M200-200h560v-560H200v560Z' }] }];
	const account = { href: '#d', label: 'Your account', icon: 'M200-200h560v-560H200v560Z' };
	let asking = $state(false);
	const title = $derived(long ? 'A very long title of a request that does not fit in the panel at all' : 'Request 9QW2');
</script>

{#snippet nav()}
	<SideNav label="Main" name="Name" plan="Plan" {groups} {account} collapseLabel="Collapse menu" expandLabel="Open menu" storageKey="fixture-panel-nav" />
{/snippet}
{#snippet decisions()}{#if acts === 'two'}<button class="t-btn t-btn--secondary" onclick={() => (asking = true)}>{reject}</button>{/if}<button class="t-btn t-btn--primary">{accept}</button>{/snippet}
{#snippet panel()}
	<SidePanel busy={!!busy} actions={acts === 'none' ? undefined : decisions} {title} {time} label="Detail" optionsLabel="Options" viewLabel="View in dialog" panelLabel="View in panel" closeLabel="Close" view={view === 'dialog' ? 'dialog' : 'panel'} onoptions={() => (asking = true)} confirmation={asking ? { title: 'Reject request?', message: 'We tell whoever sent it.', confirmLabel: 'Reject', cancelLabel: 'Back', destructive: true, oncancel: () => (asking = false), onconfirm: () => (asking = false) } : undefined}>
		{#snippet status()}{#if badge === 'yes'}<Badge status="attention" label="Needs attention" plain />{/if}{/snippet}
		<p>Body</p>
		{#each Array.from({ length: Number(lines) }, (_, at) => at) as at (at)}<p>Line {at + 1} of a long detail</p>{/each}
	</SidePanel>
{/snippet}

<div class="telar" data-theme={theme} style="width:100vw;height:100vh">
	<DesktopShell title="Requests" {nav} {panel}>
		<div class="t-board" style="height:300px"></div>
	</DesktopShell>
</div>
