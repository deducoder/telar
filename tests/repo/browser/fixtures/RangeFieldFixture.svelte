<script lang="ts">
	import RangeField from '../../../../components/RangeField/RangeField.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const pin = 'M480-480q-33 0-56.500-23.500T400-560q0-33 23.500-56.500T480-640q33 0 56.500 23.500T560 -560q0 33-23.500 56.500T480-480Z';
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);box-sizing:border-box;width:100vw;padding:16px;display:flex;flex-direction:column;gap:16px">
	<div id="plain">
		<RangeField type="time" start="09:00" end="18:00" startLabel="From" endLabel="To" separator="to" error="The end must come after the start" />
	</div>
	<div id="icon">
		<RangeField type="time" start="09:00" end="18:00" startLabel="From with icon" endLabel="To with icon" separator="to" error="The end must come after the start">
			{#snippet icon()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={pin} /></svg>{/snippet}
		</RangeField>
	</div>
</div>
