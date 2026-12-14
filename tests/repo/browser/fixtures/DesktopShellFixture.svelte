<script lang="ts">
	import DesktopShell from '../../../../components/DesktopShell/DesktopShell.svelte';

	let { theme = 'light', panel = '', back = '' }: { theme?: string; panel?: string; back?: string } = $props();
</script>

{#snippet nav()}
	<nav class="t-sidenav"><a href="#a">One</a></nav>
{/snippet}
{#snippet actions()}
	<button class="t-btn">Action</button>
{/snippet}
{#snippet side()}
	<aside class="t-sidepanel">Detail</aside>
{/snippet}

<div class="telar" data-theme={theme} style="width:100vw;height:100vh">
	<DesktopShell title="Page title" back={back ? { href: '#origen', label: 'Regresar' } : undefined} {nav} {actions} panel={panel === '1' ? side : undefined}>
		<div class="t-board" style="height:300px"></div>
	</DesktopShell>
</div>
