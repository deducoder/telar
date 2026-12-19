<script lang="ts">
	import { REPOSITORY } from './install';
	import { address, home } from './routes';

	/** The end of every page of the manual: the content footer of Telar (page Footer), with what Telar is and its main links. */
	let { view }: { view?: 'light' | 'dark' } = $props();
</script>

<!-- As wide as the page, it takes the desktop form of Telar from 1024 and stacks below it -->
<footer class="t-foot t-foot--wide" data-manual-foot>
	<div class="top">
		<div class="who">
			<span class="brand">Telar</span>
			<p class="about">Telar es un sistema de diseño hecho en Chiapas, pensado para que usar una app se sienta tan sencillo como abrir un cuaderno que ya conoces.</p>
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
