<script lang="ts">
	import Menu from '../../../../components/Menu/Menu.svelte';

	let { theme = 'light', side = 'right', off = '', place = 'top', center = '', bar = '', danger = false }: { theme?: string; side?: string; off?: string; place?: string; center?: string; bar?: string; danger?: boolean } = $props();
	const check = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';
</script>

<div
	class="telar"
	data-theme={theme}
	style="background:var(--surface);color:var(--text);height:700px;display:flex;justify-content:{center ? 'center' : side === 'right' ? 'flex-end' : 'flex-start'};align-items:{place === 'top' ? 'flex-start' : 'flex-end'};padding:16px 16px {place === 'above-bar' ? 160 : 16}px;box-sizing:border-box"
>
	<!-- Near the left edge: the right edge of its button leaves a bit less room than the menu and the margin of the screen -->
	{#if side === 'near'}<span style="flex:none;width:168px"></span>{/if}
	<Menu
		label="More"
		center={!!center}
		triggerClass="t-iconbtn"
		items={[
			{ value: 'a', label: 'Rename', icon: check },
			{ value: 'b', label: 'Share' },
			...(danger ? [{ value: 'd', label: 'Remove', danger: true }] : []),
			...(off
				? [{ value: 'c', label: 'Delete', danger: true, separated: true, off: true, reason: off === 'long' ? 'It has 4 items. Move them or delete them first, then try again from here.' : 'It has 4 items.' }]
				: [])
		]}
	>
		{#snippet trigger()}<span id="dots">...</span>{/snippet}
	</Menu>
</div>
{#if bar}
	<div id="bar" class="t-tabbar" style="position:fixed;left:0;right:0;bottom:0;height:80px;background:var(--surface-alt)"></div>
{/if}
