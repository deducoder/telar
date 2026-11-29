<script lang="ts">
	import CodeDisplay from '../../../../components/CodeDisplay/CodeDisplay.svelte';
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(true);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open title="QR de la página" subtitle="Negocio" closeLabel="Cerrar" doneLabel="Descargar" onsubmit={() => {}}>
		<CodeDisplay qrOnly value="https://negocio.ejemplo/pagina" label="negocio.ejemplo/pagina" qrLabel="QR" copyLabel="Copiar" />
		<div class="t-field">
			<span class="t-label">Formato</span>
			<div class="t-pills--fill" role="group" id="formats">
				<button type="button" class="t-pill" aria-pressed="true">PNG</button>
				<button type="button" class="t-pill" aria-pressed="false">SVG</button>
			</div>
			<span class="t-help">PNG para compartir; SVG para imprimir grande.</span>
		</div>
	</Sheet>
</div>
