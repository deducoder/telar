<script lang="ts">
	import Autocomplete from '../../../components/Autocomplete/Autocomplete.svelte';
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';
	import Menu from '../../../components/Menu/Menu.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import TimePicker from '../../../components/TimePicker/TimePicker.svelte';

	// The four pieces that open a panel next to them, far from each other, on a page or in a `sheet`: each can be taken to any place of the window
	let { theme = 'light', box = '' }: { theme?: string; box?: string } = $props();
	let open = $state(true);
	const names = ['Campeche', 'Comitán', 'Guadalajara', 'Mérida', 'Oaxaca', 'Puebla'].map((label) => ({ value: label, label }));
	const far = 'height:900px;flex:none';
</script>

{#snippet pieces()}
	<div style={far}></div>
	<div style="flex:none;text-align:right">
		<Menu label="More" triggerClass="t-iconbtn" items={names}>{#snippet trigger()}<span id="menu">...</span>{/snippet}</Menu>
	</div>
	<div style={far}></div>
	<DatePicker id="date" label="Date" value="2026-12-22" />
	<div style={far}></div>
	<TimePicker id="time" label="Time" value="10:00" />
	<div style={far}></div>
	<Autocomplete id="city" label="City" clearLabel="Clear" emptyLabel={() => 'None'} countLabel={(count) => `${count}`} options={names} />
	<div style={far}></div>
{/snippet}

<div class="telar" data-theme={theme} style="padding:0 16px">
	{#if box === 'sheet'}<Sheet bind:open title="Title" closeLabel="Close">{@render pieces()}</Sheet>{:else}{@render pieces()}{/if}
</div>
