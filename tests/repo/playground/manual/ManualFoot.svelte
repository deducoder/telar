<script lang="ts">
	import { address, home } from './routes';

	/** The end of every page of the manual: the content footer of Telar (page Footer), with what Telar is and its main links. */
	let { view }: { view?: 'light' | 'dark' } = $props();

	const REPOSITORY = 'https://github.com/deducoder/telar';

	// The desktop form goes by the width of the footer and not of the window: beside the menu and On this page, the column at 1024 is as narrow
	// as a phone. From 760 each data of the three columns of that form fits in its own
	const WIDE = 760;
	let width = $state(0);
</script>

<footer class="t-foot" class:t-foot--wide={width >= WIDE} data-manual-foot bind:clientWidth={width}>
	<div class="top">
		<div class="who">
			<span class="brand">Telar</span>
			<p class="about">Telar es un sistema de diseño hecho en San Cristóbal de las Casas, Chiapas: tokens, estilos y componentes de Svelte en modo claro y oscuro.</p>
		</div>
		<div class="cols">
			<div>
				<span class="lbl">Repositorio</span>
				<a href={REPOSITORY}>deducoder/telar</a>
			</div>
			<div>
				<span class="lbl">Versiones publicadas</span>
				<a href="{REPOSITORY}/releases">Releases</a>
			</div>
			<!-- Alone in its row while stacked; in the wide form it is the third column -->
			<div class="wide">
				<span class="lbl">Manual</span>
				<a href={address(home, view)}>Start</a>
			</div>
		</div>
	</div>
	<div class="strip">
		<span>Hecho en Chiapas</span>
		<span>© 2026 DEDU</span>
	</div>
</footer>

<style>
	/* Only the arrangement: apart from the end of the page */
	footer {
		margin-top: 64px;
	}
</style>
