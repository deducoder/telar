<script lang="ts">
	import { address, home } from './routes';

	/** The end of every page of the manual: the content footer of Telar (page Footer), with what Telar is and its main links. */
	let { view }: { view?: 'light' | 'dark' } = $props();

	const REPOSITORY = 'https://github.com/deducoder/telar';
</script>

<footer class="t-foot" data-manual-foot>
	<div class="top">
		<div class="who">
			<span class="brand">Telar</span>
			<p class="about">Telar es el sistema de diseño de DEDU: tokens, estilos y componentes de Svelte en modo claro y oscuro.</p>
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
			<div class="wide">
				<span class="lbl">Manual</span>
				<a href={address(home, view)}>Start</a>
			</div>
		</div>
	</div>
	<div class="strip">
		<span>Hecho con Telar</span>
		<span>© 2026 DEDU</span>
	</div>
</footer>

<style>
	/* Only the arrangement: apart from the end of the page */
	footer {
		margin-top: 64px;
	}
</style>
