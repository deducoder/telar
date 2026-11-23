<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<footer class="t-foot" id="foot">
		<div class="strip">
			<div class="fl" id="links">
				<a href="#a">Términos y condiciones del servicio</a>
				<a href="#b">Aviso de privacidad integral</a>
				<a href="#c">Política de cookies</a>
			</div>
			<span>2026</span>
		</div>
	</footer>
</div>
