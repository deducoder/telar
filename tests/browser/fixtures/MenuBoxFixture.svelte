<script lang="ts">
	import Autocomplete from '../../../components/Autocomplete/Autocomplete.svelte';
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';
	import DesktopShell from '../../../components/DesktopShell/DesktopShell.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import HoldMenu from '../../../components/HoldMenu/HoldMenu.svelte';
	import Menu from '../../../components/Menu/Menu.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import SidePanel from '../../../components/SidePanel/SidePanel.svelte';
	import TimePicker from '../../../components/TimePicker/TimePicker.svelte';
	import IconButton from '../../../components/IconButton/IconButton.svelte';

	// A menu and a tooltip inside what scrolls. `box`: the content of a `panel` or of a `sheet`, the `head` or the `foot` of a short dialog,
	// which scroll in a low window, or a `plain` box of the product, 300 tall. `side`: where their buttons are. `before` and `after`: the
	// height of what is over and under them. `clip`: the plain box clips instead of scrolling. `link`: an option that leaves the app.
	// `css`: more style for the plain box, and `loose` for what is in it. `field`: a `date`, a `time` or a `city` in place of the buttons. `count`: how
	// many options the menu has. `zoom`: the zoom of the whole app.
	// `given`: what the field starts with
	let { theme = 'light', box = 'plain', side = 'left', before = '0', after = '0', clip = '', center = '', link = '', css = '', loose = '', field = '', count = '4', zoom = '1', given = '' }: { theme?: string; box?: string; side?: string; before?: string; after?: string; clip?: string; center?: string; link?: string; css?: string; loose?: string; field?: string; count?: string; zoom?: string; given?: string } = $props();
	let open = $state(true);
	let chosen = $state('');
	let menu = $state(false);
	// svelte-ignore state_referenced_locally
	let value = $state<string | null>(given || null);
	const labels = $derived(['Rename', 'Duplicate', 'Share', 'Remove', ...Array.from({ length: 20 }, (_, i) => `Option ${i + 5}`)].slice(0, Number(count)));
	const cities = ['Campeche', 'Comitán', 'Guadalajara'].map((label) => ({ value: label, label }));
	(window as unknown as { __open: (value: boolean) => void }).__open = (value) => (menu = value);
</script>

{#snippet pieces()}
	<div style="flex:none;height:{before}px"></div>
	{#if field}
		<div style="flex:none;width:200px;{loose}">
			{#if field === 'date'}<DatePicker id="field" label="Date" bind:value />{:else if field === 'time'}<TimePicker id="field" label="Time" bind:value />{:else}<Autocomplete id="field" label="City" clearLabel="Clear" emptyLabel={() => 'None'} countLabel={(count) => `${count}`} options={cities} bind:value />{/if}
		</div>
	{:else}
	<div style="flex:none;display:flex;gap:8px;{loose};justify-content:{center ? 'center' : side === 'left' ? 'flex-start' : 'flex-end'}">
		<IconButton label="Descargar el recibo"><span id="tip">T</span></IconButton>
		<Menu
			bind:open={menu}
			label="More"
			center={!!center}
			triggerClass="t-iconbtn"
			onselect={(value) => (chosen = value)}
			items={labels.map((label) => ({ value: label, label, href: link && label === 'Share' ? 'https://example.com/share' : undefined }))}
		>
			{#snippet trigger()}<span>...</span>{/snippet}
		</Menu>
	</div>
	{/if}
	<div style="flex:none;height:{after}px"></div>
{/snippet}
{#snippet zone()}<div id="zone" style="overflow:auto">{@render pieces()}</div>{/snippet}
{#snippet nav()}<nav></nav>{/snippet}
{#snippet panel()}
	<SidePanel bind:open label="Detail">{#snippet header()}<h2>Title</h2>{/snippet}{@render pieces()}</SidePanel>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;zoom:{zoom}">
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
		<div id="zone" style="margin:0 40px;height:300px;overflow:{clip ? 'hidden' : 'auto'};{css}">{@render pieces()}</div>
		<div style="height:1200px"></div>
	{/if}
	<button type="button" id="close-box" hidden onclick={() => (open = false)}>Close as a product does</button>
	<output id="chosen">{chosen}</output>
	{#if field}<output id="value">{value}</output>{/if}
	{#if link}<HoldMenu label="Link" openLabel="Open" copyLabel="Copy link" shareLabel="Share" copiedLabel="Link copied" copyFailedLabel="Could not copy" />{/if}
</div>
