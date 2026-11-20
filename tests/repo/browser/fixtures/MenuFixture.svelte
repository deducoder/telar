<script lang="ts">
	import Menu from '../../../../components/Menu.svelte';

	let { theme = 'light', side = 'right' }: { theme?: string; side?: string } = $props();
	const check = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';
</script>

<div
	class="telar"
	data-theme={theme}
	style="background:var(--surface);color:var(--text);height:700px;display:flex;justify-content:{side === 'right' ? 'flex-end' : 'flex-start'};padding:16px;box-sizing:border-box"
>
	<Menu
		label="More"
		triggerClass="t-iconbtn"
		items={[
			{ value: 'a', label: 'Rename', icon: check },
			{ value: 'b', label: 'Share' }
		]}
	>
		{#snippet trigger()}<span id="dots">...</span>{/snippet}
	</Menu>
</div>
