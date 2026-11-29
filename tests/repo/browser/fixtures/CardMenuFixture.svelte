<script lang="ts">
	import Menu from '../../../../components/Menu/Menu.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const dots = 'M240-400q-33 0-56.5-23.5T160-480q0-33 23.5-56.5T240-560q33 0 56.5 23.5T320-480q0 33-23.5 56.5T240-400Z';
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;width:358px;box-sizing:border-box">
	<div class="t-card" id="card" style="width:326px">
		<div class="t-card-head" id="head">
			<div id="title"><h4>A title of the card</h4><span>A line below</span></div>
			<Menu label="More" triggerClass="t-iconbtn" items={[{ value: 'a', label: 'Rename' }]}>
				{#snippet trigger()}<svg id="dots" class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={dots} /></svg>{/snippet}
			</Menu>
		</div>
	</div>
</div>
