<script lang="ts">
	import Autocomplete from '../../../components/Autocomplete/Autocomplete.svelte';
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import Menu from '../../../components/Menu/Menu.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import SidePanel from '../../../components/SidePanel/SidePanel.svelte';
	import TimePicker from '../../../components/TimePicker/TimePicker.svelte';
	import Tooltip from '../../../components/Tooltip/Tooltip.svelte';

	// What opens over a layer. `box`: a `dialog`, a `sheet`, the `view` dialog of a panel, or `two`, a dialog written inside a sheet.
	// `piece`: a `menu`, a `tooltip`, a `date`, a `time` or a `city`. `dirty`: the sheet asks before it closes
	let { theme = 'light', box = 'dialog', piece = 'menu', dirty = '' }: { theme?: string; box?: string; piece?: string; dirty?: string } = $props();
	let open = $state(true);
	let under = $state(true);
	let asked = $state(0);
	let value = $state<string | null>(null);
	const cities = ['Campeche', 'Comitán', 'Guadalajara'].map((label) => ({ value: label, label }));
</script>

{#snippet content()}
	<button type="button" class="t-btn t-btn--secondary" id="first">First</button>
	{#if piece === 'date'}<DatePicker id="opener" label="Date" bind:value />
	{:else if piece === 'time'}<TimePicker id="opener" label="Time" bind:value />
	{:else if piece === 'city'}<Autocomplete id="opener" label="City" clearLabel="Clear" emptyLabel={() => 'None'} countLabel={(count) => `${count}`} options={cities} bind:value />
	{:else if piece === 'tooltip'}<Tooltip id="opener" label="Download"><span>D</span></Tooltip>
	{:else}
		<Menu label="More" triggerClass="t-btn t-btn--secondary" items={[{ value: 'a', label: 'Rename' }, { value: 'b', label: 'Share' }]}>
			{#snippet trigger()}<span id="opener">More</span>{/snippet}
		</Menu>
	{/if}
	<p>Content</p>
{/snippet}
{#snippet dialog()}
	<Dialog bind:open label="Title" beforeclose={() => void asked++}>{@render content()}</Dialog>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	{#if box === 'sheet'}
		<Sheet bind:open title="Title" closeLabel="Close" dirty={!!dirty} discardTitle="Discard?" discardMessage="It is not saved." discardLabel="Discard" keepLabel="Keep">{@render content()}</Sheet>
	{:else if box === 'view'}
		{#if open}<SidePanel title="Title" label="Detail" optionsLabel="Options" viewLabel="View" closeLabel="Close" view="dialog" onclose={() => (open = false)}>{@render content()}</SidePanel>{/if}
	{:else if box === 'two'}
		<Sheet bind:open={under} title="Under" closeLabel="Close">{@render dialog()}</Sheet>
	{:else}
		{@render dialog()}
	{/if}
	<output id="open">{open}</output>
	<output id="under">{under}</output>
	<output id="asked">{asked}</output>
</div>
