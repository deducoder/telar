<script lang="ts">
	import SideNav from '../../../../components/SideNav/SideNav.svelte';

	let { theme = 'light', collapsed = '' }: { theme?: string; collapsed?: string } = $props();
	const groups = [
		{ name: 'General', items: [{ href: '#a', label: 'Home', icon: 'M200-200h560v-560H200v560Z' }, { href: '#b', label: 'Requests', icon: 'M200-200h560v-560H200v560Z', count: 3, countLabel: '3 pending', current: true }] },
		{ name: 'Settings', items: [{ href: '#c', label: 'Configuration', icon: 'M200-200h560v-560H200v560Z' }] }
	];
	const account = { href: '#d', label: 'Your account', icon: 'M200-200h560v-560H200v560Z' };
</script>

<div class="telar" data-theme={theme} style="width:100vw;height:100vh;background:var(--surface);padding:16px;box-sizing:border-box;display:flex">
	<SideNav
		label="Main"
		name="Name"
		plan="Plan"
		{groups}
		{account}
		collapseLabel="Collapse menu"
		expandLabel="Open menu"
		storageKey="fixture-nav"
		collapsed={collapsed === '1' ? true : collapsed === '0' ? false : undefined}
	/>
	<main id="rest" style="flex:1;min-width:0">Content</main>
</div>
