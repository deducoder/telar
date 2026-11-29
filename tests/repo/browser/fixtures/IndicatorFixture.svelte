<script lang="ts">
	import OptionGroup from '../../../../components/OptionGroup/OptionGroup.svelte';
	import TabBar from '../../../../components/TabBar/TabBar.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let current = $state(0);
	let value = $state('a');
	const ICON = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	const tabs = ['One', 'Two', 'Three', 'Four'].map((label, i) => ({ href: `#${i}`, label, icon: ICON }));
	const options = [
		{ value: 'a', label: 'Alpha' },
		{ value: 'b', label: 'Beta' },
		{ value: 'c', label: 'Gamma' }
	];
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:24px;width:340px;display:flex;flex-direction:column;gap:24px">
	<TabBar label="Main" {tabs} {current} onselect={(i) => (current = i)} />
	<OptionGroup label="Pick" {options} bind:value />
</div>
