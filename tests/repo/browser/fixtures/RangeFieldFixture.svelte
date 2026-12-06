<script lang="ts">
	import RangeField from '../../../../components/RangeField/RangeField.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const calendar = 'M200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Zm0-480h560v-80H200v80Zm0 0v-80 80Z';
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
	<div id="dates">
		<RangeField type="date" start="2026-12-01" end="2026-12-31" startLabel="From date" endLabel="To date" separator="to" error="The end must come after the start">
			{#snippet icon()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={calendar} /></svg>{/snippet}
		</RangeField>
	</div>
	<div id="dates-plain">
		<RangeField type="date" start="2026-12-01" end="2026-12-31" startLabel="From plain date" endLabel="To plain date" separator="to" error="The end must come after the start" />
	</div>
	<div id="single" class="t-affix">
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={calendar} /></svg><input class="t-input" type="date" value="2026-12-01" aria-label="Starts" />
	</div>
</div>
