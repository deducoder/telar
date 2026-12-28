<script lang="ts">
	import Divider from '../../../components/Divider/Divider.svelte';
	import Menu from '../../../components/Menu/Menu.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="width:320px;min-height:700px;padding:0">
	<div id="block"><Divider /></div>
	<div id="column" style="display:flex;flex-direction:column;align-items:flex-start;width:300px;height:40px;overflow:hidden"><p style="height:40px;margin:0">One</p><Divider /><p style="height:40px;margin:0">Two</p></div>
	<div id="grid" style="display:grid;justify-items:start;width:280px"><Divider /></div>
	<div id="hand" class="t-menu" style="width:240px"><button type="button">One</button><hr /><button type="button">Two</button></div>
	<Menu label="More" triggerClass="t-iconbtn" items={[{ value: 'a', label: 'Rename' }, { value: 'b', label: 'Remove', separated: true }]}>
		{#snippet trigger()}<span>...</span>{/snippet}
	</Menu>
</div>
