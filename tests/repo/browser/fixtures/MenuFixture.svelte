<script lang="ts">
	import Menu from '../../../../components/Menu.svelte';

	let { theme = 'light', side = 'right', off = '' }: { theme?: string; side?: string; off?: string } = $props();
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
			{ value: 'b', label: 'Share' },
			...(off
				? [{ value: 'c', label: 'Delete', danger: true, separated: true, off: true, reason: off === 'long' ? 'It has 4 items. Move them or delete them first, then try again from here.' : 'It has 4 items.' }]
				: [])
		]}
	>
		{#snippet trigger()}<span id="dots">...</span>{/snippet}
	</Menu>
</div>
