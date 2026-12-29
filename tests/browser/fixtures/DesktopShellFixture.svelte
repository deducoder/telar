<script lang="ts">
	import Badge from '../../../components/Badge/Badge.svelte';
	import DesktopShell from '../../../components/DesktopShell/DesktopShell.svelte';

	/** `long` is a content taller than the window, with a sticky head that has a line, a state and its actions as a list; `two` has two loose icon buttons. */
	let { theme = 'light', panel = '', back = '', long = '', two = '' }: { theme?: string; panel?: string; back?: string; long?: string; two?: string } = $props();
	const list = ['Crear', 'Buscar', 'Compartir'].map((label) => ({ label, icon: 'M200-200h560v-560H200v560Z' }));
</script>

{#snippet nav()}
	<nav class="t-sidenav"><a href="#a">One</a></nav>
{/snippet}
{#snippet actions()}
	<button class="t-btn">Action</button>
{/snippet}
{#snippet pair()}<button class="t-iconbtn" aria-label="One">1</button><button class="t-iconbtn" aria-label="Two">2</button>{/snippet}
{#snippet state()}<Badge label="New" />{/snippet}
{#snippet side()}
	<aside class="t-sidepanel">Detail</aside>
{/snippet}

<div class="telar" data-theme={theme} style="width:100vw;height:100vh">
	<DesktopShell title="Page title" back={back ? { href: '#origen', label: 'Regresar' } : undefined} {nav} subtitle={long ? 'One line' : undefined} status={long ? state : undefined} sticky={!!long} actions={long ? list : two ? pair : actions} panel={panel === '1' ? side : undefined}>
		<div class="t-board" id="content" style="height:{long ? 2000 : 300}px"></div>
	</DesktopShell>
</div>
