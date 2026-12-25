<script lang="ts">
	import DesktopShell from '../../../components/DesktopShell/DesktopShell.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import HoldMenu from '../../../components/HoldMenu/HoldMenu.svelte';
	import Menu from '../../../components/Menu/Menu.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import SidePanel from '../../../components/SidePanel/SidePanel.svelte';
	import Tooltip from '../../../components/Tooltip/Tooltip.svelte';

	// A menu and a tooltip inside what scrolls. `box`: the content of a `panel` or of a `sheet`, the `head` or the `foot` of a short dialog,
	// which scroll in a low window, or a `plain` box of the product, 300 tall. `side`: where their buttons are. `before` and `after`: the
	// height of what is over and under them. `clip`: the plain box clips instead of scrolling. `link`: an option that leaves the app
	let { theme = 'light', box = 'plain', side = 'left', before = '0', after = '0', clip = '', center = '', link = '' }: { theme?: string; box?: string; side?: string; before?: string; after?: string; clip?: string; center?: string; link?: string } = $props();
	let open = $state(true);
	let chosen = $state('');
	let menu = $state(false);
	(window as unknown as { __open: (value: boolean) => void }).__open = (value) => (menu = value);
</script>

{#snippet pieces()}
	<div style="flex:none;height:{before}px"></div>
	<div style="flex:none;display:flex;gap:8px;justify-content:{center ? 'center' : side === 'left' ? 'flex-start' : 'flex-end'}">
		<Tooltip label="Descargar el recibo"><span id="tip">T</span></Tooltip>
		<Menu
			bind:open={menu}
			label="More"
			center={!!center}
			triggerClass="t-iconbtn"
			onselect={(value) => (chosen = value)}
			items={['Rename', 'Duplicate', 'Share', 'Remove'].map((label) => ({ value: label, label, href: link && label === 'Share' ? 'https://example.com/share' : undefined }))}
		>
			{#snippet trigger()}<span>...</span>{/snippet}
		</Menu>
	</div>
	<div style="flex:none;height:{after}px"></div>
{/snippet}
{#snippet zone()}<div id="zone" style="overflow:auto">{@render pieces()}</div>{/snippet}
{#snippet nav()}<nav></nav>{/snippet}
{#snippet panel()}
	{#if open}<SidePanel title="Title" label="Detail" optionsLabel="Options" viewLabel="View" closeLabel="Close" view="panel">{@render pieces()}</SidePanel>{/if}
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh">
	{#if box === 'panel'}
		<DesktopShell title="Title" {nav} {panel}><p>Content</p></DesktopShell>
	{:else if box === 'sheet'}
		<Sheet bind:open title="Title" closeLabel="Close">{@render pieces()}</Sheet>
	{:else if box === 'head'}
		<Dialog bind:open label="Title" header={zone}><p>Content</p></Dialog>
	{:else if box === 'foot'}
		<Dialog bind:open label="Title" footer={zone}><p>Content</p></Dialog>
	{:else}
		<div style="height:200px"></div>
		<div id="zone" style="margin:0 40px;height:300px;overflow:{clip ? 'hidden' : 'auto'}">{@render pieces()}</div>
		<div style="height:1200px"></div>
	{/if}
	<button type="button" id="close-box" hidden onclick={() => (open = false)}>Close as a product does</button>
	<output id="chosen">{chosen}</output>
	{#if link}<HoldMenu label="Link" openLabel="Open" copyLabel="Copy link" shareLabel="Share" copiedLabel="Link copied" copyFailedLabel="Could not copy" />{/if}
</div>
