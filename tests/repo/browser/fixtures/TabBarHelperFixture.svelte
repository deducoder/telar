<script lang="ts">
	import TabBar from '../../../../components/TabBar/TabBar.svelte';

	/** A product that moves to the tab it is told, without leaving the page. */
	let { theme = 'light' }: { theme?: string } = $props();
	const icon = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	let current = $state(0);
</script>

<!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh" onclick={(event) => event.preventDefault()}>
	<TabBar
		label="Sections"
		{current}
		onselect={(index) => (current = index)}
		tabs={[
			{ href: '#home', label: 'Home', icon },
			{ href: '#orders', label: 'Orders', icon, count: 3, countLabel: '3 new orders' },
			{ href: '#more', label: 'More', icon }
		]}
	/>
</div>
